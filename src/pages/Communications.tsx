import { CASE, COMMUNICATIONS } from '../data/case'

export function Communications() {
  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1 className="page__title">Communications Log</h1>
          <p className="page__path">
            CaseWorks &gt; {CASE.id} &gt; Comms
          </p>
        </div>
        <div className="page__head-meta">
          {COMMUNICATIONS.length} messages under legal hold
        </div>
      </div>

      <section className="win">
        <div className="win__title">Interagency / case correspondence</div>
        <div className="win__body win__body--flush">
          <table className="grid">
            <thead>
              <tr>
                <th>ID</th>
                <th>Channel</th>
                <th>Time</th>
                <th>From</th>
                <th>Subject</th>
                <th>Preview</th>
              </tr>
            </thead>
            <tbody>
              {COMMUNICATIONS.map((c) => (
                <tr key={c.id}>
                  <td className="mono">{c.id}</td>
                  <td>{c.channel}</td>
                  <td className="mono">{c.time}</td>
                  <td>{c.from}</td>
                  <td>{c.subject}</td>
                  <td>{c.preview}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
