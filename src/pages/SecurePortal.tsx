import { Link } from 'react-router-dom'
import { useInvestigation } from '../context/InvestigationContext'
import { EXTERNAL_EVIDENCE, hasReachedStage } from '../data/investigation'

export function SecurePortal() {
  const { effectiveStage, advanceTo, hasCrisis } = useInvestigation()
  const granted = hasReachedStage(effectiveStage, 'qr')
  const laptopLive = hasCrisis('crisis_laptop')

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1 className="page__title">MFB Secure Evidence Portal</h1>
          <p className="page__path">QR Authentication · Case POKURI-17</p>
        </div>
      </div>

      {!granted ? (
        <section className="win">
          <div className="win__title">ACCESS CHECK</div>
          <div className="win__body">
            <h2 className="search-result__title">ACCESS DENIED</h2>
            <pre className="search-result__sub">
              EVIDENCE RECORD NOT YET AVAILABLE.
              COMPLETE PREVIOUS INVESTIGATION STAGES FIRST.
            </pre>
            <Link className="btn btn--secondary" to="/search">
              RETURN TO SEARCH TERMINAL
            </Link>
          </div>
        </section>
      ) : (
        <section className="win portal-granted">
          <div className="win__title">SESSION</div>
          <div className="win__body">
            <p className="tag tag--ok">ACCESS GRANTED</p>
            <h2>CASE: POKURI-17</h2>
            <div className="block-label">DIGITAL DEVICE EVIDENCE</div>
            <p>
              {laptopLive
                ? 'STATUS: LAPTOP EXTRACT RELEASED — forensic workstation online.'
                : 'STATUS: RECOVERY PENDING — awaiting crisis desk release of victim device extract.'}
            </p>
            <div className="login-form__actions">
              {laptopLive ? (
                <a
                  className="btn"
                  href={EXTERNAL_EVIDENCE.victimLaptop.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  OPEN VICTIM LAPTOP
                </a>
              ) : null}
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => void advanceTo('device')}
              >
                MARK PORTAL CLEARED
              </button>
              <Link className="btn btn--secondary" to="/communications">
                OPEN COMMUNICATIONS
              </Link>
              <Link className="btn btn--secondary" to="/search">
                SEARCH TERMINAL
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
