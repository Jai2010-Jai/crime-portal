import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
  deleteDoc,
  type Unsubscribe,
} from 'firebase/firestore'
import {
  mergeTeamProfile,
  normalizeTeamMember,
  TEAM_ROSTER,
  type TeamMember,
  type TeamProfile,
} from '../data/teams'
import { getDb, isFirebaseConfigured } from './firebase'
import { loadGlobalState, patchGlobal, subscribeGlobal } from './investigationStore'

const ROSTER_KEY = 'dd-roster-overrides'
const ROSTER_BUS = 'dd-roster-bus'
/**
 * Live Firebase project blocks /teamRoster (rules not published).
 * investigation/{docId} is open (allow read,write: if true) — use that.
 */
const LEGACY_COLLECTION = 'teamRoster'
const INVESTIGATION_ROSTER_PREFIX = 'roster__'

function canUseFirestore(): boolean {
  return isFirebaseConfigured()
}

function rosterDocId(slug: string): string {
  return `${INVESTIGATION_ROSTER_PREFIX}${slug}`
}

function rosterDocRef(slug: string) {
  return doc(getDb(), 'investigation', rosterDocId(slug))
}

function isBlobUrl(url: string): boolean {
  return url.startsWith('blob:')
}

function isDataUrl(url: string): boolean {
  return url.startsWith('data:')
}

function isHttpsUrl(url: string): boolean {
  return /^https?:\/\//i.test(url.trim())
}

/** https / site paths only — never shove base64 into the giant global doc. */
function isGlobalSafePhoto(url: string): boolean {
  const u = url.trim()
  if (!u || isBlobUrl(u) || isDataUrl(u)) return false
  return isHttpsUrl(u) || u.startsWith('/')
}

/**
 * Prefer real uploads (https / data) over seed paths / empty.
 * Empty never wins — that blanked other Chrome profiles.
 */
function pickPhoto(remote: string, local: string): string {
  const score = (u: string) => {
    const v = u.trim()
    if (!v || isBlobUrl(v)) return 0
    if (isHttpsUrl(v)) return 4
    if (isDataUrl(v)) return 3
    if (v.startsWith('/')) return 1
    return 2
  }
  const r = remote.trim()
  const l = local.trim()
  return score(r) >= score(l) ? r || l : l || r
}

