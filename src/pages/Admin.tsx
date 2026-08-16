import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  ADMIN_ANSWER_KEY,
  CRISIS_DEFS,
  CCTV_SLOTS,
  EVIDENCE_MEDIA_SLOTS,
  STAGE_META,
  STAGE_ORDER,
  type CrisisId,
  type ModularEvidence,
  type StageId,
} from '../data/investigation'
import {
  mediaFromUrl,
  uploadCctvFile,
  uploadEvidenceFile,
} from '../lib/cctvMedia'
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
  setCctvMedia,
  setEvidenceMedia,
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

type AdminTab =
  | 'overview'
  | 'crisis'
  | 'cctv'
  | 'media'
  | 'evidence'
  | 'teams'
  | 'answers'

export function Admin() {
  const [authed, setAuthed] = useState(isAdminAuthed())
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [tab, setTab] = useState<AdminTab>('overview')
  const [busyCrisis, setBusyCrisis] = useState<string | null>(null)
  const [crisisFlash, setCrisisFlash] = useState<string | null>(null)
  const [uploadBusy, setUploadBusy] = useState<string | null>(null)
  const [uploadPct, setUploadPct] = useState(0)
  const [uploadMsg, setUploadMsg] = useState<string | null>(null)
  const [urlDrafts, setUrlDrafts] = useState<Record<string, string>>({})
  const [evidenceUrlDrafts, setEvidenceUrlDrafts] = useState<
    Record<string, string>
  >({})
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

  async function handleCctvFile(slotId: string, file: File | null) {
    if (!file) return
    setUploadBusy(slotId)
    setUploadPct(0)
    setUploadMsg(null)
    try {
      const media = await uploadCctvFile(slotId, file, setUploadPct)
      await setCctvMedia(slotId, media, true)
      setUploadMsg(`Uploaded ${file.name} → ${slotId} (unlocked)`)
    } catch (err) {
      setUploadMsg(
        err instanceof Error
          ? `${err.message} — paste a hosted URL below instead.`
          : 'Upload failed — paste a hosted URL instead.',
      )
    } finally {
      setUploadBusy(null)
      setUploadPct(0)
    }
  }

  async function handleCctvUrl(slotId: string) {
    const url = (urlDrafts[slotId] ?? '').trim()
    if (!url) {
      setUploadMsg('Paste a media URL first.')
      return
    }
    setUploadBusy(slotId)
    setUploadMsg(null)
    try {
      await setCctvMedia(slotId, mediaFromUrl(url), true)
      setUrlDrafts((d) => ({ ...d, [slotId]: '' }))
      setUploadMsg(`Linked media URL → ${slotId} (unlocked)`)
    } catch (err) {
      setUploadMsg(err instanceof Error ? err.message : 'Failed to save URL')
    } finally {
      setUploadBusy(null)
    }
  }

  async function handleEvidenceFile(slotId: string, file: File | null) {
    if (!file) return
    setUploadBusy(slotId)
    setUploadPct(0)
    setUploadMsg(null)
    try {
      const media = await uploadEvidenceFile(
        'evidence',
        slotId,
        file,
        setUploadPct,
      )
      await setEvidenceMedia(slotId, media)
      setUploadMsg(`Uploaded ${file.name} → ${slotId}`)
    } catch (err) {
      setUploadMsg(
        err instanceof Error
          ? `${err.message} — paste a hosted URL below instead.`
          : 'Upload failed — paste a hosted URL instead.',
      )
    } finally {
      setUploadBusy(null)
      setUploadPct(0)
    }
  }

  async function handleEvidenceUrl(slotId: string) {
    const url = (evidenceUrlDrafts[slotId] ?? '').trim()
    if (!url) {
      setUploadMsg('Paste a media URL first.')
      return
    }
    setUploadBusy(slotId)
    setUploadMsg(null)
    try {
      await setEvidenceMedia(slotId, mediaFromUrl(url))
      setEvidenceUrlDrafts((d) => ({ ...d, [slotId]: '' }))
      setUploadMsg(`Linked media URL → ${slotId}`)
    } catch (err) {
      setUploadMsg(err instanceof Error ? err.message : 'Failed to save URL')
    } finally {
      setUploadBusy(null)
    }
  }

  if (!authed) {
    return (
      <div className="admin-shell admin-shell--auth">
        <div className="admin-login">
          <p className="admin-kicker">META FORENSICS BUREAU</p>
          <h1>Command Console</h1>
          <p className="admin-login__sub">
            Restricted operator access · live investigation control
          </p>
          <form className="admin-login__form" onSubmit={onLogin}>
            <label>
              <span>Command password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="Enter command password"
              />
            </label>
            {error ? <p className="admin-error">{error}</p> : null}
            <button type="submit" className="btn">
              AUTHENTICATE
            </button>
          </form>
        </div>
      </div>
    )
  }

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'crisis', label: 'Crisis' },
    { id: 'cctv', label: 'CCTV Upload' },
    { id: 'media', label: 'IDs / Audio / Files' },
    { id: 'evidence', label: 'Evidence' },
    { id: 'teams', label: 'Teams' },
    { id: 'answers', label: 'Answer Key' },
  ]

  const media = global.cctvMedia ?? {}
  const evidenceMedia = global.evidenceMedia ?? {}

  return (
    <div className="admin-shell">
      <header className="admin-top">
        <div>
          <p className="admin-kicker">MFB COMMAND</p>
          <h1>Investigation Control</h1>
          <p className="admin-top__meta">
            Case status <strong>{global.status.toUpperCase()}</strong>
            <span aria-hidden="true"> · </span>
            Stage floor{' '}
            <strong>
              {STAGE_META[global.globalStageFloor].index}.{' '}
              {STAGE_META[global.globalStageFloor].label}
            </strong>
            <span aria-hidden="true"> · </span>
            Active crises <strong>{global.activeCrises.length}</strong>
          </p>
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
      </header>

      <nav className="admin-tabs" aria-label="Admin sections">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`admin-tab${tab === t.id ? ' is-active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <div className="admin-content">
        {tab === 'overview' ? (
          <section className="admin-card">
            <header className="admin-card__head">
              <h2>Investigation control</h2>
              <p>Start, pause, or reset the live case for all units.</p>
            </header>
            <div className="admin-card__body">
              <div className="admin-btn-row">
                <button
                  type="button"
                  className="btn"
                  onClick={() => void setCaseStatus('active')}
                >
                  Start / Resume
                </button>
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => void setCaseStatus('paused')}
                >
                  Pause case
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
                  Reset all
                </button>
              </div>
              <label className="admin-field">
                <span>Global stage floor</span>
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
              <div className="admin-stat-grid">
                <article>
                  <span>Teams tracked</span>
                  <strong>{teams.length}</strong>
                </article>
                <article>
                  <span>CCTV media linked</span>
                  <strong>{Object.keys(media).length}</strong>
                </article>
                <article>
                  <span>ID / audio / files</span>
                  <strong>{Object.keys(evidenceMedia).length}</strong>
                </article>
              </div>
            </div>
          </section>
        ) : null}

        {tab === 'crisis' ? (
          <section className="admin-card">
            <header className="admin-card__head">
              <h2>Crisis broadcast</h2>
              <p>
                Sends a full-screen <strong>!</strong> overlay to every open
                participant screen.
              </p>
            </header>
            <div className="admin-card__body">
              {crisisFlash ? (
                <p className="admin-flash">{crisisFlash}</p>
              ) : null}
              <div className="admin-crisis-grid">
                {CRISIS_DEFS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className="admin-crisis-btn"
                    disabled={busyCrisis !== null}
                    onClick={() => {
                      setBusyCrisis(c.id)
                      setCrisisFlash(null)
                      void triggerCrisis(c.id as CrisisId)
                        .then(() => {
                          setCrisisFlash(
                            `BROADCAST LIVE · ${c.code} pushed to all units`,
                          )
                          void refreshTeams()
                        })
                        .catch((err: unknown) => {
                          setCrisisFlash(
                            `Broadcast failed: ${
                              err instanceof Error ? err.message : 'unknown'
                            }`,
                          )
                        })
                        .finally(() => setBusyCrisis(null))
                    }}
                  >
                    <span className="admin-crisis-btn__code">{c.code}</span>
                    <strong>
                      {busyCrisis === c.id ? 'BROADCASTING…' : c.title}
                    </strong>
                    <span className="admin-crisis-btn__hint">
                      Tap to send live overlay
                    </span>
                  </button>
                ))}
              </div>

              <div className="admin-divider" />

              <h3 className="admin-subhead">Active overlays</h3>
              {global.activeCrises.length === 0 ? (
                <p className="admin-muted">No active crisis overlays.</p>
              ) : (
                <ul className="admin-list">
                  {global.activeCrises.map((c) => (
                    <li key={c.broadcastId ?? c.id + c.triggeredAt}>
                      <span className="mono">{c.code}</span> · {c.title}
                      <span className="admin-muted"> · {c.triggeredAt}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="admin-divider" />

              <h3 className="admin-subhead">Custom crisis</h3>
              <form
                className="admin-form"
                onSubmit={(e) => {
                  e.preventDefault()
                  setBusyCrisis('custom')
                  setCrisisFlash(null)
                  void triggerCustomCrisis(customCrisis)
                    .then(() => {
                      setCrisisFlash('BROADCAST LIVE · custom crisis pushed')
                      setCustomCrisis({ title: '', body: '' })
                      void refreshTeams()
                    })
                    .catch((err: unknown) => {
                      setCrisisFlash(
                        `Broadcast failed: ${
                          err instanceof Error ? err.message : 'unknown'
                        }`,
                      )
                    })
                    .finally(() => setBusyCrisis(null))
                }}
              >
                <label className="admin-field">
                  <span>Title</span>
                  <input
                    value={customCrisis.title}
                    onChange={(e) =>
                      setCustomCrisis((s) => ({ ...s, title: e.target.value }))
                    }
                    required
                  />
                </label>
                <label className="admin-field">
                  <span>Body</span>
                  <textarea
                    value={customCrisis.body}
                    onChange={(e) =>
                      setCustomCrisis((s) => ({ ...s, body: e.target.value }))
                    }
                    rows={4}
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
        ) : null}

        {tab === 'cctv' ? (
          <section className="admin-card">
            <header className="admin-card__head">
              <h2>CCTV footage ingest</h2>
              <p>
                Upload a video file or paste a hosted URL for each slot. Saving
                media also unlocks that slot for investigators.
              </p>
            </header>
            <div className="admin-card__body">
              {uploadMsg ? <p className="admin-flash">{uploadMsg}</p> : null}
              {uploadBusy ? (
                <p className="admin-muted">
                  Working on {uploadBusy}
                  {uploadPct > 0 ? ` · ${uploadPct}%` : ''}…
                </p>
              ) : null}

              <div className="admin-cctv-list">
                {CCTV_SLOTS.map((slot) => {
                  const unlocked = global.unlockedCctv.includes(slot.id)
                  const asset = media[slot.id]
                  return (
                    <article key={slot.id} className="admin-cctv-card">
                      <div className="admin-cctv-card__top">
                        <div>
                          <p className="mono">{slot.id}</p>
                          <h3>{slot.title}</h3>
                          <p className="admin-muted">
                            {slot.subject}
                            {slot.timestamp ? ` · ${slot.timestamp}` : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          className={`btn btn--secondary${unlocked ? ' is-on' : ''}`}
                          onClick={() =>
                            void toggleCctvUnlock(slot.id, !unlocked)
                          }
                        >
                          {unlocked ? 'Unlocked' : 'Locked'}
                        </button>
                      </div>

                      {asset ? (
                        <div className="admin-cctv-preview">
                          <video src={asset.url} controls preload="metadata" />
                          <p className="admin-muted mono">
                            {asset.fileName} · {asset.source} ·{' '}
                            {asset.uploadedAt}
                          </p>
                          <div className="admin-btn-row">
                            <a
                              className="btn btn--secondary"
                              href={asset.url}
                              target="_blank"
                              rel="noreferrer"
                            >
                              Open media
                            </a>
                            <button
                              type="button"
                              className="btn btn--secondary"
                              onClick={() =>
                                void setCctvMedia(slot.id, null).then(() =>
                                  setUploadMsg(`Cleared media for ${slot.id}`),
                                )
                              }
                            >
                              Remove media
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="admin-muted">No media linked yet.</p>
                      )}

                      <div className="admin-cctv-ingest">
                        <label className="admin-field">
                          <span>Upload video file</span>
                          <input
                            type="file"
                            accept="video/*,image/*"
                            disabled={uploadBusy !== null}
                            onChange={(e) => {
                              const file = e.target.files?.[0] ?? null
                              e.target.value = ''
                              void handleCctvFile(slot.id, file)
                            }}
                          />
                        </label>
                        <label className="admin-field">
                          <span>Or paste media URL</span>
                          <div className="admin-url-row">
                            <input
                              value={urlDrafts[slot.id] ?? ''}
                              onChange={(e) =>
                                setUrlDrafts((d) => ({
                                  ...d,
                                  [slot.id]: e.target.value,
                                }))
                              }
                              placeholder="https://…"
                              disabled={uploadBusy !== null}
                            />
                            <button
                              type="button"
                              className="btn"
                              disabled={uploadBusy !== null}
                              onClick={() => void handleCctvUrl(slot.id)}
                            >
                              Save URL
                            </button>
                          </div>
                        </label>
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>
          </section>
        ) : null}

        {tab === 'media' ? (
          <section className="admin-card">
            <header className="admin-card__head">
              <h2>Identity cards · call audio · case files</h2>
              <p>
                Upload Aadhaar-style ID images, the suspicious call MP3, dossier
                photos, WhatsApp/CDR exports, and other packets. Paste a URL if
                file upload is unavailable.
              </p>
            </header>
            <div className="admin-card__body">
              {uploadMsg ? <p className="admin-flash">{uploadMsg}</p> : null}
              {uploadBusy ? (
                <p className="admin-muted">
                  Working on {uploadBusy}
                  {uploadPct > 0 ? ` · ${uploadPct}%` : ''}…
                </p>
              ) : null}

              <div className="admin-cctv-list">
                {EVIDENCE_MEDIA_SLOTS.map((slot) => {
                  const asset = evidenceMedia[slot.id]
                  const isAudio = slot.kind === 'audio'
                  const isImage =
                    slot.kind === 'identity' || slot.kind === 'image'
                  return (
                    <article key={slot.id} className="admin-cctv-card">
                      <div className="admin-cctv-card__top">
                        <div>
                          <p className="mono">{slot.id}</p>
                          <h3>{slot.title}</h3>
                          <p className="admin-muted">{slot.description}</p>
                        </div>
                        <span className="tag">{slot.kind.toUpperCase()}</span>
                      </div>

                      {asset ? (
                        <div className="admin-cctv-preview">
                          {isAudio ? (
                            <audio src={asset.url} controls preload="metadata" />
                          ) : isImage ? (
                            <img
                              src={asset.url}
                              alt={slot.title}
                              className="admin-media-img"
                            />
                          ) : (
                            <p className="admin-muted mono">{asset.url}</p>
                          )}
                          <p className="admin-muted mono">
                            {asset.fileName} · {asset.source} ·{' '}
                            {asset.uploadedAt}
                          </p>
                          <div className="admin-btn-row">
                            <a
                              className="btn btn--secondary"
                              href={asset.url}
                              target="_blank"
                              rel="noreferrer"
                            >
                              Open file
                            </a>
                            <button
                              type="button"
                              className="btn btn--secondary"
                              onClick={() =>
                                void setEvidenceMedia(slot.id, null).then(() =>
                                  setUploadMsg(`Cleared ${slot.id}`),
                                )
                              }
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="admin-muted">No file linked yet.</p>
                      )}

                      <div className="admin-cctv-ingest">
                        <label className="admin-field">
                          <span>Upload file</span>
                          <input
                            type="file"
                            accept={slot.accept}
                            disabled={uploadBusy !== null}
                            onChange={(e) => {
                              const file = e.target.files?.[0] ?? null
                              e.target.value = ''
                              void handleEvidenceFile(slot.id, file)
                            }}
                          />
                        </label>
                        <label className="admin-field">
                          <span>Or paste media URL</span>
                          <div className="admin-url-row">
                            <input
                              value={evidenceUrlDrafts[slot.id] ?? ''}
                              onChange={(e) =>
                                setEvidenceUrlDrafts((d) => ({
                                  ...d,
                                  [slot.id]: e.target.value,
                                }))
                              }
                              placeholder="https://…"
                              disabled={uploadBusy !== null}
                            />
                            <button
                              type="button"
                              className="btn"
                              disabled={uploadBusy !== null}
                              onClick={() => void handleEvidenceUrl(slot.id)}
                            >
                              Save URL
                            </button>
                          </div>
                        </label>
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>
          </section>
        ) : null}

        {tab === 'evidence' ? (
          <>
            <section className="admin-card">
              <header className="admin-card__head">
                <h2>Evidence unlocks</h2>
                <p>Force-open dossier evidence items for all teams.</p>
              </header>
              <div className="admin-card__body admin-card__body--flush">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Title</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {EVIDENCE.map((ev) => {
                      const unlocked = global.unlockedEvidenceIds.includes(
                        ev.id,
                      )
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
            </section>

            <section className="admin-card">
              <header className="admin-card__head">
                <h2>Add searchable evidence</h2>
                <p>
                  Modular items appear in the search terminal when keywords
                  match.
                </p>
              </header>
              <div className="admin-card__body">
                <form
                  className="admin-form"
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
                  <div className="admin-form-grid">
                    <label className="admin-field">
                      <span>Title</span>
                      <input
                        value={newEvidence.title}
                        onChange={(e) =>
                          setNewEvidence((s) => ({
                            ...s,
                            title: e.target.value,
                          }))
                        }
                        required
                      />
                    </label>
                    <label className="admin-field">
                      <span>Keywords (comma-separated)</span>
                      <input
                        value={newEvidence.keywords}
                        onChange={(e) =>
                          setNewEvidence((s) => ({
                            ...s,
                            keywords: e.target.value,
                          }))
                        }
                        required
                      />
                    </label>
                    <label className="admin-field">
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
                    <label className="admin-field">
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
                  </div>
                  <label className="admin-field">
                    <span>Content</span>
                    <textarea
                      value={newEvidence.content}
                      onChange={(e) =>
                        setNewEvidence((s) => ({
                          ...s,
                          content: e.target.value,
                        }))
                      }
                      rows={4}
                      required
                    />
                  </label>
                  <button type="submit" className="btn">
                    Add evidence
                  </button>
                </form>

                {global.modularEvidence.length > 0 ? (
                  <ul className="admin-list" style={{ marginTop: '1.25rem' }}>
                    {global.modularEvidence.map((m) => (
                      <li key={m.id}>
                        <strong>{m.title}</strong> · {m.keywords.join(', ')}{' '}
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
          </>
        ) : null}

        {tab === 'teams' ? (
          <section className="admin-card">
            <header className="admin-card__head">
              <h2>Team progress</h2>
              <p>Live stage, search count, and manual overrides.</p>
            </header>
            <div className="admin-card__body admin-card__body--flush">
              <table className="admin-table">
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
                      <td>
                        <div className="admin-team-actions">
                          <select
                            value={t.stage}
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
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {tab === 'answers' ? (
          <section className="admin-card">
            <header className="admin-card__head">
              <h2>Answer key · full flow</h2>
              <p>Command-only. Never expose these on participant screens.</p>
            </header>
            <div className="admin-card__body">
              <ol className="admin-answer-list">
                {ADMIN_ANSWER_KEY.flow.map((step) => (
                  <li key={step.step}>
                    <strong>Step {step.step}</strong>
                    <div>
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
                              with{' '}
                              <span className="mono">
                                {step.keys.join(' · ')}
                              </span>
                            </>
                          ) : null}
                        </>
                      ) : null}
                    </div>
                    <p className="admin-muted">→ {step.unlocks}</p>
                  </li>
                ))}
              </ol>
              <div className="admin-divider" />
              <h3 className="admin-subhead">Final accusation</h3>
              <table className="admin-table admin-table--compact">
                <tbody>
                  <tr>
                    <th>WHO</th>
                    <td>{ADMIN_ANSWER_KEY.finalAccusation.who}</td>
                  </tr>
                  <tr>
                    <th>WHEN</th>
                    <td className="mono">
                      {ADMIN_ANSWER_KEY.finalAccusation.when}
                    </td>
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
              <ul className="admin-list">
                {ADMIN_ANSWER_KEY.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  )
}
