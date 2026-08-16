import { CASE, FORENSICS } from '../data/case'
import { CCTV_SLOTS } from '../data/investigation'
import { useInvestigation } from '../context/InvestigationContext'
import { hasReachedStage } from '../data/investigation'

export function Forensics() {
  const { isCctvUnlocked, effectiveStage, hasCrisis, advanceTo, team } =
    useInvestigation()
  const cctvReady =
    hasReachedStage(effectiveStage, 'cctv') ||
    team.decryptedFiles.includes('MFB_FINAL_ARCHIVE') ||
    hasCrisis('crisis_call')

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1 className="page__title">Forensics / CCTV Desk</h1>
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

      <section className="win" style={{ marginTop: 16 }}>
        <div className="win__title">CCTV evidence slots</div>
        <div className="win__body">
          {!cctvReady ? (
            <pre className="search-result__sub">
              ACCESS DENIED
              CCTV archive not yet released for this investigation stage.
            </pre>
          ) : (
            <table className="grid">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Subject</th>
                  <th>Title</th>
                  <th>Timestamp</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {CCTV_SLOTS.map((slot) => {
                  const open = isCctvUnlocked(slot.id)
                  return (
                    <tr key={slot.id} className={open ? '' : 'is-locked'}>
                      <td className="mono">{slot.id}</td>
                      <td>{slot.subject}</td>
                      <td>{slot.title}</td>
                      <td className="mono">{slot.timestamp ?? '—'}</td>
                      <td>
                        {open ? (
                          <span className="tag tag--ok">AVAILABLE</span>
                        ) : (
                          <span className="tag">LOCKED</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
          <div className="login-form__actions" style={{ marginTop: 12 }}>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => void advanceTo('cctv')}
            >
              Mark CCTV desk reviewed
            </button>
          </div>
          <p className="hint">
            Footage files can be unlocked individually from the Admin console
            without code changes. Riverside timestamps remain fixed (19:15–19:35).
          </p>
        </div>
      </section>

      {hasCrisis('crisis_call') ? (
        <section className="win" style={{ marginTop: 16 }}>
          <div className="win__title">FORENSIC AUDIO · Suspicious call</div>
          <div className="win__body">
            <table className="data data--compact">
              <tbody>
                <tr>
                  <th>Evidence ID</th>
                  <td className="mono">AUD-SUS-01</td>
                </tr>
                <tr>
                  <th>Timestamp</th>
                  <td className="mono">2026-08-17 · recovered</td>
                </tr>
                <tr>
                  <th>Source</th>
                  <td>UNKNOWN</td>
                </tr>
                <tr>
                  <th>Status</th>
                  <td>PARTIALLY RECOVERED / FORENSIC AUDIO</td>
                </tr>
              </tbody>
            </table>
            <audio controls style={{ width: '100%', marginTop: 12 }}>
              <track kind="captions" />
            </audio>
            <p className="hint">
              Audio file pending ingest. Call references Project Aegis themes and
              may embed a later searchable fragment — it does not directly name a
              POI. Cross-check against other recovered tokens when available.
            </p>
          </div>
        </section>
      ) : null}
    </div>
  )
}