function readLocalOverrides(): Record<string, TeamProfile> {
  try {
    const raw = localStorage.getItem(ROSTER_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, unknown>
    return normalizeOverrides(parsed)
  } catch {
    return {}
  }
}

function writeLocalOverrides(map: Record<string, TeamProfile>) {
  try {
    localStorage.setItem(ROSTER_KEY, JSON.stringify(map))
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    if (/quota|exceeded/i.test(msg)) {
      const slim: Record<string, TeamProfile> = {}
      for (const [slug, profile] of Object.entries(map)) {
        slim[slug] = {
          ...profile,
          members: profile.members.map((m) => ({
            ...m,
            // Keep https; drop huge data URLs from local cache only
            photo: isDataUrl(m.photo) ? '' : m.photo,
          })),
        }
      }
      try {
        localStorage.setItem(ROSTER_KEY, JSON.stringify(slim))
      } catch {
        throw new Error(
          'Browser storage is full — upload smaller photos or clear site data, then Save again.',
        )
      }
    } else {
      throw err instanceof Error ? err : new Error(msg)
    }
  }
  try {
    const bc = new BroadcastChannel(ROSTER_BUS)
    bc.postMessage({ type: 'sync', at: Date.now() })
    bc.close()
  } catch {
    /* unsupported */
  }
  window.dispatchEvent(
    new CustomEvent(ROSTER_BUS, { detail: { type: 'sync', at: Date.now() } }),
  )
}

function normalizeOverrides(
  raw: Record<string, unknown> | null | undefined,
): Record<string, TeamProfile> {
  if (!raw || typeof raw !== 'object') return {}
  const out: Record<string, TeamProfile> = {}
  for (const [slug, value] of Object.entries(raw)) {
    if (!value || typeof value !== 'object') continue
    const row = value as Record<string, unknown>
    const membersRaw = Array.isArray(row.members) ? row.members : []
    out[slug] = {
      id: String(row.id ?? slug),
      name: String(row.name ?? slug).trim() || slug,
      slug: String(row.slug ?? slug),
      members: membersRaw.map((m) =>
        normalizeTeamMember((m ?? {}) as Partial<TeamMember>),
      ),
    }
  }
  return out
}

function sanitizeProfile(profile: TeamProfile): TeamProfile {
  const slug = profile.slug.trim()
  return {
    id: profile.id || slug,
    name: profile.name.trim() || slug,
    slug,
    members: (profile.members ?? []).map((m) => {
      const member = normalizeTeamMember(m)
      if (isBlobUrl(member.photo)) {
        return { ...member, photo: '' }
      }
      return member
    }),
  }
}

function forGlobalMirror(
  map: Record<string, TeamProfile>,
): Record<string, TeamProfile> {
  const out: Record<string, TeamProfile> = {}
  for (const [slug, profile] of Object.entries(map)) {
    out[slug] = {
      ...profile,
      members: profile.members.map((m) => ({
        ...m,
        photo: isGlobalSafePhoto(m.photo) ? m.photo : '',
      })),
    }
  }
  return out
}

function mergeOverrideMaps(
  base: Record<string, TeamProfile>,
  incoming: Record<string, TeamProfile>,
): Record<string, TeamProfile> {
  const out: Record<string, TeamProfile> = { ...base }
  for (const [slug, remote] of Object.entries(incoming)) {
    const local = out[slug]
    if (!local) {
      out[slug] = remote
      continue
    }
    const len = Math.max(local.members.length, remote.members.length)
    const members: TeamMember[] = []
    for (let i = 0; i < len; i++) {
      const l = local.members[i]
      const r = remote.members[i]
      if (!r && l) {
        members.push(l)
        continue
      }
      if (!l && r) {
        members.push(r)
        continue
      }
      if (!l || !r) continue
      members.push({
        realName: r.realName || l.realName,
        agentName: r.agentName || l.agentName,
        photo: pickPhoto(r.photo, l.photo),
      })
    }
    out[slug] = {
      id: remote.id || local.id,
      name: remote.name || local.name,
      slug: remote.slug || local.slug,
      members,
    }
  }
  return out
}

export function getResolvedRoster(
  overrides?: Record<string, TeamProfile> | null,
): TeamProfile[] {
  const map = overrides ?? readLocalOverrides()
  const seen = new Set<string>()
  const out: TeamProfile[] = []
  for (const base of TEAM_ROSTER) {
    seen.add(base.slug)
    out.push(mergeTeamProfile(base, map[base.slug]))
  }
  for (const [slug, profile] of Object.entries(map)) {
    if (seen.has(slug) || !profile) continue
    out.push(
      mergeTeamProfile(
        { id: slug, name: profile.name || slug, slug, members: [] },
        profile,
      ),
    )
  }
  return out
}

export function getRosterOverrides(): Record<string, TeamProfile> {
  return readLocalOverrides()
}

export function getTeamOverride(slug: string): TeamProfile | undefined {
  return readLocalOverrides()[slug]
}

async function writeRosterRemote(profile: TeamProfile): Promise<void> {
  // Primary: open investigation doc (works on live Firebase today).
  await setDoc(rosterDocRef(profile.slug), profile, { merge: true })
  // Best-effort legacy collection if rules ever get published.
  try {
    await setDoc(doc(getDb(), LEGACY_COLLECTION, profile.slug), profile, {
      merge: true,
    })
  } catch {
    /* blocked — expected until firestore.rules are published */
  }
}

async function deleteRosterRemote(slug: string): Promise<void> {
  try {
    await deleteDoc(rosterDocRef(slug))
  } catch (err) {
    console.warn('[MFB] investigation roster delete failed', err)
  }
  try {
    await deleteDoc(doc(getDb(), LEGACY_COLLECTION, slug))
  } catch {
    /* ignore */
  }
}

async function readRosterRemote(slug: string): Promise<TeamProfile | null> {
  try {
    const snap = await getDoc(rosterDocRef(slug))
    if (snap.exists()) {
      return sanitizeProfile({
        ...(snap.data() as TeamProfile),
        slug,
      })
    }
  } catch (err) {
    console.warn('[MFB] investigation roster read failed', slug, err)
  }
  try {
    const snap = await getDoc(doc(getDb(), LEGACY_COLLECTION, slug))
    if (snap.exists()) {
      return sanitizeProfile({
        ...(snap.data() as TeamProfile),
        slug,
      })
    }
  } catch {
    /* blocked */
  }
  return null
}

/**
 * Fetch one team's live roster override (then cache locally).
 * Used on login so a fresh Chrome profile picks up uploaded photos immediately.
 */
export async function fetchTeamRosterOverride(
  slug: string,
): Promise<TeamProfile | undefined> {
  const key = slug.trim()
  if (!key) return undefined

  if (canUseFirestore()) {
    const remote = await readRosterRemote(key)
    if (remote) {
      const map = mergeOverrideMaps(readLocalOverrides(), { [key]: remote })
      writeLocalOverrides(map)
      return map[key]
    }
  }

  return readLocalOverrides()[key]
}

async function mirrorRosterToGlobal(
  map: Record<string, TeamProfile>,
): Promise<void> {
  let existing: Record<string, TeamProfile> = {}
  try {
    const global = await loadGlobalState()
    existing = normalizeOverrides(
      (global.teamRosterOverrides ?? {}) as Record<string, unknown>,
    )
  } catch {
    /* ignore */
  }
  const mirrored = forGlobalMirror(map)
  const merged = forGlobalMirror(mergeOverrideMaps(existing, mirrored))
  await patchGlobal({ teamRosterOverrides: merged })
}

export async function upsertTeamRosterProfile(
  profile: TeamProfile,
): Promise<TeamProfile> {
  const next = sanitizeProfile(profile)
  if (!next.slug) throw new Error('Team slug required')

  if (next.members.some((m) => isBlobUrl(m.photo))) {
    throw new Error('Wait for the photo upload to finish, then Save again.')
  }

  const map = { ...readLocalOverrides(), [next.slug]: next }
  writeLocalOverrides(map)

  let remoteOk = false

  if (canUseFirestore()) {
    try {
      await writeRosterRemote(next)
      remoteOk = true
    } catch (err) {
      console.warn('[MFB] Roster remote write failed', err)
    }
  }

  try {
    await mirrorRosterToGlobal(map)
    remoteOk = true
  } catch (err) {
    console.warn('[MFB] Global roster mirror failed.', err)
  }

  if (!remoteOk && canUseFirestore()) {
    throw new Error(
      'Saved on this browser only — remote sync failed. Check network, then Save again.',
    )
  }

  return next
}

export async function clearTeamRosterOverride(slug: string): Promise<void> {
  const map = { ...readLocalOverrides() }
  delete map[slug]
  writeLocalOverrides(map)
  try {
    await mirrorRosterToGlobal(map)
  } catch (err) {
    console.warn('[MFB] Global roster clear mirror failed.', err)
  }
  if (!canUseFirestore()) return
  await deleteRosterRemote(slug)
}

async function pullAllInvestigationRosters(): Promise<
  Record<string, TeamProfile>
> {
  const out: Record<string, TeamProfile> = {}
  if (!canUseFirestore()) return out

  const slugs = new Set<string>(TEAM_ROSTER.map((t) => t.slug))
  for (const slug of Object.keys(readLocalOverrides())) slugs.add(slug)

  await Promise.all(
    [...slugs].map(async (slug) => {
      const remote = await readRosterRemote(slug)
      if (remote) out[slug] = remote
    }),
  )
  return out
}

async function pullRemoteOverrides(): Promise<Record<string, TeamProfile>> {
  const local = readLocalOverrides()
  let fromRemote: Record<string, TeamProfile> = {}
  if (canUseFirestore()) {
    fromRemote = await pullAllInvestigationRosters()
    // Legacy collection if readable
    try {
      const snap = await getDocs(collection(getDb(), LEGACY_COLLECTION))
      snap.forEach((d) => {
        fromRemote[d.id] = sanitizeProfile({
          ...(d.data() as TeamProfile),
          slug: d.id,
        })
      })
    } catch {
      /* blocked — expected */
    }
  }
  const merged = mergeOverrideMaps(local, fromRemote)
  writeLocalOverrides(merged)
  return merged
}

/**
 * Subscribe to live roster overrides (admin edits + remote sync).
 */
export function subscribeRosterOverrides(
  onChange: (overrides: Record<string, TeamProfile>) => void,
): () => void {
  let stopped = false
  const emit = (map?: Record<string, TeamProfile>) => {
    if (!stopped) onChange(map ?? readLocalOverrides())
  }

  emit()
  void pullRemoteOverrides().then((map) => emit(map))

  let bc: BroadcastChannel | null = null
  try {
    bc = new BroadcastChannel(ROSTER_BUS)
    bc.onmessage = () => emit()
  } catch {
    /* unsupported */
  }
  const onWindow = () => emit()
  window.addEventListener(ROSTER_BUS, onWindow)
  window.addEventListener('storage', onWindow)
  const poll = window.setInterval(() => {
    emit()
    void pullRemoteOverrides().then((map) => emit(map))
  }, 3500)

  const stopGlobal = subscribeGlobal((g) => {
    const remote = normalizeOverrides(
      (g.teamRosterOverrides ?? {}) as Record<string, unknown>,
    )
    if (!Object.keys(remote).length) {
      emit()
      return
    }
    const local = readLocalOverrides()
    const merged = mergeOverrideMaps(local, remote)
    try {
      localStorage.setItem(ROSTER_KEY, JSON.stringify(merged))
    } catch {
      /* quota */
    }
    emit(merged)
  })

  // Live listeners on each investigation/roster__{slug} doc.
  const unsubs: Unsubscribe[] = []
  if (canUseFirestore()) {
    const slugs = new Set(TEAM_ROSTER.map((t) => t.slug))
    for (const slug of Object.keys(readLocalOverrides())) slugs.add(slug)
    for (const slug of slugs) {
      try {
        unsubs.push(
          onSnapshot(
            rosterDocRef(slug),
            (snap) => {
              if (!snap.exists()) {
                emit()
                return
              }
              const remote = sanitizeProfile({
                ...(snap.data() as TeamProfile),
                slug,
              })
              const merged = mergeOverrideMaps(readLocalOverrides(), {
                [slug]: remote,
              })
              try {
                localStorage.setItem(ROSTER_KEY, JSON.stringify(merged))
              } catch {
                /* quota */
              }
              emit(merged)
            },
            () => emit(),
          ),
        )
      } catch {
        /* ignore */
      }
    }
  }

  return () => {
    stopped = true
    bc?.close()
    window.removeEventListener(ROSTER_BUS, onWindow)
    window.removeEventListener('storage', onWindow)
    window.clearInterval(poll)
    stopGlobal()
    for (const u of unsubs) u()
  }
}
