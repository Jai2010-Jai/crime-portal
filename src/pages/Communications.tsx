import { Link } from 'react-router-dom'
import { AdityaCallTranscript } from '../components/AdityaCallTranscript'
import { SuspectStatementsViewer } from '../components/SuspectStatementsViewer'
import { VictimLaptopPortalControl } from '../components/VictimLaptopPortalControl'
import { CASE, COMMUNICATIONS } from '../data/case'
import {
  isVictimLaptopUnlocked,
  MORSE_CALLER_FILE_ID,
  VICTIM_LAPTOP_PORTAL_URL,
} from '../data/investigation'
import { SUSPECT_STATEMENTS_FILE_ID } from '../data/suspectStatements'
import { useInvestigation } from '../context/InvestigationContext'

export function Communications() {
  const { hasCrisis, global, team } = useInvestigation()
  const unlocked = hasCrisis('crisis_laptop')
  const laptopPortalOpen = isVictimLaptopUnlocked(team)
  const wa = global.evidenceMedia?.['WA-EXPORT']
  const cdr = global.evidenceMedia?.['CDR-EXPORT']
  const statementsUnlocked =
    team.decryptedFiles.includes(MORSE_CALLER_FILE_ID) ||
    team.decryptedFiles.includes(SUSPECT_STATEMENTS_FILE_ID)
  const adityaCallLive = hasCrisis('crisis_aditya_call')
  const deskOpen = unlocked || adityaCallLive || statementsUnlocked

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

      {!deskOpen ? (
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
          {unlocked ? (
            <>
              <section className="panel search-objective">
                <p className="search-objective__label">
                  {laptopPortalOpen
                    ? 'LAPTOP EXTRACT LIVE'
                    : 'LAPTOP EXTRACT SEALED'}
                </p>
                <h2>
                  {laptopPortalOpen
                    ? 'Victim device forensic workstation available'
                    : 'Victim device recovered — portal sealed'}
                </h2>
                <p className="hint">
                  {laptopPortalOpen
                    ? 'Interrogate WhatsApp threads and call history on the recovered laptop image.'
                    : 'Decrypt ADITYA_JOURNAL.enc on Search Terminal / Forensics (post–identity gate panel) to release the live workstation link.'}
                </p>
                <div className="login-form__actions" style={{ marginTop: 12 }}>
                  <VictimLaptopPortalControl />
                </div>
                {laptopPortalOpen ? (
                  <p className="mono hint" style={{ marginTop: 8 }}>
                    {VICTIM_LAPTOP_PORTAL_URL}
                  </p>
                ) : null}
              </section>

              <section className="win">
                <div className="win__title">Device modules</div>
                <div className="win__body">
                  <div className="admin-btn-row">
                    <VictimLaptopPortalControl label="Launch laptop workstation" />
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
          ) : null}

          <SuspectStatementsViewer />

          <AdityaCallTranscript />
        </>
      )}
    </div>
  )
}
