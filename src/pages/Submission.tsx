import { useState, type FormEvent } from 'react'
import { CASE, SUSPECTS } from '../data/case'

export function Submission() {
  const [submitted, setSubmitted] = useState(false)
  const [refId, setRefId] = useState('')

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const id = `SUB-${CASE.id.split('-').pop()}-${Math.floor(1000 + Math.random() * 9000)}`
    setRefId(id)
    setSubmitted(true)
  }

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1 className="page__title">Submit Findings</h1>
          <p className="page__path">
            CaseWorks &gt; {CASE.id} &gt; Report Filing
          </p>
        </div>
        <div className="page__head-meta">Form MFB-IR-12 · DIGITAL DOOMSDAY report</div>
      </div>

      {submitted ? (
        <section className="win">
          <div className="win__title">Filing acknowledgement</div>
          <div className="win__body">
            <table className="data data--compact">
              <tbody>
                <tr>
                  <th>Status</th>
                  <td>ACCEPTED — pending senior review</td>
                </tr>
                <tr>
                  <th>Receipt</th>
                  <td className="mono">{refId}</td>
                </tr>
                <tr>
                  <th>Case</th>
                  <td className="mono">{CASE.id}</td>
                </tr>
                <tr>
                  <th>Timestamp</th>
                  <td className="mono">{new Date().toISOString()}</td>
                </tr>
              </tbody>
            </table>
            <div className="login-form__actions" style={{ marginTop: 12 }}>
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => setSubmitted(false)}
              >
                Amend report
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section className="win">
          <div className="win__title">Investigation report entry</div>
          <div className="win__body">
            <form className="entry-form" onSubmit={onSubmit}>
              <label>
                <span>Identified killer (POI)</span>
                <select name="killer" required defaultValue="">
                  <option value="" disabled>
                    — select —
                  </option>
                  {SUSPECTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.id} — {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Motive</span>
                <textarea name="motive" required rows={3} />
              </label>
              <label>
                <span>Weapon</span>
                <input name="weapon" required />
              </label>
              <label>
                <span>Timeline of the act</span>
                <textarea name="timeline" required rows={3} />
              </label>
              <label>
                <span>Supporting evidence (IDs)</span>
                <textarea name="evidence" required rows={3} />
              </label>
              <div className="login-form__actions">
                <button type="submit" className="btn">
                  Transmit report
                </button>
                <button type="reset" className="btn btn--secondary">
                  Reset form
                </button>
              </div>
              <p className="hint">
                Transmission is logged to CASEWORKS_PROD. False filings are
                reviewed by event staff.
              </p>
            </form>
          </div>
        </section>
      )}
    </div>
  )
}
