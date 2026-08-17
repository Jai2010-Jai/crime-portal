import { useState, type FormEvent } from 'react'
import { CASE, SUSPECTS } from '../data/case'
import { useAuth } from '../context/AuthContext'
import { useInvestigation } from '../context/InvestigationContext'
import { evaluateFinalReport } from '../lib/investigationEngine'
import { bumpTeamActivity } from '../lib/investigationStore'

export function Submission() {
  const { team: authTeam } = useAuth()
  const { team, advanceTo, global } = useInvestigation()
  const endgameLive =
    (global.endgamePhase ?? 'idle') !== 'idle' &&
    (global.endgamePhase ?? 'idle') !== 'last_transmission'

  const alreadyFiled = Boolean(team.submission)
  const [filed, setFiled] = useState(alreadyFiled)
  const [refId] = useState(
    () =>
      `SUB-${CASE.id.split('-').pop()}-${Math.floor(1000 + Math.random() * 9000)}`,
  )

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const killerId = String(fd.get('killer') ?? '')
    const when = String(fd.get('when') ?? '')
    const where = String(fd.get('where') ?? '')
    const motive = String(fd.get('motive') ?? '')
    const evidence = String(fd.get('evidence') ?? '')
    const projectAegis = String(fd.get('projectAegis') ?? '')
    const truePurpose = String(fd.get('truePurpose') ?? '')

    // Score silently for command — teams only see pending acknowledgement.
    const evalResult = evaluateFinalReport({ killerId, when, where, motive })

    if (authTeam?.slug) {
      await bumpTeamActivity(authTeam.slug, {
        submission: {
          killerId,
          when,
          where,
          motive,
          evidence,
          projectAegis,
          truePurpose,
          verified: evalResult.verified,
          pending: true,
          at: new Date().toISOString(),
        },
      })
    }
    await advanceTo('final')
    setFiled(true)
  }

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1 className="page__title">Final Case Reconstruction</h1>
          <p className="page__path">
            CaseWorks &gt; {CASE.id} &gt; Report Filing
          </p>
        </div>
        <div className="page__head-meta">Form MFB-IR-12 · DIGITAL DOOMSDAY</div>
      </div>

      {filed ? (
        <section className="win">
          <div className="win__title">Filing acknowledgement</div>
          <div className="win__body">
            <h2 className="search-result__title">
              Accusation filed — awaiting AEGIS containment review.
            </h2>
            <table className="data data--compact">
              <tbody>
                <tr>
                  <th>Status</th>
                  <td className="mono">PENDING · CONTAINMENT QUEUE</td>
                </tr>
                <tr>
                  <th>Receipt</th>
                  <td className="mono">{refId}</td>
                </tr>
                <tr>
                  <th>Case</th>
                  <td className="mono">{CASE.id}</td>
                </tr>
              </tbody>
            </table>
            <p className="hint" style={{ marginTop: 12 }}>
              Verdict will not be released to field units until command initiates
              FINAL AUTHORIZATION.
              {endgameLive
                ? ' Containment protocol is active — follow on-screen authorization.'
                : ''}
            </p>
            <div className="login-form__actions" style={{ marginTop: 12 }}>
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => setFiled(false)}
              >
                Amend report
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section className="win">
          <div className="win__title">Investigation report entry</div>
          <div className="win__body">
            <form className="entry-form" onSubmit={(e) => void onSubmit(e)}>
              <label>
                <span>WHO — Who was responsible?</span>
                <select
                  name="killer"
                  required
                  defaultValue={team.submission?.killerId ?? ''}
                >
                  <option value="" disabled>
                    — select POI —
                  </option>
                  {SUSPECTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.id} — {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>WHEN — Reconstructed timeline / fatal mark</span>
                <input
                  name="when"
                  required
                  placeholder="Enter reconstructed time"
                  defaultValue={team.submission?.when ?? ''}
                />
              </label>
              <label>
                <span>WHERE — Critical locus</span>
                <input
                  name="where"
                  required
                  placeholder="Enter location"
                  defaultValue={team.submission?.where ?? ''}
                />
              </label>
              <label>
                <span>WHY — Motive</span>
                <textarea
                  name="motive"
                  required
                  rows={3}
                  defaultValue={team.submission?.motive ?? ''}
                />
              </label>
              <label>
                <span>WHAT WAS PROJECT AEGIS?</span>
                <textarea
                  name="projectAegis"
                  required
                  rows={3}
                  placeholder="What was Project Aegis, and what was Mathsis really building?"
                  defaultValue={team.submission?.projectAegis ?? ''}
                />
              </label>
              <label>
                <span>TRUE PURPOSE — Why was Aditya killed over it?</span>
                <textarea
                  name="truePurpose"
                  required
                  rows={3}
                  placeholder="Connect Project Aegis to the motive and the killer"
                  defaultValue={team.submission?.truePurpose ?? ''}
                />
              </label>
              <label>
                <span>EVIDENCE — 3 strongest pieces</span>
                <textarea
                  name="evidence"
                  required
                  rows={3}
                  defaultValue={team.submission?.evidence ?? ''}
                />
              </label>
              <div className="login-form__actions">
                <button type="submit" className="btn">
                  Transmit reconstruction
                </button>
                <button type="reset" className="btn btn--secondary">
                  Reset form
                </button>
              </div>
              <p className="hint">
                Filing queues your accusation for AEGIS containment review. Field
                units do not receive an immediate verified / incomplete verdict.
              </p>
            </form>
          </div>
        </section>
      )}
    </div>
  )
}
