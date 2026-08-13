import { CASE, CRISIS_FEED } from '../data/case'

export function CrisisFeed() {
  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1 className="page__title">Alert Queue</h1>
          <p className="page__path">
            CaseWorks &gt; {CASE.id} &gt; Alerts
          </p>
        </div>
        <div className="page__head-meta">
          {CRISIS_FEED.length} notifications · polling every 30s
        </div>
      </div>

      <section className="win">
        <div className="win__title">Division notifications</div>
        <div className="win__body win__body--flush">
          <table className="grid">
            <thead>
              <tr>
                <th>ID</th>
                <th>Time</th>
                <th>Pri</th>
                <th>Code</th>
                <th>Title</th>
                <th>Body</th>
              </tr>
            </thead>
            <tbody>
              {CRISIS_FEED.map((item) => (
                <tr key={item.id}>
                  <td className="mono">{item.id}</td>
                  <td className="mono">{item.time}</td>
                  <td>
                    <span
                      className={
                        item.priority === 'P1' ? 'tag tag--warn' : 'tag'
                      }
                    >
                      {item.priority}
                    </span>
                  </td>
                  <td className="mono">{item.code}</td>
                  <td>{item.title}</td>
                  <td>{item.body}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
