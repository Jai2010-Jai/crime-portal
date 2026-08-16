import { CRISIS_DEFS } from '../data/investigation'
import { useInvestigation } from '../context/InvestigationContext'

export function CrisisOverlay() {
  const { activeCrisis, dismissCrisis } = useInvestigation()
  if (!activeCrisis) return null

  const def = CRISIS_DEFS.find((c) => c.id === activeCrisis.id)
  const actionUrl = activeCrisis.actionUrl ?? def?.actionUrl
  const actionLabel =
    activeCrisis.actionLabel ?? def?.actionLabel ?? 'OPEN EVIDENCE'

  return (
    <div className="crisis-overlay" role="alertdialog" aria-modal="true">
      <div className="crisis-overlay__flash" aria-hidden="true" />
      <div className="crisis-overlay__panel">
        <div className="crisis-overlay__bang" aria-hidden="true">
          !
        </div>
        <p className="crisis-overlay__code">{activeCrisis.code}</p>
        <p className="crisis-overlay__headline">
          {activeCrisis.headline || 'MFB CRISIS UPDATE'}
        </p>
        <h2>{activeCrisis.title}</h2>
        <p className="crisis-overlay__body">{activeCrisis.body}</p>
        <div className="crisis-overlay__actions">
          {actionUrl ? (
            <a
              className="btn"
              href={actionUrl}
              target="_blank"
              rel="noreferrer"
            >
              {actionLabel}
            </a>
          ) : null}
          <button
            type="button"
            className={`btn${actionUrl ? ' btn--secondary' : ''} crisis-overlay__ack`}
            onClick={() => void dismissCrisis()}
          >
            ACKNOWLEDGE · CONTINUE INVESTIGATION
          </button>
        </div>
      </div>
    </div>
  )
}
