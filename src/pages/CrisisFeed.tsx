import { Navigate } from 'react-router-dom'
import { AdityaCallTranscript } from '../components/AdityaCallTranscript'
import { CASE } from '../data/case'
import { useInvestigation } from '../context/InvestigationContext'

export function CrisisFeed() {
  const { global } = useInvestigation()
  const rows = global.crisisHistory.map((c) => ({
    id: c.code,
    time: new Date(c.triggeredAt).toLocaleTimeString(),
    title: c.title,
    body: c.body,
    code: c.code,
    priority: 'P1' as const,
  }))

  // Hide crisis feed chrome until command has fired at least one crisis
  if (rows.length === 0) {
    return <Navigate to="/" replace />
  }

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

      <AdityaCallTranscript />
    </div>
  )
}
