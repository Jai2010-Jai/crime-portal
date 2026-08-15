import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { CASE, VICTIM } from '../data/case'
import { useAuth } from '../context/AuthContext'
import { useDemoAuth } from '../lib/firebase'
import { DEMO_PASSWORD } from '../data/teams'

function BureauSeal({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 200 200"
      role="img"
      aria-label="Meta Forensics Bureau seal"
    >
      <circle cx="100" cy="100" r="96" fill="#0a0a0a" />
      <circle
        cx="100"
        cy="100"
        r="88"
        fill="none"
        stroke="#c5a073"
        strokeWidth="1.25"
      />
      <circle
        cx="100"
        cy="100"
        r="78"
        fill="none"
        stroke="#a88455"
        strokeWidth="0.6"
        strokeDasharray="2 3"
      />
      <path
        d="M100 28 L104 42 L100 40 L96 42 Z"
        fill="#c5a073"
      />
      <path
        d="M52 118 C62 88, 78 72, 100 68 C122 72, 138 88, 148 118"
        fill="none"
        stroke="#c5a073"
        strokeWidth="1.5"
      />
      <path
        d="M58 118 Q48 132 54 148"
        fill="none"
        stroke="#c5a073"
        strokeWidth="1.2"
      />
      <path
        d="M142 118 Q152 132 146 148"
        fill="none"
        stroke="#c5a073"
        strokeWidth="1.2"
      />
      <rect x="86" y="74" width="28" height="52" fill="#c5a073" />
      <rect x="82" y="70" width="36" height="6" fill="#c5a073" />
      <rect x="90" y="80" width="5" height="18" fill="#0a0a0a" />
      <rect x="98" y="80" width="5" height="18" fill="#0a0a0a" />
      <rect x="106" y="80" width="5" height="18" fill="#0a0a0a" />
      <rect x="84" y="126" width="32" height="5" fill="#c5a073" />
      <text
        x="100"
        y="158"
        textAnchor="middle"
        fill="#c5a073"
        fontSize="7.5"
        letterSpacing="1.6"
        fontFamily="IBM Plex Mono, monospace"
      >
        META FORENSICS BUREAU
      </text>
      <text
        x="100"
        y="172"
        textAnchor="middle"
        fill="#a88455"
        fontSize="6"
        letterSpacing="1.2"
        fontFamily="IBM Plex Mono, monospace"
      >
        EST. 2024 · MFB
      </text>
    </svg>
  )
}

function Fingerprint({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 140" aria-hidden="true">
      <path
        d="M60 18 C32 18 18 42 18 68 C18 98 34 122 60 128 C86 122 102 98 102 68 C102 42 88 18 60 18 Z"
        fill="none"
        stroke="#c5a073"
        strokeWidth="1.1"
      />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <path
          key={i}
          d={`M${28 + i * 3} ${40 + i * 4} C${40 + i} ${28 + i * 2}, ${80 - i} ${28 + i * 2}, ${92 - i * 3} ${40 + i * 4} C${98 - i * 2} ${70}, ${90 - i} ${110 - i * 3}, 60 ${118 - i * 2} C${30 + i} ${110 - i * 3}, ${22 + i * 2} ${70}, ${28 + i * 3} ${40 + i * 4}`}
          fill="none"
          stroke="#c5a073"
          strokeWidth="0.9"
          opacity={0.55 + i * 0.05}
        />
      ))}
    </svg>
  )
}

