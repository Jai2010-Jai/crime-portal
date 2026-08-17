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
const COLLECTION = 'teamRoster'

function canUseFirestore(): boolean {
  return isFirebaseConfigured()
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

/** Photos that survive cross-device sync (not blob/object URLs). */
function isSyncablePhoto(url: string): boolean {
  const u = url.trim()
  if (!u || isBlobUrl(u)) return false
  return true
}

/** Photos safe to embed in the shared investigation/global document. */
function isGlobalSafePhoto(url: string): boolean {
  const u = url.trim()
  if (!u || isBlobUrl(u) || isDataUrl(u)) return false
  return isHttpsUrl(u) || u.startsWith('/')
}

/**
 * Pick the best portrait URL for cross-browser display.
 * Empty strings never win — that was blanking other Chrome profiles.
 */
function pickPhoto(remote: string, local: string): string {
  const r = remote.trim()
  const l = local.trim()
  if (isHttpsUrl(r)) return r
  if (isHttpsUrl(l)) return l
  if (isSyncablePhoto(r) && !isDataUrl(r)) return r
  if (isSyncablePhoto(l) && !isDataUrl(l)) return l
  if (isSyncablePhoto(r)) return r
  if (isSyncablePhoto(l)) return l
  return r || l || ''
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
      // Drop inline images from the cache copy so names still persist.
      const slim: Record<string, TeamProfile> = {}
      for (const [slug, profile] of Object.entries(map)) {
        slim[slug] = {
          ...profile,
          members: profile.members.map((m) => ({
            ...m,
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
      // Never persist ephemeral object URLs
      if (isBlobUrl(member.photo)) {
        return { ...member, photo: '' }
      }
      return member
    }),
  }
}

/** Lightweight copy for investigation/global (must stay well under 1 MiB). */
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

/**
 * Merge override maps without letting a photo-stripped global mirror wipe
 * local/teamRoster portraits.
 */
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

/** Live roster map (seed merged with admin overrides). */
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

/**
 * Fetch one team's live roster override from Firestore (then cache locally).
 * Used on login so a fresh Chrome profile picks up uploaded photos immediately.
 */
export async function fetchTeamRosterOverride(
  slug: string,
): Promise<TeamProfile | undefined> {
  const key = slug.trim()
  if (!key) return undefined

  if (canUseFirestore()) {
    try {
      const snap = await getDoc(doc(getDb(), COLLECTION, key))
      if (snap.exists()) {
        const remote = sanitizeProfile({
          ...(snap.data() as TeamProfile),
          slug: key,
        })
        const map = mergeOverrideMaps(readLocalOverrides(), { [key]: remote })
        writeLocalOverrides(map)
        return map[key]
      }
    } catch (err) {
      console.warn('[MFB] teamRoster fetch failed for', key, err)
    }
  }

  return readLocalOverrides()[key]
}

async function mirrorRosterToGlobal(
  map: Record<string, TeamProfile>,
): Promise<void> {
  // Merge into whatever global already has so empty (stripped data-URL) slots
  // cannot erase previously synced https portraits.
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

  // Refuse to "save" blob previews — caller must finish Upload first.
  if (next.members.some((m) => isBlobUrl(m.photo))) {
    throw new Error('Wait for the photo upload to finish, then Save again.')
  }

  // Data URLs do not sync cleanly across browsers — require https cloud URLs.
  if (next.members.some((m) => isDataUrl(m.photo))) {
    throw new Error(
      'Photo is still local-only. Use Upload picture again and wait until it finishes uploading to the cloud, then Save.',
    )
  }

  const map = { ...readLocalOverrides(), [next.slug]: next }
  writeLocalOverrides(map)

  let remoteOk = false

  // Dedicated collection is the source of truth for full profiles.
  if (canUseFirestore()) {
    try {
      await setDoc(doc(getDb(), COLLECTION, next.slug), next, { merge: true })
      remoteOk = true
    } catch (err) {
      console.warn('[MFB] Roster remote write failed; trying global mirror.', err)
    }
  }

  // Names + https photos — merge so we never wipe other teams' portraits.
  try {
    await mirrorRosterToGlobal(map)
    remoteOk = true
  } catch (err) {
    console.warn('[MFB] Global roster mirror failed.', err)
  }

  if (!remoteOk && canUseFirestore()) {
    throw new Error(
      'Saved on this browser only — remote sync failed. Check Firestore rules / network, then Save again.',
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
  try {
    await deleteDoc(doc(getDb(), COLLECTION, slug))
  } catch (err) {
    console.warn('[MFB] Roster remote delete failed; local still cleared.', err)
  }
}

async function pullRemoteOverrides(): Promise<Record<string, TeamProfile>> {
  const local = readLocalOverrides()
  let fromCollection: Record<string, TeamProfile> = {}
  if (canUseFirestore()) {
    try {
      const snap = await getDocs(collection(getDb(), COLLECTION))
      snap.forEach((d) => {
        fromCollection[d.id] = sanitizeProfile({
          ...(d.data() as TeamProfile),
          slug: d.id,
        })
      })
    } catch {
      /* ignore */
    }
  }
  const merged = mergeOverrideMaps(local, fromCollection)
  writeLocalOverrides(merged)
  return merged
}

/**
 * Subscribe to live roster overrides (admin edits + remote sync).
 * Emits the override map (not the full merged roster).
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
  // Keep pulling remote so a second Chrome profile catches uploads quickly.
  const poll = window.setInterval(() => {
    emit()
    void pullRemoteOverrides().then((map) => emit(map))
  }, 4000)

  // Mirror from investigation/global.teamRosterOverrides (names + https photos).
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

  let unsubFs: Unsubscribe | null = null
  if (canUseFirestore()) {
    try {
      unsubFs = onSnapshot(
        collection(getDb(), COLLECTION),
        (snap) => {
          const remote: Record<string, TeamProfile> = {}
          snap.forEach((d) => {
            remote[d.id] = sanitizeProfile({
              ...(d.data() as TeamProfile),
              slug: d.id,
            })
          })
          const local = readLocalOverrides()
          const merged = mergeOverrideMaps(local, remote)
          try {
            localStorage.setItem(ROSTER_KEY, JSON.stringify(merged))
          } catch {
            /* quota */
          }
          emit(merged)
        },
        () => emit(),
      )
    } catch {
      emit()
    }
  }

  return () => {
    stopped = true
    bc?.close()
    window.removeEventListener(ROSTER_BUS, onWindow)
    window.removeEventListener('storage', onWindow)
    window.clearInterval(poll)
    stopGlobal()
    unsubFs?.()
  }
}
