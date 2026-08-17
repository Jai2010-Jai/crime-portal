import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
  type Unsubscribe,
} from 'firebase/firestore'
import {
  CRISIS_DEFS,
  type CrisisId,
  type ModularEvidence,
  type StageId,
} from '../data/investigation'
import type { CctvMediaAsset, MediaAsset } from './cctvMedia'
import { TEAM_ROSTER, type TeamMember, type TeamProfile } from '../data/teams'
import { getDb, isFirebaseConfigured } from './firebase'

const GLOBAL_KEY = 'dd-investigation-global'
const TEAM_PREFIX = 'dd-investigation-team:'
const ADMIN_SESSION = 'dd-admin-authed'
export const INVESTIGATION_BUS = 'dd-investigation-bus'
export const CRISIS_BUS = 'dd-crisis-alert'
const CHANNEL = INVESTIGATION_BUS
const CRISIS_CHANNEL = CRISIS_BUS
const GUEST_DISMISS_KEY = 'dd-crisis-dismissed-guest'
const DISMISS_PREFIX = 'dd-crisis-dismissed'

export type CaseStatus = 'idle' | 'active' | 'paused'

/** Global finale pipeline after Crisis 4. */
export type EndgamePhase =
  | 'idle'
  | 'last_transmission'
  | 'containment'
  | 'finale'
  | 'doomsday_complete'

export interface ActiveCrisis {
  id: string
  code: string
  title: string
  headline: string
  body: string
  triggeredAt: string
  /** Unique per broadcast so re-triggers always show */
  broadcastId: string
  dismissedBy?: string[]
  actionUrl?: string
  actionLabel?: string
  secondaryActionUrl?: string
  secondaryActionLabel?: string
}

export interface SupportRequest {
  id: string
  teamSlug: string
  teamName: string
  message: string
  createdAt: string
  status: 'open' | 'resolved'
  resolvedAt?: string
}

export interface GlobalInvestigationState {
  status: CaseStatus
  globalStageFloor: StageId
  unlockedCctv: string[]
  unlockedEvidenceIds: string[]
  /** Slot id → uploaded/pasted media */
  cctvMedia: Record<string, CctvMediaAsset>
  /** Identity cards, call MP3, dossier photos, etc. */
  evidenceMedia: Record<string, MediaAsset>
  /**
   * Live team roster overrides (admin Roster tab).
   * Keyed by team slug; merges over bundled TEAM_ROSTER for all clients.
   */
  teamRosterOverrides: Record<string, TeamProfile>
  modularEvidence: ModularEvidence[]
  activeCrises: ActiveCrisis[]
  crisisHistory: ActiveCrisis[]
  /** Participant help-channel messages for command console */
  supportRequests: SupportRequest[]
  updatedAt: string
  /** Bumps on every crisis so clients can detect instantly */
  crisisSeq?: number
  /** Bumps on global reset so stale Firestore/cache snapshots cannot resurrect progress */
  resetEpoch?: number
  /** Finale pipeline — Last Transmission → Endgame → cinematic */
  endgamePhase?: EndgamePhase
  lastTransmissionAt?: string | null
  endgameStartedAt?: string | null
  endgameResolvedAt?: string | null
  endgameCompletedAt?: string | null
}

export interface TeamInvestigationState {
  teamSlug: string
  stage: StageId
  unlockedSearchIds: string[]
  /** Civilian Registry record ids successfully queried / opened (e.g. REG-CIV-01). */
  registryHits: string[]
  decryptedFiles: string[]
  discoveredKeys: string[]
  timelinePins: string[]
  /** Team-authored investigation notes (dashboard). */
  investigationNotes: Array<{ id: string; text: string; at: string }>
  lastActivity: string
  searchCount: number
  submission?: {
    killerId: string
    when: string
    where: string
    motive: string
    evidence: string
    projectAegis?: string
    truePurpose?: string
    /** Internal score flag — not revealed to teams until endgame */
    verified: boolean
    /** Accusation filed, awaiting AEGIS containment review */
    pending?: boolean
    at: string
  }
}

export function defaultGlobalState(): GlobalInvestigationState {
  return {
    status: 'active',
    globalStageFloor: 'location',
    unlockedCctv: [],
    unlockedEvidenceIds: [],
    cctvMedia: {},
    evidenceMedia: {},
    teamRosterOverrides: {},
    modularEvidence: [],
    activeCrises: [],
    crisisHistory: [],
    supportRequests: [],
    updatedAt: new Date().toISOString(),
    crisisSeq: 0,
    resetEpoch: 0,
    endgamePhase: 'idle',
    lastTransmissionAt: null,
    endgameStartedAt: null,
    endgameResolvedAt: null,
    endgameCompletedAt: null,
  }
}

export function defaultTeamState(teamSlug: string): TeamInvestigationState {
  return {
    teamSlug,
    stage: 'location',
    unlockedSearchIds: [],
    registryHits: [],
    decryptedFiles: [],
    discoveredKeys: [],
    timelinePins: [],
    investigationNotes: [],
    lastActivity: new Date().toISOString(),
    searchCount: 0,
  }
}

function canUseFirestore(): boolean {
  // Demo login must not disable live investigation sync when Firebase is configured.
  return isFirebaseConfigured()
}

function parseTime(iso?: string): number {
  const t = Date.parse(iso ?? '')
  return Number.isFinite(t) ? t : 0
}

