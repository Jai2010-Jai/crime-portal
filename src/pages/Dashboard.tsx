import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CASE, EVIDENCE, SUSPECTS } from '../data/case'
import { STAGE_META } from '../data/investigation'
import { VictimLaptopPortalControl } from '../components/VictimLaptopPortalControl'
import { useInvestigation } from '../context/InvestigationContext'

const NOTES = [
  'Victim: Aditya Pokuri — Mathsis Labs / Project Aegis.',
  'Teesha exits Suite 408 at 19:31; unknown entrant at 19:35.',
  '₹5 crore unauthorized Aegis transfer — Anagha (Director of Finance).',
  'No direct digital contact recovered between Abhinandan Paul and victim.',
]

function evidenceIcon(type: string) {
  switch (type) {
    case 'cctv':
    case 'photo':
      return '▣'
    case 'chat':
    case 'email':
      return '✉'
    case 'archive':
      return '▤'
    case 'fingerprint':
      return '◉'
    case 'audio':
    case 'call':
      return '◐'
    default:
      return '◇'
  }
}

function riskTone(risk: string) {
  if (risk === 'elevated') return 'high'
  if (risk === 'moderate') return 'mid'
  return 'low'
}

function Fingerprint() {
  return (
    <svg className="dash-hero__print" viewBox="0 0 120 140" aria-hidden="true">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <path
          key={i}
          d={`M${26 + i * 2.5} ${36 + i * 3.5}C${42 + i} ${24 + i * 2},${78 - i} ${24 + i * 2},${94 - i * 2.5} ${36 + i * 3.5}C${100 - i * 1.5} ${68},${90 - i} ${108 - i * 2.5},60 ${116 - i * 1.8}C${30 + i} ${108 - i * 2.5},${20 + i * 1.5} ${68},${26 + i * 2.5} ${36 + i * 3.5}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.1"
          opacity={0.35 + i * 0.07}
        />
      ))}
    </svg>
  )
}

export function Dashboard() {
  const [note, setNote] = useState('')
  const [expandedPoi, setExpandedPoi] = useState<string | null>(null)
  const {
    effectiveStage,
    isEvidenceUnlocked,
    team,
    casePaused,
    hasCrisis,
    saveInvestigationNote,
    removeInvestigationNote,
  } = useInvestigation()
  const [noteBusy, setNoteBusy] = useState(false)
  const [noteFlash, setNoteFlash] = useState<string | null>(null)
  const stageMeta = STAGE_META[effectiveStage]
  const laptopLive = hasCrisis('crisis_laptop')
  const board = EVIDENCE.slice(0, 10)
  const openCount = useMemo(
    () => EVIDENCE.filter((e) => isEvidenceUnlocked(e.id, e.tags)).length,
    [isEvidenceUnlocked],
  )
  const recovered = Math.min(
    100,
    Math.round((openCount / Math.max(EVIDENCE.length, 1)) * 100),
  )

  return (
    <div className="dash">
      <section className="dash-hero panel">
        <div className="dash-hero__copy">
          <p className="dash-hero__case">CASE {CASE.id}</p>
          <h1>{CASE.codename}</h1>
          <div className="dash-hero__meta">
            <span>
              Case Status:{' '}
              <strong>{casePaused ? 'PAUSED' : CASE.status}</strong>
            </span>
            <span>
              Stage:{' '}
              <strong>
                {stageMeta.index}/13 · {stageMeta.label}
              </strong>
            </span>
            <span>
              Queries: <strong>{team.searchCount}</strong>
            </span>
          </div>
          <p className="dash-objective">
            <strong>OBJECTIVE:</strong> {stageMeta.objective}
          </p>
          <div className="login-form__actions" style={{ marginTop: 12 }}>
            <Link className="btn" to="/search">
              OPEN SEARCH TERMINAL
            </Link>
            {laptopLive ? (
              <VictimLaptopPortalControl className="btn btn--secondary" />
            ) : null}
          </div>
        </div>
        <div className="dash-hero__side">
          <Fingerprint />
          <div className="dash-hero__bar-wrap">
            <div className="dash-hero__bar-label">
              <span>Evidence Recovered</span>
              <strong>{recovered}%</strong>
            </div>
            <div className="dash-hero__bar">
              <i style={{ width: `${recovered}%` }} />
            </div>
            <p className="dash-hero__stamp">17 AUG 2026 · HOTEL TAJ MG ROAD</p>
          </div>
        </div>
      </section>

      <div className="dash-grid">
        <section className="panel dash-evidence">
          <header className="panel__head">
            <h2>Evidence Board</h2>
          </header>
          <div className="ev-board">
            {board.map((ev, i) => {
              const locked = !isEvidenceUnlocked(ev.id, ev.tags)
              return (
                <article
                  key={ev.id}
                  className={`ev-card${locked ? ' is-locked' : ''}`}
                >
                  <div className="ev-card__icon">{evidenceIcon(ev.type)}</div>
                  <p className="ev-card__id">E-{String(i + 1).padStart(2, '0')}</p>
                  <h3>{ev.title}</h3>
                  <p className="ev-card__file">{ev.filename}</p>
                  <span className={`ev-card__status${locked ? ' is-locked' : ''}`}>
                    {locked ? 'LOCKED' : 'AVAILABLE'}
                  </span>
                </article>
              )
            })}
          </div>
        </section>

        <section className="panel dash-suspects">
          <header className="panel__head">
            <h2>Suspect Database</h2>
            <Link to="/suspects">OPEN</Link>
          </header>
          <ul className="suspect-list">
            {SUSPECTS.map((s) => {
              const active = expandedPoi === s.id
              return (
                <li key={s.id} className={active ? 'is-expanded' : ''}>
                  <button
                    type="button"
                    className="suspect-list__hit"
                    onClick={() =>
                      setExpandedPoi((id) => (id === s.id ? null : s.id))
                    }
                    aria-expanded={active}
                  >
                    <img src={s.portrait} alt="" />
                    <div>
                      <strong>{s.name}</strong>
                      <span>{s.occupation}</span>
                    </div>
                    <div className={`risk risk--${riskTone(s.risk)}`}>
                      <em>RISK</em>
                      <b />
                    </div>
                  </button>
                  {active ? (
                    <div className="suspect-list__detail">
                      <img src={s.portrait} alt="" className="suspect-list__detail-photo" />
                      <div>
                        <p>
                          <b>{s.id}</b> · {s.alias || s.relationship}
                        </p>
                        <p>{s.vitals.age} yrs · {s.vitals.height} · {s.vitals.sex}</p>
                        <p className="suspect-list__detail-bg">{s.background}</p>
                        <Link to="/suspects">Open full dossier →</Link>
                      </div>
                    </div>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </section>

        <section className="panel dash-notes">
          <header className="panel__head">
            <h2>Investigation Notes</h2>
          </header>
          <ul className="note-list">
            {NOTES.map((n) => (
              <li key={n} className="note-list__seed">
                {n}
              </li>
            ))}
            {(team.investigationNotes ?? []).map((n) => (
              <li key={n.id} className="note-list__user">
                <div>
                  <p>{n.text}</p>
                  <time dateTime={n.at}>
                    {new Date(n.at).toLocaleString()}
                  </time>
                </div>
                <button
                  type="button"
                  className="note-list__remove"
                  aria-label="Delete note"
                  onClick={() => void removeInvestigationNote(n.id)}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
          <form
            className="note-editor"
            onSubmit={(e) => {
              e.preventDefault()
              const text = note.trim()
              if (!text || noteBusy) return
              setNoteBusy(true)
              setNoteFlash(null)
              void saveInvestigationNote(text)
                .then(() => {
                  setNote('')
                  setNoteFlash('NOTE FILED')
                })
                .catch(() => {
                  setNoteFlash('SAVE FAILED — retry')
                })
                .finally(() => setNoteBusy(false))
            }}
          >
            <div className="note-editor__tools" aria-hidden="true">
              <span>B</span>
              <span>I</span>
              <span>U</span>
              <span>•</span>
            </div>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add classified observation…"
              rows={3}
              required
            />
            {noteFlash ? <p className="note-editor__flash">{noteFlash}</p> : null}
            <button type="submit" className="mfb-btn" disabled={noteBusy || !note.trim()}>
              {noteBusy ? 'SAVING…' : 'SAVE NOTE'}
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}
