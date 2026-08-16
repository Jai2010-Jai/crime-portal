import { Link } from 'react-router-dom'
import { CASE, COMMUNICATIONS } from '../data/case'
import { useInvestigation } from '../context/InvestigationContext'

export function Communications() {
  const { hasCrisis } = useInvestigation()
  const unlocked = hasCrisis('crisis_laptop')

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1 className="page__title">Communications Desk</h1>
          <p className="page__path">
            CaseWorks &gt; {CASE.id} &gt; Communications
          </p>
        </div>
      </div>

      {!unlocked ? (
        <section className="win">
          <div className="win__title">DEVICE MODULES</div>
          <div className="win__body">
            <h2 className="search-result__title">ACCESS DENIED</h2>
            <pre className="search-result__sub">
              EVIDENCE RECORD NOT YET AVAILABLE.
              COMPLETE PREVIOUS INVESTIGATION STAGES FIRST.
              Victim device extract pending crisis release.
            </pre>
            <Link className="btn btn--secondary" to="/search">
              RETURN TO SEARCH
            </Link>
          </div>
        </section>
      ) : (
        <>
          <section className="panel search-objective">
            <p className="search-objective__label">LAPTOP EXTRACT LIVE</p>
            <h2>WhatsApp + call-history modules available</h2>
            <p className="hint">
              Interrogate digital evidence via Evidence Register and POI dossiers.
              Content can be expanded later without changing core architecture.
            </p>
          </section>
          <section className="win">
            <div className="win__title">Secure traffic</div>
            <div className="win__body win__body--flush">
              <table className="grid">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Channel</th>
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
                      <td>{c.from}</td>
                      <td>{c.subject}</td>
                      <td>{c.preview}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