/** Firestore rejects `undefined` anywhere in the payload — strip recursively. */
function stripUndefinedDeep<T>(value: T): T {
  if (value === undefined) return value
  if (value === null || typeof value !== 'object') return value
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as T
  }
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (v === undefined) continue
    out[k] = stripUndefinedDeep(v)
  }
  return out as T
}

function normalizeTeamMemberRow(
  raw: unknown,
  fallbackPhoto = '',
): TeamMember {
  const row = (raw ?? {}) as Record<string, unknown>
  const photo = String(row.photo ?? '').trim() || fallbackPhoto
  return {
    realName: String(row.realName ?? '').trim(),
    agentName:
      String(row.agentName ?? 'Agent Unknown').trim() || 'Agent Unknown',
    photo,
  }
}

function normalizeTeamRosterOverrides(
  raw: unknown,
): Record<string, TeamProfile> {
  if (!raw || typeof raw !== 'object') return {}
  const out: Record<string, TeamProfile> = {}
  for (const [slug, value] of Object.entries(
    raw as Record<string, unknown>,
  )) {
    if (!value || typeof value !== 'object') continue
    const row = value as Record<string, unknown>
    const membersRaw = Array.isArray(row.members) ? row.members : []
    out[slug] = {
      id: String(row.id ?? slug),
      name: String(row.name ?? slug).trim() || slug,
      slug: String(row.slug ?? slug),
      members: membersRaw.map((m) => normalizeTeamMemberRow(m)),
    }
  }
  return out
}

function normalizeGlobal(
  raw: Partial<GlobalInvestigationState> | null | undefined,
): GlobalInvestigationState {
  const d = defaultGlobalState()
  const src = raw ?? {}
  return {
    ...d,
    ...src,
    unlockedCctv: Array.isArray(src.unlockedCctv) ? src.unlockedCctv : d.unlockedCctv,
    unlockedEvidenceIds: Array.isArray(src.unlockedEvidenceIds)
      ? src.unlockedEvidenceIds
      : d.unlockedEvidenceIds,
    cctvMedia:
      src.cctvMedia && typeof src.cctvMedia === 'object' ? src.cctvMedia : d.cctvMedia,
    evidenceMedia:
      src.evidenceMedia && typeof src.evidenceMedia === 'object'
        ? src.evidenceMedia
        : d.evidenceMedia,
    teamRosterOverrides: normalizeTeamRosterOverrides(src.teamRosterOverrides),
    modularEvidence: Array.isArray(src.modularEvidence)
      ? src.modularEvidence
      : d.modularEvidence,
    activeCrises: Array.isArray(src.activeCrises) ? src.activeCrises : d.activeCrises,
    crisisHistory: Array.isArray(src.crisisHistory)
      ? src.crisisHistory
      : d.crisisHistory,
    supportRequests: Array.isArray(src.supportRequests)
      ? src.supportRequests
      : d.supportRequests,
    crisisSeq: typeof src.crisisSeq === 'number' ? src.crisisSeq : d.crisisSeq,
    resetEpoch: typeof src.resetEpoch === 'number' ? src.resetEpoch : d.resetEpoch,
    endgamePhase:
      src.endgamePhase === 'last_transmission' ||
      src.endgamePhase === 'containment' ||
      src.endgamePhase === 'finale' ||
      src.endgamePhase === 'doomsday_complete'
        ? src.endgamePhase
        : d.endgamePhase,
    lastTransmissionAt:
      typeof src.lastTransmissionAt === 'string'
        ? src.lastTransmissionAt
        : src.lastTransmissionAt === null
          ? null
          : d.lastTransmissionAt,
    endgameStartedAt:
      typeof src.endgameStartedAt === 'string'
        ? src.endgameStartedAt
        : src.endgameStartedAt === null
          ? null
          : d.endgameStartedAt,
    endgameResolvedAt:
      typeof src.endgameResolvedAt === 'string'
        ? src.endgameResolvedAt
        : src.endgameResolvedAt === null
          ? null
          : d.endgameResolvedAt,
    endgameCompletedAt:
      typeof src.endgameCompletedAt === 'string'
        ? src.endgameCompletedAt
        : src.endgameCompletedAt === null
          ? null
          : d.endgameCompletedAt,
  }
}

function crisisToken(c: ActiveCrisis): string {
  return c.broadcastId || `${c.id}:${c.triggeredAt}`
}

/**
 * Prefer local only for optimistic writes / newer reset.
 * NEVER prefer local when Firestore has an active crisis we don't —
 * stale high crisisSeq in localStorage was swallowing live broadcasts.
 */
function preferLocalGlobal(
  local: GlobalInvestigationState,
  remote: GlobalInvestigationState,
): boolean {
  const localEpoch = local.resetEpoch ?? 0
  const remoteEpoch = remote.resetEpoch ?? 0
  if (remoteEpoch > localEpoch) return false
  if (localEpoch > remoteEpoch) return true

  const localTokens = new Set(
    local.activeCrises.map((c) => crisisToken(c)).filter(Boolean),
  )
  const remoteHasUnseenCrisis = remote.activeCrises.some((c) => {
    const t = crisisToken(c)
    return Boolean(t) && !localTokens.has(t)
  })
  if (remoteHasUnseenCrisis) return false

  const localSeq = local.crisisSeq ?? 0
  const remoteSeq = remote.crisisSeq ?? 0
  if (localSeq !== remoteSeq) return localSeq > remoteSeq
  return parseTime(local.updatedAt) > parseTime(remote.updatedAt)
}

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as T
    if (key === GLOBAL_KEY) {
      return normalizeGlobal(parsed as GlobalInvestigationState) as T
    }
    return { ...fallback, ...parsed } as T
  } catch {
    return fallback
  }
}

