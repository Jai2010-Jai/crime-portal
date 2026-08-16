import { CASE, CRISIS_FEED } from '../data/case'
import { useInvestigation } from '../context/InvestigationContext'

export function CrisisFeed() {
  const { global, hasCrisis } = useInvestigation()

  const live = global.crisisHistory.map((c) => ({
    id: c.code,
    time: new Date(c.triggeredAt).toLocaleTimeString(),
    title: c.title,
    body: c.body,
    code: c.code,
    priority: 'P1' as const,
  }))

  const staticFeed = CRISIS_FEED.filter((item) => {
    // Hide premature "device recovered" style notices until crises fire
    if (item.code === 'MOB-WA') return hasCrisis('crisis_laptop')
    return true
  })

  const rows = [...live, ...staticFeed]

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1 className="page__title">Crisis / Alert Queue</h1>
          <p className="page__path">
            CaseWorks &gt; {CASE.id} &gt; Alerts
          </p>
        </div>
        <div className="page__head-meta">
          {rows.length} notifications · live command sync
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
              {rows.map((item, i) => (
                <tr key={`${item.id}-${i}`}>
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
