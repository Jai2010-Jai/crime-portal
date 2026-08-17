import { useEffect, useMemo, useRef, useState } from 'react'
import {
  TEAM_ROSTER,
  type TeamMember,
  type TeamProfile,
} from '../data/teams'
import { mediaFromUrl, uploadTeamPhoto } from '../lib/cctvMedia'
import {
  clearTeamRosterOverride,
  getResolvedRoster,
  subscribeRosterOverrides,
  upsertTeamRosterProfile,
} from '../lib/rosterStore'

function blankMember(): TeamMember {
  return { realName: '', agentName: 'Agent Unknown', photo: '' }
}

function cloneProfile(p: TeamProfile): TeamProfile {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    members: p.members.map((m) => ({ ...m })),
  }
}

/** Drop ephemeral blob: preview URLs before persisting. */
function sanitizeDraftForSave(profile: TeamProfile): TeamProfile {
  return {
    ...profile,
    members: profile.members.map((m) => ({
      ...m,
      photo: m.photo.startsWith('blob:') ? '' : m.photo,
    })),
  }
}

function RosterPhotoPicker({
  disabled,
  onPick,
}: {
  disabled?: boolean
  onPick: (file: File) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div className="admin-roster__picker">
      <button
        type="button"
        className="btn btn--secondary admin-roster__file"
        disabled={disabled}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          // Reset so picking the same file twice still fires change
          if (inputRef.current) inputRef.current.value = ''
          inputRef.current?.click()
        }}
      >
        Upload picture
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*,.jpg,.jpeg,.png,.webp,.gif"
        className="admin-roster__file-input"
        tabIndex={-1}
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) onPick(file)
        }}
      />
    </div>
  )
}

