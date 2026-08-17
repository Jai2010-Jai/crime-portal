import {
  INVESTIGATOR_NOTE,
  SUSPECT_STATEMENTS,
  SUSPECT_STATEMENTS_ASSET,
  SUSPECT_STATEMENTS_FILE_ID,
  SUSPECT_STATEMENTS_TITLE,
} from '../data/suspectStatements'
import { MORSE_CALLER_FILE_ID } from '../data/investigation'
import { useInvestigation } from '../context/InvestigationContext'
import { TaskPanel } from './TaskPanel'

/**
 * Full MFB suspect-statements dossier.
 * Visible only after MORSE_CALLER / SUSPECT_STATEMENTS unlock.
 */
export function SuspectStatementsViewer() {
  const { team } = useInvestigation()
  const unlocked =
    team.decryptedFiles.includes(MORSE_CALLER_FILE_ID) ||
    team.decryptedFiles.includes(SUSPECT_STATEMENTS_FILE_ID)

  if (!unlocked) return null

  return (
    <TaskPanel
      className="statements-dossier-wrap"
      title={SUSPECT_STATEMENTS_TITLE}
      done
      summary="7 POI statements released — expand to review dossier"
    >
    <section className="win statements-dossier" style={{ marginTop: 0 }}>
      <div className="win__body">
        <p className="tag tag--ok" style={{ marginBottom: 12 }}>
          DOSSIER RELEASED · available on Forensics / Search Terminal /
          Communications
        </p>
        <p className="hint" style={{ marginBottom: 14 }}>
          Classified interview packet · 7 POIs · Investigator synthesis attached.{' '}
          <a
            className="mono"
            href={SUSPECT_STATEMENTS_ASSET}
            target="_blank"
            rel="noreferrer"
          >
            Download source · MFB_SUSPECT_STATEMENTS.md
          </a>
        </p>

        <div className="statements-dossier__list">
          {SUSPECT_STATEMENTS.map((entry) => (
            <article
              key={entry.number}
              className="statements-dossier__entry"
              id={`suspect-statement-${entry.number}`}
            >
              <header className="statements-dossier__header">
                <h3 className="statements-dossier__name">
                  SUSPECT #{entry.number} — {entry.name}
                </h3>
                <p className="statements-dossier__meta">
                  <span>
                    <strong>Occupation:</strong> {entry.occupation}
                  </span>
                  {entry.relationship ? (
                    <span>
                      <strong>Relationship to Victim:</strong>{' '}
                      {entry.relationship}
                    </span>
                  ) : null}
                </p>
              </header>
              <div className="statements-dossier__qa">
                {entry.questions.map((item) => (
                  <div key={item.q} className="statements-dossier__pair">
                    <p className="statements-dossier__q">
                      <span className="mono">Q:</span> {item.q}
                    </p>
                    <p className="statements-dossier__a">
                      <span className="mono">A:</span> {item.a}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>

        <aside className="statements-dossier__note">
          <div className="block-label">INVESTIGATOR&apos;S NOTE</div>
          {INVESTIGATOR_NOTE.paragraphs.map((p) => (
            <p key={p} className="statements-dossier__note-p">
              {p}
            </p>
          ))}
          <ul className="notes statements-dossier__bullets">
            {INVESTIGATOR_NOTE.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          {INVESTIGATOR_NOTE.questions.map((q) => (
            <div key={q.text} className="statements-dossier__closing">
              <p className="hint">{q.preface}</p>
              <p className="statements-dossier__closing-q">{q.text}</p>
            </div>
          ))}
        </aside>
      </div>
    </section>
    </TaskPanel>
  )
}
