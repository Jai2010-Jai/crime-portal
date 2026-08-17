import {
  ADITYA_CALL_META,
  ADITYA_CALL_FULL_META,
  ADITYA_CALL_TRANSCRIPT,
  ADITYA_CALL_FULL_TRANSCRIPT,
  ADITYA_CALL_CRISIS_ID,
} from '../data/adityaCallTranscript'
import { useInvestigation } from '../context/InvestigationContext'
import { TaskPanel } from './TaskPanel'

/**
 * Forensic call-log panel for Crisis 4 (crisis_aditya_call).
 * Visible after the crisis has been broadcast.
 * After endgame finale, swaps to the recovered dual-track transcript.
 */
export function AdityaCallTranscript({
  compact = false,
}: {
  compact?: boolean
}) {
  const { hasCrisis, global } = useInvestigation()
  if (!hasCrisis(ADITYA_CALL_CRISIS_ID)) return null

  const recovered =
    global.endgamePhase === 'finale' ||
    global.endgamePhase === 'doomsday_complete'
  const meta = recovered ? ADITYA_CALL_FULL_META : ADITYA_CALL_META
  const lines = recovered ? ADITYA_CALL_FULL_TRANSCRIPT : ADITYA_CALL_TRANSCRIPT

  const body = (
    <div className="win__body" style={compact ? { padding: 0 } : undefined}>
      <table className="data data--compact">
        <tbody>
          <tr>
            <th>Evidence ID</th>
            <td className="mono">{meta.evidenceId}</td>
          </tr>
          <tr>
            <th>Classification</th>
            <td>{meta.classification}</td>
          </tr>
          <tr>
            <th>Parties</th>
            <td>{meta.parties}</td>
          </tr>
          <tr>
            <th>Recovery</th>
            <td className="mono">{meta.recoveryStatus}</td>
          </tr>
          <tr>
            <th>Recovered track</th>
            <td>{meta.recoveredSpeaker}</td>
          </tr>
        </tbody>
      </table>

      <div
        className="call-transcript__log"
        role="log"
        aria-label="Recovered call transcript"
      >
        {lines.map((line, i) => {
          if (line.kind === 'speaker') {
            return (
              <div key={i} className="call-transcript__turn">
                <span className="call-transcript__speaker mono">
                  {line.speaker}:
                </span>
                <span className="call-transcript__speech">{line.text}</span>
              </div>
            )
          }
          return (
            <p
              key={i}
              className={`call-transcript__meta call-transcript__meta--${line.kind} mono`}
            >
              {line.text}
            </p>
          )
        })}
      </div>
    </div>
  )

  if (compact) {
    return (
      <section className="win call-transcript call-transcript--compact">
        <div className="win__title">FORENSIC AUDIO · {meta.title}</div>
        {body}
      </section>
    )
  }

  return (
    <TaskPanel
      title={`FORENSIC AUDIO · ${meta.title}`}
      done={recovered}
      summary={
        recovered
          ? 'Full dual-track recovered — expand to re-read'
          : 'Partial extract live — expand to review call log'
      }
    >
      <section className="win call-transcript" style={{ marginTop: 0 }}>
        {body}
      </section>
    </TaskPanel>
  )
}