export function AdminRosterPanel() {
  const [overrides, setOverrides] = useState<Record<string, TeamProfile>>({})
  const roster = useMemo(() => getResolvedRoster(overrides), [overrides])

  const [openTeams, setOpenTeams] = useState<Record<string, boolean>>({})
  const [openMembers, setOpenMembers] = useState<Record<string, boolean>>({})
  const [drafts, setDrafts] = useState<Record<string, TeamProfile>>({})
  const [busy, setBusy] = useState<string | null>(null)
  const [flash, setFlash] = useState<string | null>(null)
  const [uploadPct, setUploadPct] = useState(0)

  useEffect(() => subscribeRosterOverrides(setOverrides), [])

  function draftFor(profile: TeamProfile): TeamProfile {
    return drafts[profile.slug] ?? cloneProfile(profile)
  }

  function setDraft(slug: string, next: TeamProfile) {
    setDrafts((prev) => ({ ...prev, [slug]: next }))
  }

  function toggleTeam(slug: string) {
    setOpenTeams((prev) => ({ ...prev, [slug]: !prev[slug] }))
  }

  function toggleMember(key: string) {
    setOpenMembers((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  function teamBusy(slug: string) {
    return busy === slug || Boolean(busy?.startsWith(`${slug}:`))
  }

  async function saveTeam(profile: TeamProfile) {
    if (teamBusy(profile.slug) && busy !== profile.slug) {
      setFlash('Wait for the photo upload to finish, then Save again.')
      return
    }
    const draft = sanitizeDraftForSave(draftFor(profile))
    setBusy(profile.slug)
    setFlash(`Saving ${draft.name}…`)
    try {
      const saved = await upsertTeamRosterProfile(draft)
      setDrafts((prev) => {
        const next = { ...prev }
        delete next[profile.slug]
        return next
      })
      setOverrides((prev) => ({ ...prev, [saved.slug]: saved }))
      setFlash(`Saved ${saved.name} — live for all units`)
    } catch (e) {
      setFlash(e instanceof Error ? e.message : 'Save failed')
    } finally {
      setBusy(null)
    }
  }

  async function resetTeam(slug: string, name: string) {
    setBusy(slug)
    setFlash(null)
    try {
      await clearTeamRosterOverride(slug)
      setDrafts((prev) => {
        const next = { ...prev }
        delete next[slug]
        return next
      })
      setOverrides((prev) => {
        const next = { ...prev }
        delete next[slug]
        return next
      })
      setFlash(`Reverted ${name} to bundled seed roster`)
    } catch (e) {
      setFlash(e instanceof Error ? e.message : 'Reset failed')
    } finally {
      setBusy(null)
    }
  }

  async function onUploadPhoto(
    profile: TeamProfile,
    memberIndex: number,
    file: File | null,
  ) {
    if (!file) return
    const key = `${profile.slug}:${memberIndex}`
    setBusy(key)
    setUploadPct(0)
    setFlash(null)

    const previewUrl = URL.createObjectURL(file)
    const optimistic = cloneProfile(draftFor(profile))
    while (optimistic.members.length <= memberIndex) {
      optimistic.members.push(blankMember())
    }
    optimistic.members[memberIndex] = {
      ...optimistic.members[memberIndex]!,
      photo: previewUrl,
    }
    setDraft(profile.slug, optimistic)
    setOpenMembers((prev) => ({ ...prev, [key]: true }))
    setOpenTeams((prev) => ({ ...prev, [profile.slug]: true }))

    try {
      const media = await uploadTeamPhoto(
        profile.slug,
        memberIndex,
        file,
        setUploadPct,
      )
      URL.revokeObjectURL(previewUrl)
      const next = cloneProfile(optimistic)
      next.members[memberIndex] = {
        ...next.members[memberIndex]!,
        photo: media.url,
      }
      setDraft(profile.slug, next)
      const saved = await upsertTeamRosterProfile(next)
      setOverrides((prev) => ({ ...prev, [saved.slug]: saved }))
      setDrafts((prev) => {
        const copy = { ...prev }
        delete copy[profile.slug]
        return copy
      })
      setFlash(
        `Photo live for ${saved.members[memberIndex]?.realName || key} — synced to every browser`,
      )
    } catch (e) {
      URL.revokeObjectURL(previewUrl)
      // Roll back optimistic blob preview so Save doesn't persist a dead URL
      setDrafts((prev) => {
        const cur = prev[profile.slug]
        if (!cur) return prev
        const rolled = cloneProfile(cur)
        if (rolled.members[memberIndex]?.photo === previewUrl) {
          rolled.members[memberIndex] = {
            ...rolled.members[memberIndex]!,
            photo: '',
          }
        }
        return { ...prev, [profile.slug]: rolled }
      })
      setFlash(
        e instanceof Error
          ? e.message
          : 'Upload failed — try a smaller JPG or paste a hosted image URL.',
      )
    } finally {
      setBusy(null)
      setUploadPct(0)
    }
  }

  async function onPastePhotoUrl(
    profile: TeamProfile,
    memberIndex: number,
    url: string,
  ) {
    const trimmed = url.trim()
    if (!trimmed) return
    const draft = cloneProfile(draftFor(profile))
    while (draft.members.length <= memberIndex) {
      draft.members.push(blankMember())
    }
    const media = mediaFromUrl(trimmed)
    draft.members[memberIndex] = {
      ...draft.members[memberIndex]!,
      photo: media.url,
    }
    setDraft(profile.slug, draft)
    setBusy(`${profile.slug}:${memberIndex}`)
    setFlash(null)
    try {
      const saved = await upsertTeamRosterProfile(draft)
      setOverrides((prev) => ({ ...prev, [saved.slug]: saved }))
      setDrafts((prev) => {
        const next = { ...prev }
        delete next[profile.slug]
        return next
      })
      setFlash(`Photo URL linked for member ${memberIndex + 1}`)
    } catch (e) {
      setFlash(e instanceof Error ? e.message : 'Failed to save photo URL')
    } finally {
      setBusy(null)
    }
  }

  const seededCount = TEAM_ROSTER.length

  return (
    <section className="admin-card">
      <header className="admin-card__head">
        <h2>Team roster</h2>
        <p>
          Expand a unit → expand an agent → edit names or upload a new portrait.
          Saves broadcast live to every logged-in client (Welcome briefing).
          {seededCount ? ` · ${seededCount} seeded units` : ''}
        </p>
      </header>
      <div className="admin-card__body">
        {flash ? <p className="admin-flash">{flash}</p> : null}
        {busy ? (
          <p className="admin-muted">
            Working on {busy}
            {uploadPct > 0 ? ` · ${uploadPct}%` : ''}…
          </p>
        ) : null}

        <ul className="admin-roster">
          {roster.map((profile) => {
            const draft = draftFor(profile)
            const teamOpen = Boolean(openTeams[profile.slug])
            const dirty = Boolean(drafts[profile.slug])
            const hasOverride = Boolean(overrides[profile.slug])
            return (
              <li key={profile.slug} className="admin-roster__team">
                <button
                  type="button"
                  className="admin-roster__team-toggle"
                  aria-expanded={teamOpen}
                  onClick={() => toggleTeam(profile.slug)}
                >
                  <span className="admin-roster__chevron" aria-hidden>
                    {teamOpen ? '▾' : '▸'}
                  </span>
                  <strong>{draft.name}</strong>
                  <span className="admin-muted mono">{profile.slug}</span>
                  <span className="admin-roster__count">
                    {draft.members.length} agents
                  </span>
                  {hasOverride ? (
                    <span className="tag tag--ok">LIVE EDIT</span>
                  ) : null}
                  {dirty ? <span className="tag tag--mid">UNSAVED</span> : null}
                </button>

                {teamOpen ? (
                  <div className="admin-roster__team-body">
                    <label className="admin-field">
                      <span>Team designation</span>
                      <input
                        value={draft.name}
                        onChange={(e) =>
                          setDraft(profile.slug, {
                            ...draft,
                            name: e.target.value,
                          })
                        }
                        className="mono"
                      />
                    </label>
                    <p className="admin-muted">
                      Login slug stays{' '}
                      <span className="mono">{profile.slug}</span> (access keys
                      unchanged).
                    </p>

                    <ul className="admin-roster__members">
                      {draft.members.map((member, index) => {
                        const memberKey = `${profile.slug}:${index}`
                        const memberOpen = Boolean(openMembers[memberKey])
                        return (
                          <li key={memberKey} className="admin-roster__member">
                            <button
                              type="button"
                              className="admin-roster__member-toggle"
                              aria-expanded={memberOpen}
                              onClick={() => toggleMember(memberKey)}
                            >
                              <span
                                className="admin-roster__chevron"
                                aria-hidden
                              >
                                {memberOpen ? '▾' : '▸'}
                              </span>
                              {member.photo ? (
                                <img
                                  key={member.photo.slice(0, 64)}
                                  src={member.photo}
                                  alt=""
                                  className="admin-roster__thumb"
                                />
                              ) : (
                                <span className="admin-roster__thumb admin-roster__thumb--empty" />
                              )}
                              <span>
                                <strong>
                                  {member.realName || `Member ${index + 1}`}
                                </strong>
                                <span className="admin-muted">
                                  {' '}
                                  · {member.agentName || 'Agent Unknown'}
                                </span>
                              </span>
                            </button>

                            {memberOpen ? (
                              <div className="admin-roster__member-body">
                                <div className="admin-roster__photo-row">
                                  {member.photo ? (
                                    <img
                                      key={member.photo.slice(0, 80)}
                                      src={member.photo}
                                      alt=""
                                      className="admin-roster__preview"
                                    />
                                  ) : (
                                    <div className="admin-roster__preview admin-roster__preview--empty">
                                      No photo
                                    </div>
                                  )}
                                  <div className="admin-roster__photo-actions">
                                    <RosterPhotoPicker
                                      disabled={teamBusy(profile.slug)}
                                      onPick={(file) =>
                                        void onUploadPhoto(
                                          profile,
                                          index,
                                          file,
                                        )
                                      }
                                    />
                                    <label className="admin-field">
                                      <span>Or paste image URL</span>
                                      <input
                                        defaultValue=""
                                        placeholder="https://…"
                                        className="mono"
                                        disabled={teamBusy(profile.slug)}
                                        onBlur={(e) => {
                                          const url = e.target.value
                                          if (!url.trim()) return
                                          void onPastePhotoUrl(
                                            profile,
                                            index,
                                            url,
                                          )
                                          e.target.value = ''
                                        }}
                                        onKeyDown={(e) => {
                                          if (e.key !== 'Enter') return
                                          e.preventDefault()
                                          const el =
                                            e.target as HTMLInputElement
                                          void onPastePhotoUrl(
                                            profile,
                                            index,
                                            el.value,
                                          )
                                          el.value = ''
                                        }}
                                      />
                                    </label>
                                  </div>
                                </div>

                                <label className="admin-field">
                                  <span>Real name</span>
                                  <input
                                    value={member.realName}
                                    onChange={(e) => {
                                      const members = draft.members.map(
                                        (m, i) =>
                                          i === index
                                            ? {
                                                ...m,
                                                realName: e.target.value,
                                              }
                                            : m,
                                      )
                                      setDraft(profile.slug, {
                                        ...draft,
                                        members,
                                      })
                                    }}
                                  />
                                </label>
                                <label className="admin-field">
                                  <span>Agent callsign</span>
                                  <input
                                    value={member.agentName}
                                    className="mono"
                                    onChange={(e) => {
                                      const members = draft.members.map(
                                        (m, i) =>
                                          i === index
                                            ? {
                                                ...m,
                                                agentName: e.target.value,
                                              }
                                            : m,
                                      )
                                      setDraft(profile.slug, {
                                        ...draft,
                                        members,
                                      })
                                    }}
                                  />
                                </label>
                                <label className="admin-field">
                                  <span>Photo URL</span>
                                  <input
                                    value={
                                      member.photo.startsWith('data:')
                                        ? '(inline image saved)'
                                        : member.photo
                                    }
                                    className="mono"
                                    readOnly={member.photo.startsWith('data:')}
                                    onChange={(e) => {
                                      if (member.photo.startsWith('data:'))
                                        return
                                      const members = draft.members.map(
                                        (m, i) =>
                                          i === index
                                            ? { ...m, photo: e.target.value }
                                            : m,
                                      )
                                      setDraft(profile.slug, {
                                        ...draft,
                                        members,
                                      })
                                    }}
                                  />
                                </label>

                                <div className="admin-btn-row">
                                  <button
                                    type="button"
                                    className="btn btn--secondary"
                                    onClick={() => {
                                      const members = draft.members.filter(
                                        (_, i) => i !== index,
                                      )
                                      setDraft(profile.slug, {
                                        ...draft,
                                        members,
                                      })
                                      setOpenMembers((prev) => {
                                        const next = { ...prev }
                                        delete next[memberKey]
                                        return next
                                      })
                                    }}
                                  >
                                    Remove agent
                                  </button>
                                </div>
                              </div>
                            ) : null}
                          </li>
                        )
                      })}
                    </ul>

                    <div className="admin-btn-row" style={{ marginTop: 12 }}>
                      <button
                        type="button"
                        className="btn btn--secondary"
                        onClick={() =>
                          setDraft(profile.slug, {
                            ...draft,
                            members: [...draft.members, blankMember()],
                          })
                        }
                      >
                        Add agent
                      </button>
                      <button
                        type="button"
                        className="btn"
                        disabled={teamBusy(profile.slug)}
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          void saveTeam(profile)
                        }}
                      >
                        {busy === profile.slug ? 'Saving…' : 'Save team'}
                      </button>
                      {hasOverride ? (
                        <button
                          type="button"
                          className="btn btn--secondary"
                          disabled={teamBusy(profile.slug)}
                          onClick={() =>
                            void resetTeam(profile.slug, draft.name)
                          }
                        >
                          Revert to seed
                        </button>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