export function clearCrisisDismissFlags() {
  const doomed: string[] = []
  for (let i = 0; i < sessionStorage.length; i++) {
    const key = sessionStorage.key(i)
    if (
      key === GUEST_DISMISS_KEY ||
      key?.startsWith(DISMISS_PREFIX) ||
      key?.startsWith('dd-crisis-')
    ) {
      doomed.push(key)
    }
  }
  for (const key of doomed) sessionStorage.removeItem(key)
}

export function isCrisisDismissedLocal(broadcastId: string): boolean {
  if (!broadcastId) return false
  try {
    if (sessionStorage.getItem(`${DISMISS_PREFIX}:${broadcastId}`) === '1') {
      return true
    }
    const raw = sessionStorage.getItem(GUEST_DISMISS_KEY)
    if (!raw) return false
    const list = JSON.parse(raw) as string[]
    return Array.isArray(list) && list.includes(broadcastId)
  } catch {
    return false
  }
}

function markCrisisDismissedLocal(broadcastId: string) {
  if (!broadcastId) return
  sessionStorage.setItem(`${DISMISS_PREFIX}:${broadcastId}`, '1')
}

function broadcast(key: string, extra?: Record<string, unknown>) {
  const payload = { type: 'sync', key, at: Date.now(), ...extra }
  // Cross-tab: BroadcastChannel (does NOT echo to the posting frame).
  try {
    const bc = new BroadcastChannel(CHANNEL)
    bc.postMessage(payload)
    bc.close()
  } catch {
    /* unsupported */
  }
  // Same-tab: CustomEvent so InvestigationContext / Admin refresh immediately.
  window.dispatchEvent(new CustomEvent(CHANNEL, { detail: payload }))
  if (key === GLOBAL_KEY || extra?.crisis || extra?.crisisPayload || extra?.reset) {
    try {
      const crisisBc = new BroadcastChannel(CRISIS_CHANNEL)
      crisisBc.postMessage(payload)
      crisisBc.close()
    } catch {
      /* unsupported */
    }
    window.dispatchEvent(new CustomEvent(CRISIS_CHANNEL, { detail: payload }))
  }
}

function writeLocal<T>(key: string, value: T, extra?: Record<string, unknown>) {
  localStorage.setItem(key, JSON.stringify(value))
  if (extra?.silent) return
  broadcast(key, extra)
}

export async function loadGlobalState(): Promise<GlobalInvestigationState> {
  const fallback = defaultGlobalState()
  const local = readLocal(GLOBAL_KEY, fallback)

  if (!canUseFirestore()) return local

  try {
    const snap = await getDoc(doc(getDb(), 'investigation', 'global'))
    if (!snap.exists()) return local
    const remote = normalizeGlobal(snap.data() as GlobalInvestigationState)
    if (preferLocalGlobal(local, remote)) return local
    return remote
  } catch {
    return local
  }
}

export async function saveGlobalState(
  state: GlobalInvestigationState,
  opts?: {
    crisis?: boolean
    replace?: boolean
    awaitRemote?: boolean
    crisisPayload?: ActiveCrisis
    reset?: boolean
    silent?: boolean
  },
): Promise<void> {
  const next = normalizeGlobal({
    ...state,
    updatedAt: new Date().toISOString(),
  })
  // Always write local first so UI updates instantly on this device / same-origin tabs
  writeLocal(GLOBAL_KEY, next, {
    crisis: opts?.crisis === true,
    crisisPayload: opts?.crisisPayload,
    reset: opts?.reset === true,
    silent: opts?.silent === true,
  })

  if (!canUseFirestore()) return
  const payload = stripUndefinedDeep(next)
  const write = opts?.replace
    ? setDoc(doc(getDb(), 'investigation', 'global'), payload)
    : setDoc(doc(getDb(), 'investigation', 'global'), payload, { merge: true })
  if (opts?.awaitRemote || opts?.crisis || opts?.replace) {
    try {
      await write
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      if (/permission|insufficient/i.test(msg)) {
        throw new Error(
          'Firestore rules blocked the write. In Firebase Console → Firestore → Rules, publish the repo firestore.rules (investigation + investigationTeams must allow read/write), then retry.',
        )
      }
      throw err instanceof Error ? err : new Error(msg)
    }
    return
  }
  // Non-blocking remote sync — never stall admin / crisis buttons
  void write.catch((err) => {
    console.warn(
      '[MFB] Firestore global write failed — local/broadcast still applied.',
      err,
    )
  })
}

export async function loadTeamState(
  teamSlug: string,
): Promise<TeamInvestigationState> {
  const fallback = defaultTeamState(teamSlug)
  const local = readLocal(TEAM_PREFIX + teamSlug, fallback)
  if (!canUseFirestore()) return local
  try {
    const snap = await getDoc(doc(getDb(), 'investigationTeams', teamSlug))
    if (!snap.exists()) return local
    const remote = { ...fallback, ...(snap.data() as TeamInvestigationState) }
    if (!Array.isArray(remote.investigationNotes)) remote.investigationNotes = []
    if (
      remote.lastActivity &&
      local.lastActivity &&
      Date.parse(local.lastActivity) > Date.parse(remote.lastActivity)
    ) {
      return local
    }
    return remote
  } catch {
    return local
  }
}

