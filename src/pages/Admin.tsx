import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  ADMIN_ANSWER_KEY,
  CRISIS_DEFS,
  CCTV_SLOTS,
  STAGE_META,
  STAGE_ORDER,
  type CrisisId,
  type ModularEvidence,
  type StageId,
} from '../data/investigation'
import {
  checkAdminPassword,
  forceTeamStage,
  isAdminAuthed,
  listAllTeamStates,
  removeModularEvidence,
  resetAllInvestigation,
  resetTeam,
  setAdminAuthed,
  setCaseStatus,
  setGlobalStageFloor,
  subscribeGlobal,
  toggleCctvUnlock,
  toggleEvidenceUnlock,
  triggerCrisis,
  triggerCustomCrisis,
  upsertModularEvidence,
  type GlobalInvestigationState,
  type TeamInvestigationState,
  defaultGlobalState,
} from '../lib/investigationStore'
import { EVIDENCE } from '../data/case'

export function Admin() {
  const [authed, setAuthed] = useState(isAdminAuthed())
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busyCrisis, setBusyCrisis] = useState<string | null>(null)
  const [crisisFlash, setCrisisFlash] = useState<string | null>(null)
  const [global, setGlobal] = useState<GlobalInvestigationState>(
    defaultGlobalState(),
  )
  const [teams, setTeams] = useState<TeamInvestigationState[]>([])
  const [customCrisis, setCustomCrisis] = useState({
    title: '',
    body: '',
  })
  const [newEvidence, setNewEvidence] = useState({
    title: '',
    keywords: '',
    description: '',
    content: '',
    unlockStage: 'location' as StageId,
    type: 'archive',
  })

  const refreshTeams = useCallback(async () => {
    setTeams(await listAllTeamStates())
  }, [])

  useEffect(() => {
    if (!authed) return
    const unsub = subscribeGlobal(setGlobal)
    void refreshTeams()
    const t = window.setInterval(() => void refreshTeams(), 5000)
    return () => {
      unsub()
      window.clearInterval(t)
    }
  }, [authed, refreshTeams])

  function onLogin(e: FormEvent) {
    e.preventDefault()
    if (checkAdminPassword(password)) {
      setAdminAuthed(true)
      setAuthed(true)
      setError('')
    } else {
      setError('Invalid command credentials.')
    }
  }

  if (!authed) {
    return (
      <div className="page admin-page">
        <div className="page__head">
          <div>
            <h1 className="page__title">MFB Command Console</h1>
            <p className="page__path">Administrator authentication required</p>
          </div>
        </div>
        <section className="win" style={{ maxWidth: 420 }}>
          <div className="win__title">AUTH</div>
          <div className="win__body">
            <form className="entry-form" onSubmit={onLogin}>
              <label>
                <span>Command password</span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </label>
              {error ? <p className="hint">{error}</p> : null}
              <button type="submit" className="btn">
                AUTHENTICATE
              </button>
            </form>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="page admin-page">
      <div className="page__head">
        <div>
          <h1 className="page__title">MFB Command Console</h1>
          <p className="page__path">Investigation · Crisis · Evidence · Teams</p>
        </div>
        <button
          type="button"
          className="btn btn--secondary"
          onClick={() => {
            setAdminAuthed(false)
            setAuthed(false)
          }}
        >
          Sign out
        </button>
      </div>

      <section className="win">
        <div className="win__title">ANSWER KEY · FULL INVESTIGATION FLOW</div>
        <div className="win__body">
          <p className="hint">
            Command-only. Never expose these strings in participant placeholders
            or tips. CCTV media files can be attached later.
          </p>
          <ol className="notes">
            {ADMIN_ANSWER_KEY.flow.map((step) => (
              <li key={step.step}>
                <strong>Step {step.step}.</strong>{' '}
                {'search' in step && step.search ? (
                  <>
                    Search <span className="mono">{step.search}</span>
                  </>
                ) : null}
                {'admin' in step && step.admin ? (
                  <>Admin: {step.admin}</>
                ) : null}
                {'decrypt' in step && step.decrypt ? (
                  <>
                    Decrypt <span className="mono">{step.decrypt}</span>
                    {'keys' in step && step.keys ? (
                      <>
                        {' '}
                        with keys{' '}
                        <span className="mono">{step.keys.join(' · ')}</span>
                      </>
                    ) : null}
                  </>
                ) : null}
                <br />
                → {step.unlocks}
              </li>
            ))}
          </ol>
          <div className="block-label">Final accusation (verification target)</div>
          <table className="data data--compact">
            <tbody>
              <tr>
                <th>WHO</th>
                <td>{ADMIN_ANSWER_KEY.finalAccusation.who}</td>
              </tr>
              <tr>
                <th>WHEN</th>
                <td className="mono">{ADMIN_ANSWER_KEY.finalAccusation.when}</td>
              </tr>
              <tr>
                <th>WHERE</th>
                <td>{ADMIN_ANSWER_KEY.finalAccusation.where}</td>
              </tr>
              <tr>
                <th>WHY</th>
                <td>{ADMIN_ANSWER_KEY.finalAccusation.why}</td>
              </tr>
            </tbody>
          </table>
          <ul className="notes">
            {ADMIN_ANSWER_KEY.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="win">
        <div className="win__title">INVESTIGATION CONTROL</div>
        <div className="win__body admin-actions">
          <button
            type="button"
            className="btn"
            onClick={() => void setCaseStatus('active')}
          >
            Start / Resume Case
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => void setCaseStatus('paused')}
          >
            Pause Case
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => {
              if (confirm('Reset entire investigation for all teams?')) {
                void resetAllInvestigation().then(refreshTeams)
              }
            }}
          >
            Reset Entire Investigation
          </button>
          <p className="hint">
            Status: <strong>{global.status.toUpperCase()}</strong> · Global
            floor:{' '}
            <strong>
              {STAGE_META[global.globalStageFloor].label} (
              {global.globalStageFloor})
            </strong>
          </p>
          <label className="admin-inline">
            <span>Set global stage floor</span>
            <select
              value={global.globalStageFloor}
              onChange={(e) =>
                void setGlobalStageFloor(e.target.value as StageId)
              }
            >
              {STAGE_ORDER.map((s) => (
                <option key={s} value={s}>
                  {STAGE_META[s].index}. {STAGE_META[s].label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="win">
        <div className="win__title">CRISIS CONTROL</div>
        <div className="win__body">
          <p className="hint">
            Triggers a full-screen <strong>!</strong> overlay on every open
            participant screen immediately.
          </p>
          {crisisFlash ? (
            <p className="tag tag--ok" style={{ marginBottom: 12 }}>
              {crisisFlash}
            </p>
          ) : null}
          <div className="admin-actions">
            {CRISIS_DEFS.map((c) => (
              <button
                key={c.id}
                type="button"
                className="btn"
                disabled={busyCrisis !== null}
                onClick={() => {
                  setBusyCrisis(c.id)
                  setCrisisFlash(null)
                  void triggerCrisis(c.id as CrisisId)
                    .then(() => {
                      setCrisisFlash(
                        `BROADCAST LIVE · ${c.code} — overlay pushed to all units`,
                      )
                      void refreshTeams()
                    })
                    .catch((err: unknown) => {
                      setCrisisFlash(
                        `Broadcast failed: ${err instanceof Error ? err.message : 'unknown error'}`,
                      )
                    })
                    .finally(() => setBusyCrisis(null))
                }}
              >
                {busyCrisis === c.id
                  ? 'BROADCASTING…'
                  : `Send ${c.code}: ${c.title}`}
              </button>
            ))}
          </div>
          <div className="block-label">Active overlays</div>
          {global.activeCrises.length === 0 ? (
            <p className="hint">No active crisis overlays.</p>
          ) : (
            <ul className="notes">
              {global.activeCrises.map((c) => (
                <li key={c.broadcastId ?? c.id + c.triggeredAt}>
                  {c.code} · {c.title} · {c.triggeredAt}
                </li>
              ))}
            </ul>
          )}
          <div className="block-label">Custom crisis update</div>
          <form
            className="entry-form"
            onSubmit={(e) => {
              e.preventDefault()
              setBusyCrisis('custom')
              setCrisisFlash(null)
              void triggerCustomCrisis(customCrisis)
                .then(() => {
                  setCrisisFlash('BROADCAST LIVE · custom crisis pushed')
                  setCustomCrisis({ title: '', body: '' })
                  return refreshTeams()
                })
                .catch((err: unknown) => {
                  setCrisisFlash(
                    `Broadcast failed: ${err instanceof Error ? err.message : 'unknown error'}`,
                  )
                })
                .finally(() => setBusyCrisis(null))
            }}
          >
            <label>
              <span>Title</span>
              <input
                value={customCrisis.title}
                onChange={(e) =>
                  setCustomCrisis((s) => ({ ...s, title: e.target.value }))
                }
                required
              />
            </label>
            <label>
              <span>Body</span>
              <textarea
                value={customCrisis.body}
                onChange={(e) =>
                  setCustomCrisis((s) => ({ ...s, body: e.target.value }))
                }
                rows={3}
                required
              />
            </label>
            <button
              type="submit"
              className="btn"
              disabled={busyCrisis !== null}
            >
              {busyCrisis === 'custom'
                ? 'BROADCASTING…'
                : 'Broadcast custom update'}
            </button>
          </form>
        </div>
      </section>

      <section className="win">
        <div className="win__title">EVIDENCE CONTROL</div>
        <div className="win__body win__body--flush">
          <table className="grid">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Force unlock</th>
              </tr>
            </thead>
            <tbody>
              {EVIDENCE.map((ev) => {
                const unlocked = global.unlockedEvidenceIds.includes(ev.id)
                return (
                  <tr key={ev.id}>
                    <td className="mono">{ev.id}</td>
                    <td>{ev.title}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn--secondary"
                        onClick={() =>
                          void toggleEvidenceUnlock(ev.id, !unlocked)
                        }
                      >
                        {unlocked ? 'Lock' : 'Unlock'}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="win__body">
          <div className="block-label">CCTV slots</div>
          <table className="grid">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Unlock</th>
              </tr>
            </thead>
            <tbody>
              {CCTV_SLOTS.map((slot) => {
                const unlocked = global.unlockedCctv.includes(slot.id)
                return (
                  <tr key={slot.id}>
                    <td className="mono">{slot.id}</td>
                    <td>{slot.title}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn--secondary"
                        onClick={() =>
                          void toggleCctvUnlock(slot.id, !unlocked)
                        }
                      >
                        {unlocked ? 'Lock' : 'Unlock'}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          <div className="block-label">Add modular searchable evidence</div>
          <form
            className="entry-form"
            onSubmit={(e) => {
              e.preventDefault()
              const item: ModularEvidence = {
                id: `MOD-${Date.now()}`,
                title: newEvidence.title,
                type: newEvidence.type,
                description: newEvidence.description,
                keywords: newEvidence.keywords
                  .split(',')
                  .map((k) => k.trim())
                  .filter(Boolean),
                unlockStage: newEvidence.unlockStage,
                visible: true,
                searchable: true,
                locked: false,
                content: newEvidence.content,
                createdAt: new Date().toISOString(),
              }
              void upsertModularEvidence(item)
              setNewEvidence({
                title: '',
                keywords: '',
                description: '',
                content: '',
                unlockStage: 'location',
                type: 'archive',
              })
            }}
          >
            <label>
              <span>Title</span>
              <input
                value={newEvidence.title}
                onChange={(e) =>
                  setNewEvidence((s) => ({ ...s, title: e.target.value }))
                }
                required
              />
            </label>
            <label>
              <span>Keywords (comma-separated)</span>
              <input
                value={newEvidence.keywords}
                onChange={(e) =>
                  setNewEvidence((s) => ({ ...s, keywords: e.target.value }))
                }
                required
              />
            </label>
            <label>
              <span>Unlock stage</span>
              <select
                value={newEvidence.unlockStage}
                onChange={(e) =>
                  setNewEvidence((s) => ({
                    ...s,
                    unlockStage: e.target.value as StageId,
                  }))
                }
              >
                {STAGE_ORDER.map((s) => (
                  <option key={s} value={s}>
                    {STAGE_META[s].label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Description</span>
              <input
                value={newEvidence.description}
                onChange={(e) =>
                  setNewEvidence((s) => ({
                    ...s,
                    description: e.target.value,
                  }))
                }
              />
            </label>
            <label>
              <span>Content</span>
              <textarea
                value={newEvidence.content}
                onChange={(e) =>
                  setNewEvidence((s) => ({ ...s, content: e.target.value }))
                }
                rows={3}
                required
              />
            </label>
            <button type="submit" className="btn">
              Add evidence
            </button>
          </form>

          {global.modularEvidence.length > 0 ? (
            <ul className="notes">
              {global.modularEvidence.map((m) => (
                <li key={m.id}>
                  {m.title} · {m.keywords.join(', ')}{' '}
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => void removeModularEvidence(m.id)}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </section>

      <section className="win">
        <div className="win__title">TEAM CONTROL</div>
        <div className="win__body win__body--flush">
          <table className="grid">
            <thead>
              <tr>
                <th>Team</th>
                <th>Stage</th>
                <th>Searches</th>
                <th>Last activity</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {teams.map((t) => (
                <tr key={t.teamSlug}>
                  <td>{t.teamSlug}</td>
                  <td className="mono">
                    {STAGE_META[t.stage]?.index ?? '—'} · {t.stage}
                  </td>
                  <td>{t.searchCount}</td>
                  <td className="mono truncate">{t.lastActivity}</td>
                  <td className="admin-team-actions">
                    <select
                      defaultValue={t.stage}
                      onChange={(e) =>
                        void forceTeamStage(
                          t.teamSlug,
                          e.target.value as StageId,
                        ).then(refreshTeams)
                      }
                    >
                      {STAGE_ORDER.map((s) => (
                        <option key={s} value={s}>
                          {STAGE_META[s].label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn btn--secondary"
                      onClick={() =>
                        void resetTeam(t.teamSlug).then(refreshTeams)
                      }
                    >
                      Reset
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
