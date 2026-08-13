import { CASE, TIMELINE } from '../data/case'

export function Timeline() {
  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1 className="page__title">Investigation Timeline</h1>
          <p className="page__path">
            CaseWorks &gt; {CASE.id} &gt; Timeline
          </p>
        </div>
        <div className="page__head-meta">{TIMELINE.length} keyed events</div>
      </div>

      <section className="win">
        <div className="win__title">Chronology (reconstructed)</div>
        <div className="win__body win__body--flush">
          <table className="grid">
            <thead>
              <tr>
                <th>ID</th>
                <th>Timestamp</th>
                <th>Event</th>
                <th>Detail</th>
                <th>Source</th>
                <th>Severity</th>
              </tr>
            </thead>
            <tbody>
              {TIMELINE.map((event) => (
                <tr key={event.id}>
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
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