export async function saveTeamState(
  state: TeamInvestigationState,
  opts?: { replace?: boolean; awaitRemote?: boolean },
): Promise<void> {
  const next = { ...state, lastActivity: new Date().toISOString() }
  writeLocal(TEAM_PREFIX + state.teamSlug, next)
  if (!canUseFirestore()) return
  const ref = doc(getDb(), 'investigationTeams', state.teamSlug)
  const payload = stripUndefinedDeep(next)
  const write = opts?.replace
    ? setDoc(ref, payload)
    : setDoc(ref, payload, { merge: true })
  if (opts?.awaitRemote) {
    await write
    return
  }
  void write.catch((err) => {
    console.warn('[MFB] Firestore team write failed — local still applied.', err)
  })
}

function attachLocalListeners(
  onChange: (payload?: Record<string, unknown>) => void,
): () => void {
  let bc: BroadcastChannel | null = null
  let crisisBc: BroadcastChannel | null = null
  const fromBc = (ev: MessageEvent) => {
    onChange((ev.data ?? {}) as Record<string, unknown>)
  }
  const fromWindow = (ev: Event) => {
    const detail = (ev as CustomEvent).detail as Record<string, unknown> | undefined
    onChange(detail)
  }
  const fromStorage = () => onChange()
  try {
    bc = new BroadcastChannel(CHANNEL)
    bc.onmessage = fromBc
  } catch {
    /* CustomEvent listener below covers unsupported BC */
  }
  try {
    crisisBc = new BroadcastChannel(CRISIS_CHANNEL)
    crisisBc.onmessage = fromBc
  } catch {
    /* CustomEvent listener below covers unsupported BC */
  }
  // Same-tab bus (BroadcastChannel never notifies the poster)
  window.addEventListener(CHANNEL, fromWindow)
  window.addEventListener(CRISIS_CHANNEL, fromWindow)
  window.addEventListener('storage', fromStorage)
  const poll = window.setInterval(() => onChange(), 1500)
  return () => {
    bc?.close()
    crisisBc?.close()
    window.removeEventListener(CHANNEL, fromWindow)
    window.removeEventListener(CRISIS_CHANNEL, fromWindow)
    window.removeEventListener('storage', fromStorage)
    window.clearInterval(poll)
  }
}

export function subscribeGlobal(
  onChange: (state: GlobalInvestigationState) => void,
): Unsubscribe {
  const fallback = defaultGlobalState()
  const emitLocal = (payload?: Record<string, unknown>) => {
    const local = readLocal(GLOBAL_KEY, fallback)
    const incoming = payload?.crisisPayload as ActiveCrisis | undefined
    if (incoming && incoming.broadcastId) {
      const already = local.activeCrises.some(
        (c) => c.broadcastId === incoming.broadcastId,
      )
      if (!already) {
        const merged = normalizeGlobal({
          ...local,
          crisisSeq: Math.max(
            local.crisisSeq ?? 0,
            (incoming as { seq?: number }).seq ?? local.crisisSeq ?? 0,
          ),
          activeCrises: [
            ...local.activeCrises.filter((c) => c.id !== incoming.id),
            incoming,
          ],
          crisisHistory: [...local.crisisHistory, incoming],
        })
        try {
          localStorage.setItem(GLOBAL_KEY, JSON.stringify(merged))
        } catch {
          /* ignore */
        }
        onChange(merged)
        return
      }
    }
    onChange(local)
  }

  // Always listen locally for instant crisis overlays (same machine / tabs)
  const stopLocal = attachLocalListeners(emitLocal)
  emitLocal()

  if (!canUseFirestore()) {
    return () => stopLocal()
  }

  let unsubFs: Unsubscribe | null = null
  try {
    unsubFs = onSnapshot(
      doc(getDb(), 'investigation', 'global'),
      (snap) => {
        if (!snap.exists()) {
          emitLocal()
          return
        }
        const remote = normalizeGlobal(snap.data() as GlobalInvestigationState)
        const local = readLocal(GLOBAL_KEY, fallback)
        // Always take Firestore when it carries an unseen crisis (cross-device broadcast)
        if (preferLocalGlobal(local, remote)) {
          onChange(local)
          return
        }
        try {
          localStorage.setItem(GLOBAL_KEY, JSON.stringify(remote))
        } catch {
          /* ignore */
        }
        onChange(remote)
      },
      () => emitLocal(),
    )
  } catch {
    emitLocal()
  }

  return () => {
    stopLocal()
    unsubFs?.()
  }
}

export function subscribeTeam(
  teamSlug: string,
  onChange: (state: TeamInvestigationState) => void,
): Unsubscribe {
  const fallback = defaultTeamState(teamSlug)
  const key = TEAM_PREFIX + teamSlug
  const emitLocal = () => onChange(readLocal(key, fallback))
  const stopLocal = attachLocalListeners(() => emitLocal())
  emitLocal()

  if (!canUseFirestore()) {
    return () => stopLocal()
  }

  let unsubFs: Unsubscribe | null = null
  try {
    unsubFs = onSnapshot(
      doc(getDb(), 'investigationTeams', teamSlug),
      (snap) => {
        if (!snap.exists()) {
          emitLocal()
          return
        }
        const remote = {
          ...fallback,
          ...(snap.data() as TeamInvestigationState),
        }
        const local = readLocal(key, fallback)
        if (parseTime(local.lastActivity) > parseTime(remote.lastActivity)) {
          onChange(local)
          return
        }
        try {
          localStorage.setItem(key, JSON.stringify(remote))
        } catch {
          /* ignore */
        }
        onChange(remote)
      },
      () => emitLocal(),
    )
  } catch {
    emitLocal()
  }

  return () => {
    stopLocal()
    unsubFs?.()
  }
}

