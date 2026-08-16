import { Link } from 'react-router-dom'
import { CASE, COMMUNICATIONS } from '../data/case'
import { EXTERNAL_EVIDENCE } from '../data/investigation'
import { useInvestigation } from '../context/InvestigationContext'

export function Communications() {
  const { hasCrisis, global } = useInvestigation()
  const unlocked = hasCrisis('crisis_laptop')
  const laptopUrl = EXTERNAL_EVIDENCE.victimLaptop.url
  const wa = global.evidenceMedia?.['WA-EXPORT']
  const cdr = global.evidenceMedia?.['CDR-EXPORT']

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
            <h2>Victim device forensic workstation available</h2>
            <p className="hint">
              Interrogate WhatsApp threads and call history on the recovered
              laptop image.
            </p>
            <div className="login-form__actions" style={{ marginTop: 12 }}>
              <a
                className="btn"
                href={laptopUrl}
                target="_blank"
                rel="noreferrer"
              >
                OPEN VICTIM LAPTOP
              </a>
              <Link className="btn btn--secondary" to="/evidence">
                EVIDENCE REGISTER
              </Link>
            </div>
            <p className="mono hint" style={{ marginTop: 8 }}>
              {laptopUrl}
            </p>
          </section>

          <section className="win">
            <div className="win__title">Device modules</div>
            <div className="win__body">
              <div className="admin-btn-row">
                <a
                  className="btn"
                  href={laptopUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Launch laptop workstation
                </a>
                {wa ? (
                  <a
                    className="btn btn--secondary"
                    href={wa.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    WhatsApp export
                  </a>
                ) : null}
                {cdr ? (
                  <a
                    className="btn btn--secondary"
                    href={cdr.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    CDR export
                  </a>
                ) : null}
              </div>
            </div>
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
