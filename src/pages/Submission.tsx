import { useState, type FormEvent } from 'react'
import { CASE, SUSPECTS } from '../data/case'
import { useAuth } from '../context/AuthContext'
import { useInvestigation } from '../context/InvestigationContext'
import { evaluateFinalReport } from '../lib/investigationEngine'
import { bumpTeamActivity } from '../lib/investigationStore'

export function Submission() {
  const { team: authTeam } = useAuth()
  const { team, advanceTo } = useInvestigation()
  const [result, setResult] = useState<{
    verified: boolean
    score: number
    notes: string[]
    refId: string
  } | null>(team.submission
    ? {
        verified: team.submission.verified,
        score: team.submission.verified ? 100 : 50,
        notes: [],
        refId: `SUB-${CASE.id.split('-').pop()}`,
      }
    : null)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const killerId = String(fd.get('killer') ?? '')
    const when = String(fd.get('when') ?? '')
    const where = String(fd.get('where') ?? '')
    const motive = String(fd.get('motive') ?? '')
    const evidence = String(fd.get('evidence') ?? '')

    const evalResult = evaluateFinalReport({ killerId, when, where, motive })
    const refId = `SUB-${CASE.id.split('-').pop()}-${Math.floor(1000 + Math.random() * 9000)}`

    if (authTeam?.slug) {
      await bumpTeamActivity(authTeam.slug, {
        submission: {
          killerId,
          when,
          where,
          motive,
          evidence,
          verified: evalResult.verified,
          at: new Date().toISOString(),
        },
      })
    }
    await advanceTo('final')
    setResult({ ...evalResult, refId })
  }

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1 className="page__title">Final Case Reconstruction</h1>
          <p className="page__path">
            CaseWorks &gt; {CASE.id} &gt; Report Filing
          </p>
        </div>
        <div className="page__head-meta">Form MFB-IR-12 · DIGITAL DOOMSDAY</div>
      </div>

      {result ? (
        <section className="win">
          <div className="win__title">Filing acknowledgement</div>
          <div className="win__body">
            <h2 className="search-result__title">
              {result.verified
                ? 'CASE RECONSTRUCTION: VERIFIED'
                : 'CASE RECONSTRUCTION: INCOMPLETE'}
            </h2>
            <table className="data data--compact">
              <tbody>
                <tr>
                  <th>Score</th>
                  <td>{result.score}%</td>
                </tr>
                <tr>
                  <th>Receipt</th>
                  <td className="mono">{result.refId}</td>
                </tr>
                <tr>
                  <th>Case</th>
                  <td className="mono">{CASE.id}</td>
                </tr>
              </tbody>
            </table>
            {result.notes.length > 0 ? (
              <ol className="notes">
                {result.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ol>
            ) : null}
            <div className="login-form__actions" style={{ marginTop: 12 }}>
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => setResult(null)}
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
            <form className="entry-form" onSubmit={(e) => void onSubmit(e)}>
              <label>
                <span>WHO — Who was responsible?</span>
                <select name="killer" required defaultValue="">
                  <option value="" disabled>
                    — select POI —
                  </option>
                  {SUSPECTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.id} — {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>WHEN — Reconstructed timeline / fatal mark</span>
                <input name="when" required placeholder="Enter reconstructed time" />
              </label>
              <label>
                <span>WHERE — Critical locus</span>
                <input name="where" required placeholder="Enter location" />
              </label>
              <label>
                <span>WHY — Motive</span>
                <textarea name="motive" required rows={3} />
              </label>
              <label>
                <span>EVIDENCE — 3 strongest pieces</span>
                <textarea name="evidence" required rows={3} />
              </label>
              <div className="login-form__actions">
                <button type="submit" className="btn">
                  Transmit reconstruction
                </button>
                <button type="reset" className="btn btn--secondary">
                  Reset form
                </button>
              </div>
              <p className="hint">
                System verifies reconstruction completeness against the forensic
                chain. It will not print a spoiler verdict beyond verified /
                incomplete.
              </p>
            </form>
          </div>
        </section>
      )}
    </div>
  )
}
