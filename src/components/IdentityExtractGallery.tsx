import { useState } from 'react'
import { IDENTITY_RECORDS } from '../data/investigation'

type EvidenceMedia = Record<string, { url: string; fileName?: string }>

/**
 * Identity card gallery. Defaults collapsed after DEVICE_ID_EXTRACT unlock
 * so the page is not dominated by the five ID cards.
 */
export function IdentityExtractGallery({
  evidenceMedia,
  hint =
    'Cross-check extract subjects in the Civilian Registry, then enter the primary 12-digit key on the extract form below — do not search that number in the terminal. A secondary archive token becomes searchable only after the gate clears.',
  defaultCollapsed = true,
}: {
  evidenceMedia?: EvidenceMedia
  hint?: string
  /** Prefer collapsed after identity unlock. */
  defaultCollapsed?: boolean
}) {
  const [expanded, setExpanded] = useState(!defaultCollapsed)
  const count = IDENTITY_RECORDS.length

  return (
    <div className="identity-block">
      <button
        type="button"
        className="identity-disclosure"
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
      >
        <span className="identity-disclosure__label">
          IDENTITY EXTRACT · {count} records
        </span>
        <span className="identity-disclosure__chevron" aria-hidden>
          {expanded ? '▾' : '▸'}
        </span>
      </button>
      {expanded ? (
        <>
          <div className="block-label">MFB IDENTITY EXTRACTION</div>
          <ul className="identity-list">
            {IDENTITY_RECORDS.map((r) => {
              const uploaded = evidenceMedia?.[`ID-${r.id}`]
              const src = uploaded?.url ?? r.imageSrc
              return (
                <li key={r.id}>
                  <strong>
                    {r.label} — {r.displayName} · {r.docType}
                  </strong>
                  <span>
                    {r.id} · {r.note}
                  </span>
                  {src ? (
                    <img
                      src={src}
                      alt={`${r.displayName} · ${r.docType}`}
                      className="identity-card-img"
                    />
                  ) : null}
                </li>
              )
            })}
          </ul>
          <p className="hint">{hint}</p>
        </>
      ) : (
        <p className="hint identity-disclosure__collapsed-hint">
          ID-document packets recovered. Expand to review PAN / Aadhaar /
          registration extracts.
        </p>
      )}
    </div>
  )
}
