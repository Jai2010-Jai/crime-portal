import { useInvestigation } from '../context/InvestigationContext'

export function CrisisOverlay() {
  const { activeCrisis, dismissCrisis } = useInvestigation()
  if (!activeCrisis) return null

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
        <button
          type="button"
          className="btn crisis-overlay__ack"
          onClick={() => void dismissCrisis()}
        >
          ACKNOWLEDGE · CONTINUE INVESTIGATION
        </button>
      </div>
    </div>
  )
}
