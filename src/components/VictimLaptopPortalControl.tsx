import type { CSSProperties } from 'react'
import {
  isVictimLaptopUnlocked,
  VICTIM_LAPTOP_PORTAL_URL,
} from '../data/investigation'
import { useInvestigation } from '../context/InvestigationContext'

type Props = {
  /** Button label when the journal gate is cleared. */
  label?: string
  /** Locked teaser when ADITYA_JOURNAL is not yet decrypted. */
  lockedLabel?: string
  className?: string
  /**
   * When false, render nothing until the journal unlocks (no locked teaser).
   * Default true — show a clearly disabled LOCKED control with no href.
   */
  showWhenLocked?: boolean
  style?: CSSProperties
}

/**
 * Victim laptop portal control.
 * Live `<a href>` only after ADITYA_JOURNAL.enc decrypt success
 * (`decryptedFiles` includes `ADITYA_JOURNAL`). Otherwise a non-link LOCKED
 * teaser — no inspect-friendly always-rendered href to the real URL.
 */
export function VictimLaptopPortalControl({
  label = 'OPEN VICTIM LAPTOP',
  lockedLabel = 'LOCKED · JOURNAL EXTRACT REQUIRED',
  className = 'btn',
  showWhenLocked = true,
  style,
}: Props) {
  const { team } = useInvestigation()
  const unlocked = isVictimLaptopUnlocked(team)

  if (unlocked) {
    return (
      <a
        className={className}
        href={VICTIM_LAPTOP_PORTAL_URL}
        target="_blank"
        rel="noreferrer"
        style={style}
      >
        {label}
      </a>
    )
  }

  if (!showWhenLocked) return null

  return (
    <span
      className={`${className} btn--locked`}
      role="link"
      aria-disabled="true"
      title="Device session sealed until ADITYA_JOURNAL.enc decrypt succeeds"
      style={style}
    >
      {lockedLabel}
    </span>
  )
}
