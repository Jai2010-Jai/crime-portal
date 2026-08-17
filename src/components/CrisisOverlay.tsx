import { Link, useLocation } from 'react-router-dom'
import {
  CRISIS_DEFS,
  isVictimLaptopPortalUrl,
  isVictimLaptopUnlocked,
} from '../data/investigation'
import { useAuth } from '../context/AuthContext'
import { useInvestigation } from '../context/InvestigationContext'
import { isAdminAuthed } from '../lib/investigationStore'
import { VictimLaptopPortalControl } from './VictimLaptopPortalControl'

function CrisisActionLink({
  url,
  label,
  onNavigate,
  secondary = false,
}: {
  url: string
  label: string
  onNavigate: () => void
  secondary?: boolean
}) {
  const className = secondary ? 'btn btn--secondary' : 'btn'
  const internal =
    typeof url === 'string' && url.startsWith('/') && !url.startsWith('//')
  if (internal) {
    return (
      <Link className={className} to={url} onClick={onNavigate}>
        {label}
      </Link>
    )
  }
  return (
    <a className={className} href={url} target="_blank" rel="noreferrer">
      {label}
    </a>
  )
}

export function CrisisOverlay() {
  const { authenticated, ready } = useAuth()
  const location = useLocation()
  const { activeCrisis, dismissCrisis, team, global } = useInvestigation()

  const onAdmin = location.pathname.startsWith('/admin')
  const adminPreview = onAdmin && isAdminAuthed()
  const endgamePhase = global.endgamePhase ?? 'idle'
  // Only block crisis UI while endgame is actively playing — not after a
  // completed doomsday left the global doc stuck (that hid all broadcasts).
  const endgameBlocks =
    endgamePhase === 'containment' ||
    endgamePhase === 'finale' ||
    endgamePhase === 'last_transmission'
  // Overlay shows for logged-in teams, and for admin so you can verify the broadcast live
  if (
    !ready ||
    (!authenticated && !adminPreview) ||
    !activeCrisis ||
    endgameBlocks
  ) {
    return null
  }

  const def = CRISIS_DEFS.find((c) => c.id === activeCrisis.id)
  const rawActionUrl = activeCrisis.actionUrl ?? def?.actionUrl
  const actionLabel =
    activeCrisis.actionLabel ?? def?.actionLabel ?? 'OPEN EVIDENCE'
  const rawSecondaryUrl =
    activeCrisis.secondaryActionUrl ?? def?.secondaryActionUrl
  const secondaryLabel =
    activeCrisis.secondaryActionLabel ?? def?.secondaryActionLabel
  const laptopUnlocked = isVictimLaptopUnlocked(team)
  const isLaptopAction =
    activeCrisis.id === 'crisis_laptop' || isVictimLaptopPortalUrl(rawActionUrl)
  // Never emit a live victim-laptop href before ADITYA_JOURNAL decrypt
  // (covers stale broadcasts that still carry actionUrl).
  const actionUrl =
    rawActionUrl && !(isLaptopAction && !laptopUnlocked)
      ? rawActionUrl
      : undefined
  const secondaryActionUrl =
    rawSecondaryUrl && !(isLaptopAction && !laptopUnlocked)
      ? rawSecondaryUrl
      : undefined
  const showLaptopControl = isLaptopAction
  const hasPrimaryNav = Boolean(actionUrl && !isLaptopAction)
  const hasSecondaryNav = Boolean(
    secondaryActionUrl && secondaryLabel && !isLaptopAction,
  )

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
        <p className="crisis-overlay__body" style={{ opacity: 0.85 }}>
          Crisis update posted to Crisis Feed.
        </p>
        <div className="crisis-overlay__actions">
          {hasPrimaryNav && actionUrl ? (
            <CrisisActionLink
              url={actionUrl}
              label={actionLabel}
              onNavigate={() => void dismissCrisis()}
            />
          ) : null}
          {hasSecondaryNav && secondaryActionUrl && secondaryLabel ? (
            <CrisisActionLink
              url={secondaryActionUrl}
              label={secondaryLabel}
              onNavigate={() => void dismissCrisis()}
              secondary
            />
          ) : null}
          {showLaptopControl ? (
            <VictimLaptopPortalControl label={actionLabel} />
          ) : null}
          <button
            type="button"
            className={`btn${
              actionUrl || showLaptopControl || hasSecondaryNav
                ? ' btn--secondary'
                : ''
            } crisis-overlay__ack`}
            onClick={() => void dismissCrisis()}
          >
            ACKNOWLEDGE · CONTINUE INVESTIGATION
          </button>
        </div>
      </div>
    </div>
  )
}