export function Login() {
  const { authenticated, authorizing, login } = useAuth()
  const [teamName, setTeamName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  if (authenticated) {
    return <Navigate to="/welcome" replace />
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    const ok = await login(teamName, password)
    if (!ok) {
      setError(
        'ACCESS DENIED — Team designation or access key not recognized by MFB directory.',
      )
    }
  }

  return (
    <div className="mfb-login">
      <div className="mfb-login__desk" aria-hidden="true" />

      <header className="mfb-login__top">
        <div className="mfb-login__brand">
          <BureauSeal className="mfb-login__brand-seal" />
          <div>
            <strong>META FORENSICS BUREAU</strong>
            <span>Digital Evidence Division</span>
          </div>
        </div>
        <nav className="mfb-login__nav" aria-label="Bureau sections">
          <span>[ HOME ]</span>
          <span>[ CASE FILES ]</span>
          <span>[ INTEL ]</span>
          <span>[ ABOUT ]</span>
        </nav>
        <div className="mfb-login__clearance">
          CLEARANCE REQUIRED{' '}
          <span className="mfb-login__pulse">● UNAUTHORIZED</span>
        </div>
      </header>

      <aside className="mfb-login__prop mfb-login__prop--folders" aria-hidden="true">
        <div className="mfb-folder mfb-folder--back" />
        <div className="mfb-folder mfb-folder--front">
          <span className="mfb-stamp">CLASSIFIED</span>
          <span className="mfb-folder__label">CASE {CASE.id}</span>
        </div>
      </aside>

      <aside className="mfb-login__prop mfb-login__prop--polaroid" aria-hidden="true">
        <div className="mfb-polaroid">
          <div className="mfb-polaroid__photo">
            <div className="mfb-polaroid__scene" />
            <span>NO IDENTITY</span>
          </div>
          <p>EXHIBIT A // CRIME SCENE</p>
        </div>
      </aside>

      <aside className="mfb-login__prop mfb-login__prop--log" aria-hidden="true">
        <div className="mfb-paper">
          <h3>EVIDENCE LOG</h3>
          <p>FILE NO. ::: {CASE.id}</p>
          <ul>
            <li>EV-001 · Corridor Cam 04</li>
            <li>EV-014 · Partial print · Annex</li>
            <li>EV-022 · Wiped workstation</li>
          </ul>
        </div>
      </aside>

      <aside className="mfb-login__prop mfb-login__prop--print" aria-hidden="true">
        <div className="mfb-paper mfb-paper--print">
          <Fingerprint className="mfb-fingerprint" />
          <p>LATENT · UNIDENTIFIED</p>
        </div>
      </aside>

      <main className="mfb-login__stage">
        <p className="mfb-login__tag">// TRUTH. TRACE. RECONSTRUCT.</p>
        <p className="mfb-login__file">FILE NO. ::: {CASE.id}</p>

        <div className="mfb-login__hero">
          <div className="mfb-login__meta mfb-login__meta--left">
            <div className="mfb-barcode" aria-hidden="true" />
            <span>SECURE NETWORK NODE: MFB-HQ</span>
          </div>

          <BureauSeal className="mfb-login__seal" />

          <dl className="mfb-login__meta mfb-login__meta--right">
            <div>
              <dt>AGENCY</dt>
              <dd>MFB</dd>
            </div>
            <div>
              <dt>DIVISION</dt>
              <dd>DIGITAL FORENSICS</dd>
            </div>
            <div>
              <dt>JURISDICTION</dt>
              <dd>INTERNAL</dd>
            </div>
            <div>
              <dt>LEVEL</dt>
              <dd>BETA+</dd>
            </div>
          </dl>
        </div>

        <h1>WELCOME TO THE META FORENSICS BUREAU</h1>
        <p className="mfb-login__division">DIGITAL EVIDENCE DIVISION</p>
        <p className="mfb-login__lede">
          Active case <span className="mono">{CASE.codename}</span> — homicide of{' '}
          {VICTIM.name} at Riverside Hotel, linked to Mathsis Labs / Project Aegis.
          Digital evidence division access only. Unauthorized disclosure is a federal
          offense.
        </p>

        <form className="mfb-login__form" onSubmit={onSubmit}>
          <div className="mfb-login__form-head">
            <span>SECURE PORTAL ACCESS</span>
            <span>AUTH GATEWAY · v1.4.2</span>
          </div>

          {authorizing ? (
            <p className="mfb-login__wait">
              Validating team credentials against MFB personnel directory…
            </p>
          ) : (
            <>
              <label>
                <span>TEAM NAME</span>
                <input
                  name="team"
                  autoComplete="username"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="TEAM-01"
                  required
                />
              </label>
              <label>
                <span>PASSWORD</span>
                <input
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </label>
              {error ? <p className="mfb-login__err">{error}</p> : null}
              <button type="submit" className="mfb-login__submit">
                [ ACCESS SECURE PORTAL → ]
              </button>
              {useDemoAuth ? (
                <p className="mfb-login__hint">
                  Demo mode: TEAM-01 … TEAM-19 / {DEMO_PASSWORD}
                </p>
              ) : (
                <p className="mfb-login__hint">
                  Enter your assigned team designation and access key.
                </p>
              )}
            </>
          )}
        </form>
      </main>

      <footer className="mfb-login__status">
        <div className="mfb-login__status-active">ACTIVE</div>
        <div>
          <span>ONGOING CASES</span>
          <strong>01</strong>
        </div>
        <div className="mfb-login__evidence">
          <span>EVIDENCE RECOVERED</span>
          <strong>14%</strong>
          <div className="mfb-login__bar">
            <i style={{ width: '14%' }} />
          </div>
        </div>
        <div>
          <span>AUTHORIZED UNITS</span>
                  <strong>19</strong>
        </div>
        <div>
          <span>LAST BRIEF</span>
          <strong>08 AUG 2026 | 07:42 IST</strong>
        </div>
      </footer>

      <div className="mfb-login__foot">
        <span>© 2026 META FORENSICS BUREAU</span>
        <span className="mfb-login__crypt">[ WHAT DISAPPEARS STILL EXISTS ]</span>
        <span>VERSION 1.4.2 // INTERNAL USE ONLY</span>
      </div>
    </div>
  )
}
