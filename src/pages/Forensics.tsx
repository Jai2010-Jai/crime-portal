import { CASE, FORENSICS } from '../data/case'
import { CCTV_SLOTS, hasReachedStage } from '../data/investigation'
import { useInvestigation } from '../context/InvestigationContext'

export function Forensics() {
  const {
    isCctvUnlocked,
    effectiveStage,
    hasCrisis,
    advanceTo,
    team,
    global,
  } = useInvestigation()
  const cctvReady =
    hasReachedStage(effectiveStage, 'cctv') ||
    team.decryptedFiles.includes('MFB_FINAL_ARCHIVE') ||
    hasCrisis('crisis_call') ||
    Object.keys(global.cctvMedia ?? {}).length > 0

  const media = global.cctvMedia ?? {}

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
        <div className="win__title">CCTV evidence archive</div>
        <div className="win__body">
          {!cctvReady ? (
            <pre className="search-result__sub">
              ACCESS DENIED
              CCTV archive not yet released for this investigation stage.
            </pre>
          ) : (
            <div className="cctv-gallery">
              {CCTV_SLOTS.map((slot) => {
                const open = isCctvUnlocked(slot.id)
                const asset = media[slot.id]
                return (
                  <article
                    key={slot.id}
                    className={`cctv-card${open ? '' : ' is-locked'}`}
                  >
                    <header>
                      <p className="mono">{slot.id}</p>
                      <h3>{slot.title}</h3>
                      <p className="hint">
                        {slot.subject}
                        {slot.timestamp ? ` · ${slot.timestamp}` : ''}
                      </p>
                    </header>
                    {!open ? (
                      <p className="tag">LOCKED</p>
                    ) : asset ? (
                      <>
                        <video
                          src={asset.url}
                          controls
                          preload="metadata"
                          playsInline
                        />
                        <p className="mono hint">{asset.fileName}</p>
                      </>
                    ) : (
                      <p className="hint">
                        Slot unlocked — media pending ingest from command
                        console.
                      </p>
                    )}
                  </article>
                )
              })}
            </div>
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
            {global.evidenceMedia?.['AUD-SUS-01'] ? (
              <audio
                controls
                style={{ width: '100%', marginTop: 12 }}
                src={global.evidenceMedia['AUD-SUS-01'].url}
                preload="metadata"
              >
                <track kind="captions" />
              </audio>
            ) : (
              <p className="hint" style={{ marginTop: 12 }}>
                Audio file pending ingest from command console.
              </p>
            )}
            <p className="hint">
              Call references Project Aegis themes and may embed a later
              searchable fragment — it does not directly name a POI.
            </p>
          </div>
        </section>
      ) : null}

      {hasCrisis('crisis_laptop') &&
      (global.evidenceMedia?.['WA-EXPORT'] ||
        global.evidenceMedia?.['CDR-EXPORT']) ? (
        <section className="win" style={{ marginTop: 16 }}>
          <div className="win__title">DEVICE EXTRACT ATTACHMENTS</div>
          <div className="win__body">
            {global.evidenceMedia?.['WA-EXPORT'] ? (
              <div style={{ marginBottom: 12 }}>
                <div className="block-label">WhatsApp / chat export</div>
                <a
                  className="btn btn--secondary"
                  href={global.evidenceMedia['WA-EXPORT'].url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open WA export
                </a>
              </div>
            ) : null}
            {global.evidenceMedia?.['CDR-EXPORT'] ? (
              <div>
                <div className="block-label">Call log / CDR export</div>
                <a
                  className="btn btn--secondary"
                  href={global.evidenceMedia['CDR-EXPORT'].url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open CDR export
                </a>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
    </div>
  )
}
