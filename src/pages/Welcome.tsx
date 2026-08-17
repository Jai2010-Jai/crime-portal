import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { CASE } from '../data/case'
import { MfbLogo } from '../components/MfbLogo'

function AgentCard({
  agentName,
  realName,
  photo,
}: {
  agentName: string
  realName: string
  photo: string
}) {
  return (
    <article className="welcome-agent">
      <div className="welcome-agent__photo">
        {photo ? (
          <img
            key={photo.startsWith('data:') ? `data-${photo.length}` : photo.slice(0, 120)}
            src={photo}
            alt=""
            referrerPolicy="no-referrer"
            onError={(e) => {
              // Keep the slot visible; hide only broken remote URLs
              if (!photo.startsWith('data:')) {
                e.currentTarget.style.display = 'none'
              }
            }}
          />
        ) : null}
      </div>
      <h2>{agentName}</h2>
      <p>{realName}</p>
    </article>
  )
}

export function Welcome() {
  const { authenticated, ready, team } = useAuth()

  if (!ready) {
    return (
      <div className="welcome welcome--loading">
        <p>Loading unit roster…</p>
      </div>
    )
  }

  if (!authenticated) {
    return <Navigate to="/login" replace />
  }

  const teamName = team?.name ?? 'UNKNOWN'
  const members = team?.members ?? []

  return (
    <div className="welcome">
      <div className="welcome__desk" aria-hidden="true" />

      <header className="welcome__top">
        <div className="welcome__brand">
          <MfbLogo className="welcome__seal" decorative />
          <div>
            <p className="welcome__bureau">META FORENSICS BUREAU</p>
            <p className="welcome__case">CASE {CASE.id} · {CASE.codename}</p>
          </div>
        </div>
        <span className="welcome__clearance">CLEARANCE GRANTED</span>
      </header>

      <main className="welcome__stage">
        <p className="welcome__tag">// UNIT BRIEFING</p>
        <h1>
          Welcome, <span className="welcome__team">{teamName}</span>
        </h1>
        <p className="welcome__lede">
          Your four-agent cell is cleared for Digital Doomsday. Memorize your
          callsigns — field reports use agent names only.
        </p>

        <div className="welcome__roster">
          {members.map((m) => (
            <AgentCard
              key={`${m.agentName}-${m.realName}`}
              agentName={m.agentName}
              realName={m.realName}
              photo={m.photo}
            />
          ))}
        </div>

        <div className="welcome__actions">
          <Link to="/" className="welcome__enter">
            [ ENTER CASE FILES → ]
          </Link>
        </div>
      </main>
    </div>
  )
}
