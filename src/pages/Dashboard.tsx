import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CASE, EVIDENCE, SUSPECTS, TIMELINE, VICTIM } from '../data/case'
import { EXTERNAL_EVIDENCE, STAGE_META } from '../data/investigation'
import { useInvestigation } from '../context/InvestigationContext'

const TASKS_INIT = [
  { id: 't1', label: 'Identify the location shown in Evidence 001', done: false },
  { id: 't2', label: 'Survey 360° surroundings of the verified site', done: false },
  { id: 't3', label: 'Trace Project Aegis financial references', done: false },
  { id: 't4', label: 'Identify 19:35 unknown hotel entrant', done: false },
  { id: 't5', label: 'File final case reconstruction', done: false },
]

const NOTES = [
  'Victim: Aditya Pokuri — Mathsis Labs / Project Aegis.',
  'Anaga exits Suite 408 at 19:31; unknown entrant at 19:35.',
  '₹5 crore unauthorized Aegis transfer — Teesha Madina Chaudary.',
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
  const [tasks, setTasks] = useState(TASKS_INIT)
  const [note, setNote] = useState('')
  const [expandedPoi, setExpandedPoi] = useState<string | null>(null)
  const { effectiveStage, isEvidenceUnlocked, team, casePaused, hasCrisis } =
    useInvestigation()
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
              <a
                className="btn btn--secondary"
                href={EXTERNAL_EVIDENCE.victimLaptop.url}
                target="_blank"
                rel="noreferrer"
              >
                OPEN VICTIM LAPTOP
              </a>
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
            <p className="dash-hero__stamp">17 AUG 2026 · RIVERSIDE HOTEL</p>
          </div>
        </div>
      </section>

      <div className="dash-grid">
        <section className="panel dash-timeline">
          <header className="panel__head">
            <h2>Case Timeline</h2>
            <Link to="/timeline">OPEN</Link>
          </header>
          <ol className="timeline-list">
            {TIMELINE.slice(0, 6).map((item) => (
              <li key={item.id}>
                <span className="timeline-list__mark" data-sev={item.severity} />
                <div>
                  <time>{item.time}</time>
                  <strong>{item.title}</strong>
                  <p>{item.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="panel dash-evidence">
          <header className="panel__head">
            <h2>Evidence Board</h2>
            <Link to="/evidence">VIEW ALL</Link>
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

        <section className="panel dash-map">
          <header className="panel__head">
            <h2>Relationship Map</h2>
          </header>
          <div className="rel-map">
            <svg viewBox="0 0 360 200" className="rel-map__svg" aria-hidden="true">
              <line x1="180" y1="100" x2="70" y2="40" className="rel-map__line is-direct" />
              <line x1="180" y1="100" x2="290" y2="45" className="rel-map__line is-direct" />
              <line x1="180" y1="100" x2="60" y2="160" className="rel-map__line is-indirect" />
              <line x1="180" y1="100" x2="300" y2="155" className="rel-map__line is-conflict" />
              <line x1="180" y1="100" x2="180" y2="30" className="rel-map__line is-indirect" />
              <circle cx="180" cy="100" r="28" className="rel-map__node is-victim" />
              <text x="180" y="97" textAnchor="middle" className="rel-map__label">
                VICTIM
              </text>
              <text x="180" y="110" textAnchor="middle" className="rel-map__sub">
                {VICTIM.name}
              </text>
              {[
                [70, 40, 'POI'],
                [290, 45, 'POI'],
                [60, 160, 'POI'],
                [300, 155, 'POI'],
                [180, 30, 'POI'],
              ].map(([x, y, label], idx) => (
                <g key={idx}>
                  <circle cx={x as number} cy={y as number} r="16" className="rel-map__node" />
                  <text
                    x={x as number}
                    y={(y as number) + 4}
                    textAnchor="middle"
                    className="rel-map__poi"
                  >
                    {label}
                  </text>
                </g>
              ))}
            </svg>
            <ul className="rel-map__legend">
              <li>
                <i className="is-direct" /> Direct Connection
              </li>
              <li>
                <i className="is-indirect" /> Indirect Connection
              </li>
              <li>
                <i className="is-conflict" /> Conflict
              </li>
            </ul>
          </div>
        </section>

        <section className="panel dash-tasks">
          <header className="panel__head">
            <h2>Investigation Tasks</h2>
          </header>
          <ul className="task-list">
            {tasks.map((task) => (
              <li key={task.id} className={task.done ? 'is-done' : ''}>
                <button
                  type="button"
                  onClick={() =>
                    setTasks((prev) =>
                      prev.map((t) =>
                        t.id === task.id ? { ...t, done: !t.done } : t,
                      ),
                    )
                  }
                >
                  <span className="task-list__box" aria-hidden="true">
                    {task.done ? '✓' : ''}
                  </span>
                  {task.label}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel dash-notes">
          <header className="panel__head">
            <h2>Investigation Notes</h2>
          </header>
          <ul className="note-list">
            {NOTES.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
          <div className="note-editor">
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
            />
            <button type="button" className="mfb-btn">
              SAVE NOTE
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
