import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { LAST_TRANSMISSION_LINES } from '../data/adityaCallTranscript'
import { useAuth } from '../context/AuthContext'
import { useInvestigation } from '../context/InvestigationContext'
import {
  evaluateEndgameAuthorization,
  evaluateFinalReport,
} from '../lib/investigationEngine'
import {
  bumpTeamActivity,
  completeDoomsdayProtocol,
  isLastTransmissionAlertDismissedLocal,
  markLastTransmissionAlertDismissedLocal,
  triggerEndgame,
  INVESTIGATION_BUS,
} from '../lib/investigationStore'

type LocalView =
  | 'alert'
  | 'decrypt'
  | 'awaiting_lt'
  | 'containment'
  | 'finale'
  | 'hidden'

type FinaleBeat = 'thank_you' | 'blackout'

const FINALE_BEATS: Array<{ id: FinaleBeat; atMs: number }> = [
  { id: 'thank_you', atMs: 0 },
  { id: 'blackout', atMs: 5200 },
]

function currentFinaleBeat(elapsedMs: number): FinaleBeat {
  let beat: FinaleBeat = 'thank_you'
  for (const step of FINALE_BEATS) {
    if (elapsedMs >= step.atMs) beat = step.id
  }
  return beat
}

export function EndgameOverlay() {
  const { authenticated, ready, team } = useAuth()
  const location = useLocation()
  const { global, hasCrisis, activeCrisis } = useInvestigation()
  const phase = global.endgamePhase ?? 'idle'

  const [tick, setTick] = useState(0)
  const [authError, setAuthError] = useState<string | null>(null)
  const [authBusy, setAuthBusy] = useState(false)
  const [enterBusy, setEnterBusy] = useState(false)
  const [finaleElapsed, setFinaleElapsed] = useState(0)
  const [doomsdayMarked, setDoomsdayMarked] = useState(false)
  const [containmentDismissed, setContainmentDismissed] = useState(false)
  const [finaleDismissed, setFinaleDismissed] = useState(false)

  const onAdmin = location.pathname.startsWith('/admin')

  // Re-read session flags / clear on global reset broadcast
  useEffect(() => {
    const bump = () => setTick((n) => n + 1)
    const onBus = (ev: Event) => {
      const detail = (ev as CustomEvent).detail as
        | { reset?: boolean }
        | undefined
      if (detail?.reset) {
        setAuthError(null)
        setFinaleElapsed(0)
        setDoomsdayMarked(false)
        setEnterBusy(false)
        setContainmentDismissed(false)
        setFinaleDismissed(false)
      }
      bump()
    }
    window.addEventListener(INVESTIGATION_BUS, onBus)
    let bc: BroadcastChannel | null = null
    try {
      bc = new BroadcastChannel(INVESTIGATION_BUS)
      bc.onmessage = (ev) => {
        if (ev.data?.reset) {
          setAuthError(null)
          setFinaleElapsed(0)
          setDoomsdayMarked(false)
          setEnterBusy(false)
          setContainmentDismissed(false)
          setFinaleDismissed(false)
        }
        bump()
      }
    } catch {
      /* ignore */
    }
    return () => {
      window.removeEventListener(INVESTIGATION_BUS, onBus)
      bc?.close()
    }
  }, [])

  // When last transmission re-fires, force alert again on every client
  useEffect(() => {
    if (phase !== 'last_transmission' || !global.lastTransmissionAt) return
    try {
      const tokenKey = 'dd-last-transmission-token'
      const prev = sessionStorage.getItem(tokenKey)
      if (prev !== global.lastTransmissionAt) {
        sessionStorage.setItem(tokenKey, global.lastTransmissionAt)
        sessionStorage.removeItem('dd-last-transmission-viewed')
        sessionStorage.removeItem('dd-last-transmission-alert-dismissed')
        setAuthError(null)
        setEnterBusy(false)
        setTick((n) => n + 1)
      }
    } catch {
      setTick((n) => n + 1)
    }
  }, [phase, global.lastTransmissionAt])

  const alertDismissed = isLastTransmissionAlertDismissedLocal()
  void tick

  const crisis4Done =
    hasCrisis('crisis_aditya_call') &&
    !(activeCrisis?.id === 'crisis_aditya_call')

  const localView: LocalView = useMemo(() => {
    if (!ready || !authenticated || onAdmin) return 'hidden'
    // Live crisis popup owns the screen — don't stack endgame chrome on top
    if (activeCrisis) return 'hidden'
    if (phase === 'doomsday_complete' || phase === 'finale') {
      return finaleDismissed ? 'hidden' : 'finale'
    }
    if (phase === 'containment') return containmentDismissed ? 'hidden' : 'containment'
    if (phase === 'last_transmission') {
      return alertDismissed ? 'decrypt' : 'alert'
    }
    // After Crisis 4 ACK, nudge until command recovers Last Transmission
    if (phase === 'idle' && crisis4Done) return 'awaiting_lt'
    return 'hidden'
  }, [
    ready,
    authenticated,
    onAdmin,
    phase,
    alertDismissed,
    crisis4Done,
    activeCrisis,
    containmentDismissed,
    finaleDismissed,
  ])

  // Finale clock synced to endgameResolvedAt
  useEffect(() => {
    if (phase !== 'finale' && phase !== 'doomsday_complete') {
      setFinaleElapsed(0)
      return
    }
    const start = Date.parse(global.endgameResolvedAt ?? '') || Date.now()
    const update = () => {
      setFinaleElapsed(Math.max(0, Date.now() - start))
    }
    update()
    const id = window.setInterval(update, 100)
    return () => window.clearInterval(id)
  }, [phase, global.endgameResolvedAt])

  // Mark doomsday when blackout reached
  useEffect(() => {
    if (phase !== 'finale') return
    if (doomsdayMarked) return
    if (currentFinaleBeat(finaleElapsed) !== 'blackout') return
    setDoomsdayMarked(true)
    void completeDoomsdayProtocol()
  }, [phase, finaleElapsed, doomsdayMarked])

  useEffect(() => {
    if (phase === 'containment') setContainmentDismissed(false)
    if (phase === 'finale' || phase === 'doomsday_complete') {
      setFinaleDismissed(false)
    }
  }, [phase])

  if (localView === 'hidden') return null

  async function onAuthorize(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setAuthError(null)
    const fd = new FormData(e.currentTarget)
    const killer = String(fd.get('killer') ?? '').trim()
    const time = String(fd.get('time') ?? '').trim()
    const where = String(fd.get('where') ?? '').trim()
    const motive = String(fd.get('motive') ?? '').trim()
    const projectAegis = String(fd.get('projectAegis') ?? '').trim()
    const evidence = String(fd.get('evidenceChain') ?? '').trim()

    // Always accept whatever the unit files — score is internal for command only.
    const authEval = evaluateEndgameAuthorization({
      killer,
      time,
      where,
      motive,
      projectAegis,
    })
    const reportEval = evaluateFinalReport({
      killerId: killer,
      when: time,
      where,
      motive,
    })

    setAuthBusy(true)
    try {
      if (team?.slug) {
        await bumpTeamActivity(team.slug, {
          submission: {
            killerId: killer,
            when: time,
            where,
            motive,
            evidence,
            projectAegis,
            truePurpose: motive,
            verified: authEval.ok || reportEval.verified,
            pending: false,
            at: new Date().toISOString(),
          },
        })
      }
      // Do not auto-fire the global finale — every unit must be able to file.
      // Command triggers finale / force-complete from Admin when ready.
      setContainmentDismissed(true)
    } catch {
      setAuthError('Uplink failed. Retry SUBMIT AUTHORIZATION.')
    } finally {
      setAuthBusy(false)
    }
  }

  function openDecrypt() {
    markLastTransmissionAlertDismissedLocal()
    setTick((n) => n + 1)
  }

  async function enterEndgame() {
    if (enterBusy) return
    setEnterBusy(true)
    setAuthError(null)
    try {
      await triggerEndgame()
    } catch {
      setAuthError('Could not arm Endgame. Retry or wait for command.')
      setEnterBusy(false)
    }
  }

  if (localView === 'awaiting_lt') {
    return (
      <div className="endgame-awaiting" role="status">
        <p className="endgame-awaiting__kicker mono">CRISIS-04 · ACKNOWLEDGED</p>
        <p className="endgame-awaiting__msg">
          Awaiting LAST TRANSMISSION recovery from command
        </p>
      </div>
    )
  }

  if (localView === 'alert') {
    return (
      <div className="endgame-overlay" role="alertdialog" aria-modal="true">
        <div className="endgame-overlay__scan" aria-hidden="true" />
        <div className="endgame-overlay__panel endgame-overlay__panel--alert">
          <p className="endgame-overlay__kicker">⚠️ SYSTEM ALERT</p>
          <h2>THE LAST TRANSMISSION</h2>
          <p className="endgame-overlay__body">
            A previously inaccessible file has been recovered from Aditya
            Pokuri&apos;s laptop.
          </p>
          <table className="data data--compact endgame-overlay__meta">
            <tbody>
              <tr>
                <th>FILE</th>
                <td className="mono">LAST_TRANSMISSION.wav</td>
              </tr>
              <tr>
                <th>Integrity</th>
                <td className="mono">47%</td>
              </tr>
            </tbody>
          </table>
          <p className="endgame-overlay__body endgame-overlay__body--dim">
            The file contains a corrupted final message recorded shortly before
            Aditya&apos;s death.
          </p>
          <button type="button" className="btn endgame-overlay__cta" onClick={openDecrypt}>
            RECOVER LAST TRANSMISSION · Decrypt / Analyze
          </button>
        </div>
      </div>
    )
  }

  if (localView === 'decrypt') {
    return (
      <div className="endgame-overlay" role="dialog" aria-modal="true">
        <div className="endgame-overlay__scan" aria-hidden="true" />
        <div className="endgame-overlay__panel endgame-overlay__panel--decrypt">
          <p className="endgame-overlay__kicker mono">FILE · LAST_TRANSMISSION.wav</p>
          <h2>CORRUPTED MESSAGE RECOVERY</h2>
          <p className="endgame-overlay__integrity mono">Integrity 47% · one-sided extract</p>
          <audio
            className="endgame-overlay__audio"
            controls
            preload="metadata"
            src="/audio/LAST_TRANSMISSION.wav"
          >
            <track kind="captions" />
          </audio>
          <div className="endgame-overlay__transcript" role="log">
            {LAST_TRANSMISSION_LINES.map((line, i) => {
              const isUrl = /^https?:\/\//i.test(line.text)
              return (
                <p
                  key={i}
                  className={`endgame-overlay__line endgame-overlay__line--${line.kind}`}
                >
                  {isUrl ? (
                    <a
                      className="endgame-overlay__link"
                      href={line.text}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {line.text}
                    </a>
                  ) : line.kind === 'speech' ? (
                    `“${line.text}”`
                  ) : (
                    line.text
                  )}
                </p>
              )
            })}
          </div>
          {authError ? <p className="endgame-auth-form__error">{authError}</p> : null}
          <button
            type="button"
            className="btn endgame-overlay__cta"
            disabled={enterBusy}
            onClick={() => void enterEndgame()}
          >
            {enterBusy ? 'ARMING ENDGAME…' : 'ENTER ENDGAME'}
          </button>
        </div>
      </div>
    )
  }

  if (localView === 'containment') {
    return (
      <div className="endgame-overlay endgame-overlay--containment" role="dialog" aria-modal="true">
        <div className="endgame-overlay__grid" aria-hidden="true" />
        <div className="endgame-overlay__panel endgame-overlay__panel--containment">
          <button
            type="button"
            className="endgame-overlay__close"
            aria-label="Close final authorization"
            onClick={() => setContainmentDismissed(true)}
          >
            ×
          </button>
          <p className="endgame-overlay__kicker mono">AEGIS CONTAINMENT PROTOCOL</p>
          <h2>FINAL AUTHORIZATION</h2>
          <p className="endgame-overlay__body">
            File your reconstruction — any answer is accepted and queued for
            command review. Completeness is scored silently for the console
            only.
          </p>
          <form className="endgame-auth-form" onSubmit={(e) => void onAuthorize(e)}>
            <label>
              <span>KILLER</span>
              <input name="killer" required autoComplete="off" placeholder="__________" />
            </label>
            <label>
              <span>TIME OF MURDER</span>
              <input name="time" required autoComplete="off" placeholder="__________" />
            </label>
            <label>
              <span>WHERE</span>
              <input name="where" required autoComplete="off" placeholder="__________" />
            </label>
            <label>
              <span>MOTIVE</span>
              <textarea
                name="motive"
                required
                rows={3}
                placeholder="__________"
              />
            </label>
            <label>
              <span>WHAT WAS PROJECT AEGIS?</span>
              <textarea
                name="projectAegis"
                required
                rows={3}
                placeholder="Describe the true nature of Project Aegis"
              />
            </label>
            <label>
              <span>KEY EVIDENCE CHAIN</span>
              <textarea
                name="evidenceChain"
                required
                rows={2}
                placeholder="List the decisive evidence that sealed the case"
              />
            </label>
            {authError ? <p className="endgame-auth-form__error">{authError}</p> : null}
            <div className="endgame-auth-form__actions">
              <button type="submit" className="btn endgame-overlay__cta" disabled={authBusy}>
                {authBusy ? 'TRANSMITTING…' : 'SUBMIT AUTHORIZATION'}
              </button>
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => setContainmentDismissed(true)}
              >
                CLOSE
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  // Finale cinematic — thank you → blackout
  const beat =
    phase === 'doomsday_complete' && finaleElapsed < 5200
      ? currentFinaleBeat(finaleElapsed)
      : phase === 'doomsday_complete'
        ? 'blackout'
        : currentFinaleBeat(finaleElapsed)

  return (
    <div
      className={`endgame-overlay endgame-overlay--finale endgame-overlay--${beat}`}
      role="dialog"
      aria-modal="true"
    >
      <div className="endgame-overlay__void" aria-hidden="true" />
      <div className="endgame-overlay__panel endgame-overlay__panel--finale">
        <button
          type="button"
          className="endgame-overlay__close"
          aria-label="Dismiss finale"
          onClick={() => setFinaleDismissed(true)}
        >
          ×
        </button>
        {beat === 'thank_you' ? (
          <div className="endgame-beat endgame-beat--thanks">
            <h2>THANK YOU, INVESTIGATORS.</h2>
            <p className="endgame-beat__line">YOU FOUND THE TRUTH.</p>
            <p className="endgame-beat__line">NOW THE WORLD WILL TOO.</p>
            <button
              type="button"
              className="btn endgame-overlay__cta"
              style={{ marginTop: 18 }}
              onClick={() => setFinaleDismissed(true)}
            >
              RETURN TO CASE FILES
            </button>
          </div>
        ) : null}

        {beat === 'blackout' ? (
          <div className="endgame-beat endgame-beat--blackout">
            <button
              type="button"
              className="btn btn--secondary endgame-overlay__cta"
              onClick={() => setFinaleDismissed(true)}
            >
              DISMISS
            </button>
          </div>
        ) : null}
      </div>
    </div>
  )
}
