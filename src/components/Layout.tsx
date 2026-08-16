import { NavLink, Outlet } from 'react-router-dom'
import { CASE } from '../data/case'
import { STAGE_META } from '../data/investigation'
import { useAuth } from '../context/AuthContext'
import { useInvestigation } from '../context/InvestigationContext'

const TOP_LINKS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/search', label: 'Search Terminal' },
  { to: '/evidence', label: 'Evidence' },
  { to: '/suspects', label: 'Persons of Interest' },
  { to: '/submit', label: 'Case Report' },
] as const

const SIDE_LINKS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/search', label: 'Search Terminal' },
  { to: '/portal', label: 'Secure Portal' },
  { to: '/evidence', label: 'Evidence' },
  { to: '/suspects', label: 'Persons of Interest' },
  { to: '/forensics', label: 'CCTV / Forensics' },
  { to: '/timeline', label: 'Case Timeline' },
  { to: '/crisis', label: 'Crisis Feed' },
  { to: '/communications', label: 'Communications' },
  { to: '/submit', label: 'Case Report' },
] as const

function Seal({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="24" fill="none" stroke="currentColor" strokeWidth="0.75" />
      <path
        d="M32 14l2 6h6l-5 4 2 6-5-3.5L27 30l2-6-5-4h6z"
        fill="currentColor"
      />
      <path
        d="M20 38c4-8 9-12 12-13 3 1 8 5 12 13"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <rect x="28" y="26" width="8" height="14" fill="currentColor" />
    </svg>
  )
}

export function Layout() {
  const { team, logout } = useAuth()
  const { effectiveStage, casePaused } = useInvestigation()
  const unitName = team?.name ?? CASE.unitName
  const unitId = team?.id?.toUpperCase() ?? CASE.unitId
  const stageMeta = STAGE_META[effectiveStage]

  return (
    <div className="mfb-shell">
      <header className="mfb-top">
        <div className="mfb-top__brand">
          <Seal className="mfb-top__seal" />
          <div>
            <strong>META FORENSICS BUREAU</strong>
            <span>DIGITAL EVIDENCE DIVISION</span>
          </div>
        </div>

        <nav className="mfb-top__nav" aria-label="Primary">
          {TOP_LINKS.map((link) => (
            <NavLink
              key={link.to + link.label}
              to={link.to}
              end={'end' in link ? link.end : false}
              className={({ isActive }) =>
                `mfb-top__link${isActive ? ' is-active' : ''}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="mfb-top__actions">
          <NavLink to="/welcome" className="mfb-unit-select">
            {unitName.toUpperCase()}
            <span aria-hidden="true">▾</span>
          </NavLink>
          <button type="button" className="mfb-icon-btn" aria-label="Notifications">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 9a6 6 0 1 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9Z" />
              <path d="M10 21h4" />
            </svg>
          </button>
          <button
            type="button"
            className="mfb-icon-btn"
            aria-label="Sign out"
            onClick={() => void logout()}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="8" r="3.5" />
              <path d="M5 19c1.5-3 4-4.5 7-4.5s5.5 1.5 7 4.5" />
            </svg>
          </button>
        </div>
      </header>

      <div className="mfb-shell__body">
        <aside className="mfb-side">
          <section className="mfb-side__unit">
            <h2>UNIT DETAILS</h2>
            <dl>
              <div>
                <dt>Unit Name</dt>
                <dd>{unitName}</dd>
              </div>
              <div>
                <dt>Unit ID</dt>
                <dd>{unitId}</dd>
              </div>
              <div>
                <dt>Clearance</dt>
                <dd>{CASE.clearance}</dd>
              </div>
              <div>
                <dt>Stage</dt>
                <dd>
                  {stageMeta.index}/13 · {stageMeta.label}
                  {casePaused ? ' · PAUSED' : ''}
                </dd>
              </div>
            </dl>
            <NavLink to="/welcome" className="mfb-btn mfb-btn--ghost">
              VIEW UNIT PROFILE
            </NavLink>
          </section>

          <nav className="mfb-side__nav" aria-label="Modules">
            {SIDE_LINKS.map((link) => (
              <NavLink
                key={link.to + link.label}
                to={link.to}
                end={'end' in link ? link.end : false}
                className={({ isActive }) =>
                  `mfb-side__link${isActive ? ' is-active' : ''}`
                }
              >
                <span className="mfb-side__dot" aria-hidden="true" />
                {link.label}
              </NavLink>
            ))}
          </nav>

          <section className="mfb-side__help">
            <p>NEED ASSISTANCE?</p>
            <button type="button" className="mfb-btn">
              REQUEST SUPPORT
            </button>
            <div className="mfb-side__secure">
              <span className="mfb-live" />
              MFB SECURE CHANNEL CONNECTED
            </div>
          </section>
        </aside>

        <main className="mfb-main">
          <Outlet />
        </main>
      </div>

      <footer className="mfb-foot">
        <span>© 2026 Meta Forensics Bureau. All rights reserved.</span>
        <span>All operations are classified. Unauthorized access is prohibited.</span>
        <span className="mfb-foot__secure">SECURE CHANNEL ENCRYPTED</span>
      </footer>
    </div>
  )
}