export async function listAllTeamStates(): Promise<TeamInvestigationState[]> {
  const results: TeamInvestigationState[] = []
  for (const team of TEAM_ROSTER) {
    results.push(await loadTeamState(team.slug))
  }
  return results
}

export async function triggerCrisis(crisisId: CrisisId): Promise<ActiveCrisis> {
  const def = CRISIS_DEFS.find((c) => c.id === crisisId)
  if (!def) throw new Error('Unknown crisis')
  const global = await loadGlobalState()
  const crisis: ActiveCrisis = {
    id: def.id,
    code: def.code,
    title: def.title,
    headline: def.headline,
    body: def.body,
    triggeredAt: new Date().toISOString(),
    broadcastId: `${def.id}-${Date.now()}`,
    dismissedBy: [],
    ...(def.actionUrl ? { actionUrl: def.actionUrl } : {}),
    ...(def.actionLabel ? { actionLabel: def.actionLabel } : {}),
    ...(def.secondaryActionUrl
      ? { secondaryActionUrl: def.secondaryActionUrl }
      : {}),
    ...(def.secondaryActionLabel
      ? { secondaryActionLabel: def.secondaryActionLabel }
      : {}),
  }
  const next: GlobalInvestigationState = {
    ...global,
    status: 'active',
    crisisSeq: (global.crisisSeq ?? 0) + 1,
    // Replace any prior copy of this crisis so everyone sees it again
    activeCrises: [
      ...global.activeCrises.filter((c) => c.id !== crisisId),
      crisis,
    ],
    crisisHistory: [...global.crisisHistory, crisis],
    // Re-open investigation UI — a finished endgame was swallowing crisis popups
    endgamePhase: 'idle',
    lastTransmissionAt: null,
    endgameStartedAt: null,
    endgameResolvedAt: null,
    endgameCompletedAt: null,
  }
  clearEndgameLocalFlags()
  await saveGlobalState(next, {
    crisis: true,
    awaitRemote: true,
    replace: true,
    crisisPayload: crisis,
  })
  return crisis
}

export async function triggerCustomCrisis(input: {
  title: string
  body: string
}): Promise<ActiveCrisis> {
  const global = await loadGlobalState()
  const crisis: ActiveCrisis = {
    id: `custom-${Date.now()}`,
    code: 'CRISIS-CUSTOM',
    title: input.title || 'CUSTOM UPDATE',
    headline: 'MFB CRISIS UPDATE',
    body: input.body,
    triggeredAt: new Date().toISOString(),
    broadcastId: `custom-${Date.now()}`,
    dismissedBy: [],
  }
  const next: GlobalInvestigationState = {
    ...global,
    status: 'active',
    crisisSeq: (global.crisisSeq ?? 0) + 1,
    activeCrises: [...global.activeCrises, crisis],
    crisisHistory: [...global.crisisHistory, crisis],
    endgamePhase: 'idle',
    lastTransmissionAt: null,
    endgameStartedAt: null,
    endgameResolvedAt: null,
    endgameCompletedAt: null,
  }
  clearEndgameLocalFlags()
  await saveGlobalState(next, {
    crisis: true,
    awaitRemote: true,
    replace: true,
    crisisPayload: crisis,
  })
  return crisis
}

export async function dismissCrisisForTeam(
  crisisId: string,
  teamSlug: string,
  broadcastId?: string,
): Promise<void> {
  const token = broadcastId || crisisId
  markCrisisDismissedLocal(token)

  if (!teamSlug || teamSlug === 'guest') {
    broadcast(GLOBAL_KEY, { crisis: true })
    return
  }

  const global = await loadGlobalState()
  const nextActive = global.activeCrises.map((c) => {
    if (c.broadcastId !== token && c.id !== crisisId) return c
    const dismissedBy = Array.from(
      new Set([...(c.dismissedBy ?? []), teamSlug]),
    )
    return { ...c, dismissedBy }
  })
  await saveGlobalState({ ...global, activeCrises: nextActive })
}

