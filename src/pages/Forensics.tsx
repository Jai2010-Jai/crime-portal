import { CASE, FORENSICS } from '../data/case'

export function Forensics() {
  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1 className="page__title">Forensics Desk</h1>
          <p className="page__path">
            CaseWorks &gt; {CASE.id} &gt; Forensics
          </p>
        </div>
        <div className="page__head-meta">{FORENSICS.length} examinations</div>
      </div>

      <section className="win">
        <div className="win__title">Lab queue / findings</div>
        <div className="win__body win__body--flush">
          <table className="grid">
            <thead>
              <tr>
                <th>ID</th>
                <th>Examination</th>
                <th>Status</th>
                <th>Analyst</th>
                <th>Finding</th>
              </tr>
            </thead>
            <tbody>
              {FORENSICS.map((f) => (
                <tr key={f.id}>
                  <td className="mono">{f.id}</td>
                  <td>{f.title}</td>
                  <td>
                    <span
                      className={
                        f.status === 'Complete' ? 'tag tag--ok' : 'tag tag--mid'
                      }
                    >
                      {f.status}
                    </span>
                  </td>
                  <td>{f.analyst}</td>
                  <td>{f.finding}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
