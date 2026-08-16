import { CASE, TIMELINE } from '../data/case'
import { useInvestigation } from '../context/InvestigationContext'

const DEATH_EVENT = {
  id: 'T-DEATH',
  time: '2026-08-17 · 19:47:12',
  title: 'FATAL INCIDENT',
  detail:
    'Estimated time of death from victim smartwatch physiological activity.',
  source: 'CRISIS-03 / Smartwatch',
  severity: 'critical' as const,
}

export function Timeline() {
  const { hasCrisis, pinTimeline, team, advanceTo } = useInvestigation()
  const showDeath = hasCrisis('crisis_smartwatch')
  const events = showDeath ? [...TIMELINE, DEATH_EVENT] : TIMELINE

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1 className="page__title">Investigation Timeline</h1>
          <p className="page__path">
            CaseWorks &gt; {CASE.id} &gt; Timeline
          </p>
        </div>
        <div className="page__head-meta">{events.length} keyed events</div>
      </div>

      <section className="panel search-objective">
        <p className="search-objective__label">EVIDENCE BOARD</p>
        <h2>Place recovered events chronologically</h2>
        <p className="hint">
          After 19:35 — Unknown individual enters, the fatal window is initially
          unknown. Later physiological evidence may close the gap.
        </p>
      </section>

      <section className="win">
        <div className="win__title">Chronology (reconstructed)</div>
        <div className="win__body win__body--flush">
          <table className="grid">
            <thead>
              <tr>
                <th>Pin</th>
                <th>ID</th>
                <th>Timestamp</th>
                <th>Event</th>
                <th>Detail</th>
                <th>Source</th>
                <th>Severity</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => {
                const pinned = team.timelinePins.includes(event.id)
                return (
                  <tr key={event.id} className={pinned ? 'is-flagged' : ''}>
                    <td>
                      <button
                        type="button"
                        className="btn btn--secondary"
                        onClick={() => {
                          void pinTimeline(event.id)
                          void advanceTo('timeline')
                        }}
                      >
                        {pinned ? 'PINNED' : 'PIN'}
                      </button>
                    </td>
                    <td className="mono">{event.id}</td>
                    <td className="mono">{event.time}</td>
                    <td>{event.title}</td>
                    <td>{event.detail}</td>
                    <td className="mono">{event.source}</td>
                    <td>
                      <span
                        className={
                          event.severity === 'critical'
                            ? 'tag tag--warn'
                            : event.severity === 'notable'
                              ? 'tag tag--mid'
                              : 'tag'
                        }
                      >
                        {event.severity}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {!showDeath ? (
          <div className="win__footer">
            Gap after 19:35 remains open — fatal incident time not yet
            established.
          </div>
        ) : (
          <div className="win__footer">
            OBJECTIVE: IDENTIFY THE UNKNOWN INDIVIDUAL who entered at 19:35.
          </div>
        )}
      </section>
    </div>
  )
}
