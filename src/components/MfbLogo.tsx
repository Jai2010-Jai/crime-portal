/** Official Meta Forensics Bureau seal — used in chrome, login, and favicon. */
export function MfbLogo({
  className,
  decorative = false,
}: {
  className?: string
  /** Hide from assistive tech when paired with adjacent brand text. */
  decorative?: boolean
}) {
  return (
    <img
      className={className}
      src="/mfb-logo.jpg"
      alt={decorative ? '' : 'Meta Forensics Bureau'}
      aria-hidden={decorative || undefined}
      width={200}
      height={200}
      decoding="async"
    />
  )
}