export function getGuestDismissedCrisisIds(): string[] {
  try {
    const raw = sessionStorage.getItem(GUEST_DISMISS_KEY)
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}

/** Drop every local team cache key (roster + orphans), then callers re-seed roster. */
function clearAllTeamLocalStorageKeys() {
  const doomed: string[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (
      key === GLOBAL_KEY ||
      key?.startsWith(TEAM_PREFIX) ||
      key?.startsWith('dd-investigation-')
    ) {
      doomed.push(key)
    }
  }
  for (const key of doomed) localStorage.removeItem(key)
}

function isHttpsPhoto(url: string): boolean {
  return /^https?:\/\//i.test(url.trim())
}

/** Union media maps so a stale empty local cache cannot wipe remote uploads. */
function mergeAssetMaps(
  a: Record<string, MediaAsset> | null | undefined,
  b: Record<string, MediaAsset> | null | undefined,
): Record<string, MediaAsset> {
  const out: Record<string, MediaAsset> = { ...(a ?? {}) }
  for (const [slot, asset] of Object.entries(b ?? {})) {
    if (!asset?.url?.trim()) continue
    const existing = out[slot]
    if (!existing?.url?.trim()) {
      out[slot] = asset
      continue
    }
    const preferIncoming =
      (isHttpsPhoto(asset.url) && !isHttpsPhoto(existing.url)) ||
      parseTime(asset.uploadedAt) >= parseTime(existing.uploadedAt)
    if (preferIncoming) out[slot] = asset
  }
  return out
}

function mergeModularEvidence(
  a: ModularEvidence[] | null | undefined,
  b: ModularEvidence[] | null | undefined,
): ModularEvidence[] {
  const map = new Map<string, ModularEvidence>()
  for (const row of [...(a ?? []), ...(b ?? [])]) {
    if (!row?.id) continue
    map.set(row.id, row)
  }
  return Array.from(map.values())
}

function mergeRosterOverrideMaps(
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
      const photo =
        (isHttpsPhoto(r.photo) ? r.photo : '') ||
        (isHttpsPhoto(l.photo) ? l.photo : '') ||
        r.photo ||
        l.photo ||
        ''
      members.push({
        realName: r.realName || l.realName,
        agentName: r.agentName || l.agentName,
        photo,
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

/** https (and relative) photos only — never shove base64 into investigation/global. */
function rosterOverridesForGlobal(
  map: Record<string, TeamProfile>,
): Record<string, TeamProfile> {
  const out: Record<string, TeamProfile> = {}
  for (const [slug, profile] of Object.entries(map)) {
    out[slug] = {
      ...profile,
      members: profile.members.map((m) => ({
        ...m,
        photo:
          isHttpsPhoto(m.photo) || m.photo.startsWith('/')
            ? m.photo
            : '',
      })),
    }
  }
  return out
}

function readLocalRosterOverrides(): Record<string, TeamProfile> {
  try {
    const raw = localStorage.getItem('dd-roster-overrides')
    if (!raw) return {}
    return normalizeTeamRosterOverrides(JSON.parse(raw))
  } catch {
    return {}
  }
}

/**
 * Durable assets that must survive a global progress wipe.
 * Merges Firestore + local cache + teamRoster collection so stale empty
 * localStorage cannot erase uploaded pictures on reset.
 */
async function loadDurableAssets(current: GlobalInvestigationState): Promise<{
  cctvMedia: Record<string, MediaAsset>
  evidenceMedia: Record<string, MediaAsset>
  modularEvidence: ModularEvidence[]
  teamRosterOverrides: Record<string, TeamProfile>
  resetEpoch: number
}> {
  let remote = defaultGlobalState()
  if (canUseFirestore()) {
    try {
      const snap = await getDoc(doc(getDb(), 'investigation', 'global'))
      if (snap.exists()) {
        remote = normalizeGlobal(snap.data() as GlobalInvestigationState)
      }
    } catch {
      /* keep defaults */
    }
  }

  let rosterFromCollection: Record<string, TeamProfile> = {}
  if (canUseFirestore()) {
    try {
      const snap = await getDocs(collection(getDb(), 'teamRoster'))
      snap.forEach((row) => {
        const data = row.data() as TeamProfile
        rosterFromCollection[row.id] = {
          id: String(data.id ?? row.id),
          name: String(data.name ?? row.id).trim() || row.id,
          slug: String(data.slug ?? row.id),
          members: Array.isArray(data.members)
            ? data.members.map((m) => normalizeTeamMemberRow(m))
            : [],
        }
      })
    } catch {
      /* collection may be blocked — global/local still apply */
    }
  }

  const roster = mergeRosterOverrideMaps(
    mergeRosterOverrideMaps(
      mergeRosterOverrideMaps(
        remote.teamRosterOverrides ?? {},
        current.teamRosterOverrides ?? {},
      ),
      readLocalRosterOverrides(),
    ),
    rosterFromCollection,
  )

  return {
    cctvMedia: mergeAssetMaps(remote.cctvMedia, current.cctvMedia),
    evidenceMedia: mergeAssetMaps(remote.evidenceMedia, current.evidenceMedia),
    modularEvidence: mergeModularEvidence(
      remote.modularEvidence,
      current.modularEvidence,
    ),
    teamRosterOverrides: rosterOverridesForGlobal(roster),
    resetEpoch: Math.max(remote.resetEpoch ?? 0, current.resetEpoch ?? 0),
  }
}

/**
 * Full investigation progress wipe for every unit.
 * Clears: team stages/searches/keys/submissions/pins, crises, support,
 * CCTV + evidence unlocks, endgame phases / last transmission.
 * Keeps uploaded CCTV/evidence media URL library, modular evidence defs,
 * and live team roster overrides (including member photos).
 * Does NOT delete Firebase Storage files or the teamRoster collection.
 */
export async function resetAllInvestigation(): Promise<void> {
  const current = await loadGlobalState()
  const durable = await loadDurableAssets(current)

  clearCrisisDismissFlags()
  clearEndgameLocalFlags()
  clearAllTeamLocalStorageKeys()

  const wiped: GlobalInvestigationState = {
    ...defaultGlobalState(),
    cctvMedia: durable.cctvMedia,
    evidenceMedia: durable.evidenceMedia,
    modularEvidence: durable.modularEvidence,
    teamRosterOverrides: durable.teamRosterOverrides,
    resetEpoch: durable.resetEpoch + 1,
    crisisSeq: 0,
    endgamePhase: 'idle',
    lastTransmissionAt: null,
    endgameStartedAt: null,
    endgameResolvedAt: null,
    endgameCompletedAt: null,
  }
  // awaitRemote: avoid silent Firestore failure leaving remote (and onSnapshot)
  // to rehydrate old progress over the local wipe.
  await saveGlobalState(wiped, {
    replace: true,
    crisis: true,
    awaitRemote: true,
    silent: true,
  })

  // Re-seed local roster cache from the preserved overrides (GLOBAL_KEY wipe
  // must not leave the admin Roster tab looking empty after reload).
  try {
    if (Object.keys(durable.teamRosterOverrides).length) {
      localStorage.setItem(
        'dd-roster-overrides',
        JSON.stringify(durable.teamRosterOverrides),
      )
    }
  } catch {
    /* quota — teamRoster collection / global mirror still hold photos */
  }

  const slugs = new Set<string>(TEAM_ROSTER.map((t) => t.slug))
  slugs.add('guest')
  if (canUseFirestore()) {
    try {
      const snap = await getDocs(collection(getDb(), 'investigationTeams'))
      for (const row of snap.docs) slugs.add(row.id)
    } catch {
      /* still reset roster slugs */
    }
  }
  for (const slug of slugs) {
    await saveTeamState(defaultTeamState(slug), {
      replace: true,
      awaitRemote: true,
    })
  }
  // Final sync pulse so other tabs reload to a clean app.
  broadcast(GLOBAL_KEY, { reset: true, crisis: true })
}

const LAST_TX_VIEWED_KEY = 'dd-last-transmission-viewed'
const LAST_TX_ALERT_KEY = 'dd-last-transmission-alert-dismissed'

export function clearEndgameLocalFlags() {
  try {
    sessionStorage.removeItem(LAST_TX_VIEWED_KEY)
    sessionStorage.removeItem(LAST_TX_ALERT_KEY)
    sessionStorage.removeItem('dd-last-transmission-token')
  } catch {
    /* ignore */
  }
}

export function isLastTransmissionViewedLocal(): boolean {
  try {
    return sessionStorage.getItem(LAST_TX_VIEWED_KEY) === '1'
  } catch {
    return false
  }
}

export function markLastTransmissionViewedLocal() {
  try {
    sessionStorage.setItem(LAST_TX_VIEWED_KEY, '1')
  } catch {
    /* ignore */
  }
}

export function isLastTransmissionAlertDismissedLocal(): boolean {
  try {
    return sessionStorage.getItem(LAST_TX_ALERT_KEY) === '1'
  } catch {
    return false
  }
}

export function markLastTransmissionAlertDismissedLocal() {
  try {
    sessionStorage.setItem(LAST_TX_ALERT_KEY, '1')
  } catch {
    /* ignore */
  }
}

/** Admin: recover LAST_TRANSMISSION.wav for all units. */
export async function triggerLastTransmission(): Promise<GlobalInvestigationState> {
  const global = await loadGlobalState()
  const at = new Date().toISOString()
  const next: GlobalInvestigationState = {
    ...global,
    status: 'active',
    crisisSeq: (global.crisisSeq ?? 0) + 1,
    endgamePhase: 'last_transmission',
    lastTransmissionAt: at,
    endgameStartedAt: null,
    endgameResolvedAt: null,
    endgameCompletedAt: null,
  }
  // Clear local dismiss so every unit sees the alert again on re-trigger.
  clearEndgameLocalFlags()
  await saveGlobalState(next, { crisis: true, awaitRemote: true })
  return next
}

/** Admin: flip all clients into AEGIS containment authorization. */
export async function triggerEndgame(): Promise<GlobalInvestigationState> {
  const global = await loadGlobalState()
  const at = new Date().toISOString()
  const next: GlobalInvestigationState = {
    ...global,
    status: 'active',
    crisisSeq: (global.crisisSeq ?? 0) + 1,
    endgamePhase: 'containment',
    endgameStartedAt: at,
    endgameResolvedAt: null,
    endgameCompletedAt: null,
  }
  await saveGlobalState(next, { crisis: true, awaitRemote: true })
  return next
}

/** Correct containment answers → shared finale cinematic for all clients. */
export async function resolveEndgameFinale(): Promise<GlobalInvestigationState> {
  const global = await loadGlobalState()
  if (
    global.endgamePhase === 'finale' ||
    global.endgamePhase === 'doomsday_complete'
  ) {
    return global
  }
  const at = new Date().toISOString()
  const next: GlobalInvestigationState = {
    ...global,
    crisisSeq: (global.crisisSeq ?? 0) + 1,
    endgamePhase: 'finale',
    endgameResolvedAt: at,
  }
  await saveGlobalState(next, { crisis: true, awaitRemote: true })
  return next
}

/** Finale blackout reached — or admin force-complete. */
export async function completeDoomsdayProtocol(): Promise<GlobalInvestigationState> {
  const global = await loadGlobalState()
  if (global.endgamePhase === 'doomsday_complete') return global
  const at = new Date().toISOString()
  const next: GlobalInvestigationState = {
    ...global,
    crisisSeq: (global.crisisSeq ?? 0) + 1,
    endgamePhase: 'doomsday_complete',
    endgameCompletedAt: at,
    endgameResolvedAt: global.endgameResolvedAt ?? at,
  }
  await saveGlobalState(next, { crisis: true, awaitRemote: true })
  return next
}

export async function resetTeam(teamSlug: string): Promise<void> {
  await saveTeamState(defaultTeamState(teamSlug), {
    replace: true,
    awaitRemote: true,
  })
}

export function isAdminAuthed(): boolean {
  return sessionStorage.getItem(ADMIN_SESSION) === '1'
}

export function setAdminAuthed(ok: boolean) {
  if (ok) sessionStorage.setItem(ADMIN_SESSION, '1')
  else sessionStorage.removeItem(ADMIN_SESSION)
}

export function checkAdminPassword(password: string): boolean {
  const expected =
    (import.meta.env.VITE_ADMIN_PASSWORD as string | undefined) ||
    'MFB-COMMAND'
  return password.trim() === expected
}

export async function patchGlobal(
  patch: Partial<GlobalInvestigationState>,
): Promise<GlobalInvestigationState> {
  const current = await loadGlobalState()
  const next = {
    ...current,
    ...patch,
    updatedAt: new Date().toISOString(),
  }
  await saveGlobalState(next)
  return next
}

export async function ensureGlobalDoc(): Promise<void> {
  if (!canUseFirestore()) return
  try {
    const ref = doc(getDb(), 'investigation', 'global')
    const snap = await getDoc(ref)
    if (!snap.exists()) {
      await setDoc(ref, defaultGlobalState())
    }
  } catch {
    // ignore
  }
}

export async function bumpTeamActivity(
  teamSlug: string,
  patch: Partial<TeamInvestigationState>,
): Promise<TeamInvestigationState> {
  const current = await loadTeamState(teamSlug)
  const next = {
    ...current,
    ...patch,
    lastActivity: new Date().toISOString(),
  }
  await saveTeamState(next)
  return next
}

export async function forceTeamStage(
  teamSlug: string,
  stage: StageId,
): Promise<void> {
  await bumpTeamActivity(teamSlug, { stage })
}

export async function setCaseStatus(status: CaseStatus): Promise<void> {
  await patchGlobal({ status })
}

export async function setGlobalStageFloor(stage: StageId): Promise<void> {
  await patchGlobal({ globalStageFloor: stage })
}

export async function toggleCctvUnlock(id: string, unlocked: boolean) {
  const g = await loadGlobalState()
  const set = new Set(g.unlockedCctv)
  if (unlocked) set.add(id)
  else set.delete(id)
  await patchGlobal({ unlockedCctv: Array.from(set) })
}

export async function setCctvMedia(
  slotId: string,
  media: CctvMediaAsset | null,
  unlock = true,
) {
  const g = await loadGlobalState()
  const cctvMedia = { ...(g.cctvMedia ?? {}) }
  if (media) cctvMedia[slotId] = media
  else delete cctvMedia[slotId]

  const unlocked = new Set(g.unlockedCctv)
  if (media && unlock) unlocked.add(slotId)
  if (!media) unlocked.delete(slotId)

  await patchGlobal({
    cctvMedia,
    unlockedCctv: Array.from(unlocked),
  })
}

export async function setEvidenceMedia(
  slotId: string,
  media: MediaAsset | null,
) {
  const g = await loadGlobalState()
  const evidenceMedia = { ...(g.evidenceMedia ?? {}) }
  if (media) evidenceMedia[slotId] = media
  else delete evidenceMedia[slotId]
  await patchGlobal({ evidenceMedia })
}

export async function toggleEvidenceUnlock(id: string, unlocked: boolean) {
  const g = await loadGlobalState()
  const set = new Set(g.unlockedEvidenceIds)
  if (unlocked) set.add(id)
  else set.delete(id)
  await patchGlobal({ unlockedEvidenceIds: Array.from(set) })
}

export async function upsertModularEvidence(item: ModularEvidence) {
  const g = await loadGlobalState()
  const others = g.modularEvidence.filter((e) => e.id !== item.id)
  await patchGlobal({ modularEvidence: [...others, item] })
}

export async function removeModularEvidence(id: string) {
  const g = await loadGlobalState()
  await patchGlobal({
    modularEvidence: g.modularEvidence.filter((e) => e.id !== id),
  })
}

export async function submitSupportRequest(input: {
  teamSlug: string
  teamName: string
  message: string
}): Promise<SupportRequest> {
  const message = input.message.trim()
  if (!message) throw new Error('Support message is required')
  const global = await loadGlobalState()
  const request: SupportRequest = {
    id: `support-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    teamSlug: input.teamSlug || 'unknown',
    teamName: input.teamName || input.teamSlug || 'Unknown unit',
    message,
    createdAt: new Date().toISOString(),
    status: 'open',
  }
  const existing = global.supportRequests ?? []
  await patchGlobal({
    supportRequests: [request, ...existing],
  })
  return request
}

export async function resolveSupportRequest(id: string): Promise<void> {
  const global = await loadGlobalState()
  const existing = global.supportRequests ?? []
  await patchGlobal({
    supportRequests: existing.map((r) =>
      r.id === id
        ? {
            ...r,
            status: 'resolved',
            resolvedAt: new Date().toISOString(),
          }
        : r,
    ),
  })
}
