import { useState, type FormEvent } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { CASE } from '../data/case'
import { STAGE_META } from '../data/investigation'
import { useAuth } from '../context/AuthContext'
import { useInvestigation } from '../context/InvestigationContext'
import { submitSupportRequest } from '../lib/investigationStore'
import { MfbLogo } from './MfbLogo'

const TOP_LINKS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/search', label: 'Search Terminal' },
  { to: '/suspects', label: 'Persons of Interest' },
  { to: '/registry', label: 'Civilian Registry' },
  { to: '/submit', label: 'Case Report' },
] as const

const SIDE_LINKS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/search', label: 'Search Terminal' },
  { to: '/portal', label: 'Secure Portal' },
  { to: '/suspects', label: 'Persons of Interest' },
  { to: '/registry', label: 'Civilian Registry' },
  { to: '/forensics', label: 'CCTV / Forensics' },
  { to: '/crisis', label: 'Crisis Feed' },
  { to: '/communications', label: 'Communications' },
  { to: '/submit', label: 'Case Report' },
] as const

export function Layout() {
  const { team, logout } = useAuth()
  const { effectiveStage, casePaused, global } = useInvestigation()
  const unitName = team?.name ?? CASE.unitName
  const unitId = team?.id?.toUpperCase() ?? CASE.unitId
  const stageMeta = STAGE_META[effectiveStage]
  const crisisFeedVisible = global.crisisHistory.length > 0
  const sideLinks = crisisFeedVisible
    ? SIDE_LINKS
    : SIDE_LINKS.filter((link) => link.to !== '/crisis')
  const [supportOpen, setSupportOpen] = useState(false)
  const [supportMessage, setSupportMessage] = useState('')
  const [supportBusy, setSupportBusy] = useState(false)
  const [supportFlash, setSupportFlash] = useState<string | null>(null)

  function onSupportSubmit(e: FormEvent) {
    e.preventDefault()
    const message = supportMessage.trim()
    if (!message || supportBusy) return
    setSupportBusy(true)
    setSupportFlash(null)
    void submitSupportRequest({
      teamSlug: team?.slug ?? 'guest',
      teamName: team?.name ?? unitName,
      message,
    })
      .then(() => {
        setSupportMessage('')
        setSupportOpen(false)
        setSupportFlash('REQUEST SENT · command notified')
      })
      .catch((err: unknown) => {
        setSupportFlash(
          err instanceof Error ? err.message : 'Could not send support request.',
        )
      })
      .finally(() => setSupportBusy(false))
  }

  return (
    <div className="mfb-shell">
      <header className="mfb-top">
        <div className="mfb-top__brand">
          <MfbLogo className="mfb-top__seal" decorative />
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
          <button
            type="button"
            className={`mfb-icon-btn${global.activeCrises.length ? ' has-alert' : ''}`}
            aria-label="Notifications"
          >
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
            {sideLinks.map((link) => (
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
            {supportOpen ? (
              <form className="mfb-support-form" onSubmit={onSupportSubmit}>
                <label className="mfb-support-form__label">
                  <span>Message to command</span>
                  <textarea
                    value={supportMessage}
                    onChange={(e) => setSupportMessage(e.target.value)}
                    rows={4}
                    maxLength={1000}
                    placeholder="Describe what you need help with…"
                    required
                    disabled={supportBusy}
                  />
                </label>
                <div className="mfb-support-form__actions">
                  <button
                    type="submit"
                    className="mfb-btn"
                    disabled={supportBusy || !supportMessage.trim()}
                  >
                    {supportBusy ? 'SENDING…' : 'SEND REQUEST'}
                  </button>
                  <button
                    type="button"
                    className="mfb-btn mfb-btn--ghost"
                    disabled={supportBusy}
                    onClick={() => {
                      setSupportOpen(false)
                      setSupportMessage('')
                    }}
                  >
                    CANCEL
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                className="mfb-btn"
                onClick={() => {
                  setSupportFlash(null)
                  setSupportOpen(true)
                }}
              >
                REQUEST SUPPORT
              </button>
            )}
            {supportFlash ? (
              <p className="mfb-support-form__flash">{supportFlash}</p>
            ) : null}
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
