import {
  doc,
  getDoc,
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
import { TEAM_ROSTER } from '../data/teams'
import { getDb, isFirebaseConfigured, useDemoAuth } from './firebase'

const GLOBAL_KEY = 'dd-investigation-global'
const TEAM_PREFIX = 'dd-investigation-team:'
const ADMIN_SESSION = 'dd-admin-authed'
const CHANNEL = 'dd-investigation-bus'
const CRISIS_CHANNEL = 'dd-crisis-alert'
const GUEST_DISMISS_KEY = 'dd-crisis-dismissed-guest'

export type CaseStatus = 'idle' | 'active' | 'paused'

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
  modularEvidence: ModularEvidence[]
  activeCrises: ActiveCrisis[]
  crisisHistory: ActiveCrisis[]
  updatedAt: string
  /** Bumps on every crisis so clients can detect instantly */
  crisisSeq?: number
}

export interface TeamInvestigationState {
  teamSlug: string
  stage: StageId
  unlockedSearchIds: string[]
  decryptedFiles: string[]
  discoveredKeys: string[]
  timelinePins: string[]
  lastActivity: string
  searchCount: number
  submission?: {
    killerId: string
    when: string
    where: string
    motive: string
    evidence: string
    verified: boolean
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
    modularEvidence: [],
    activeCrises: [],
    crisisHistory: [],
    updatedAt: new Date().toISOString(),
    crisisSeq: 0,
  }
}

export function defaultTeamState(teamSlug: string): TeamInvestigationState {
  return {
    teamSlug,
    stage: 'location',
    unlockedSearchIds: [],
    decryptedFiles: [],
    discoveredKeys: [],
    timelinePins: [],
    lastActivity: new Date().toISOString(),
    searchCount: 0,
  }
}

function canUseFirestore(): boolean {
  return isFirebaseConfigured() && !useDemoAuth
}

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return { ...fallback, ...JSON.parse(raw) } as T
  } catch {
    return fallback
  }
}

function broadcast(key: string, extra?: Record<string, unknown>) {
  const payload = { type: 'sync', key, at: Date.now(), ...extra }
  try {
    const bc = new BroadcastChannel(CHANNEL)
    bc.postMessage(payload)
    bc.close()
  } catch {
    window.dispatchEvent(new CustomEvent(CHANNEL, { detail: payload }))
  }
  if (key === GLOBAL_KEY || extra?.crisis) {
    try {
      const crisisBc = new BroadcastChannel(CRISIS_CHANNEL)
      crisisBc.postMessage(payload)
      crisisBc.close()
    } catch {
      window.dispatchEvent(new CustomEvent(CRISIS_CHANNEL, { detail: payload }))
    }
  }
}

function writeLocal<T>(key: string, value: T, extra?: Record<string, unknown>) {
  localStorage.setItem(key, JSON.stringify(value))
  broadcast(key, extra)
}

export async function loadGlobalState(): Promise<GlobalInvestigationState> {
  const fallback = defaultGlobalState()
  const local = readLocal(GLOBAL_KEY, fallback)

  if (!canUseFirestore()) return local

  try {
    const snap = await getDoc(doc(getDb(), 'investigation', 'global'))
    if (!snap.exists()) return local
    const remote = { ...fallback, ...(snap.data() as GlobalInvestigationState) }
    // Prefer whichever is newer so admin local writes aren't lost
    if (
      remote.updatedAt &&
      local.updatedAt &&
      Date.parse(local.updatedAt) > Date.parse(remote.updatedAt)
    ) {
      return local
    }
    return remote
  } catch {
    return local
  }
}

export async function saveGlobalState(
  state: GlobalInvestigationState,
  opts?: { crisis?: boolean },
): Promise<void> {
  const next = { ...state, updatedAt: new Date().toISOString() }
  // Always write local first so UI updates instantly on this device / same-origin tabs
  writeLocal(GLOBAL_KEY, next, { crisis: opts?.crisis === true })

  if (!canUseFirestore()) return
  // Non-blocking remote sync — never stall admin / crisis buttons
  void setDoc(doc(getDb(), 'investigation', 'global'), next, { merge: true }).catch(
    (err) => {
      console.warn(
        '[MFB] Firestore global write failed — local/broadcast still applied.',
        err,
      )
    },
  )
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
): Promise<void> {
  const next = { ...state, lastActivity: new Date().toISOString() }
  writeLocal(TEAM_PREFIX + state.teamSlug, next)
  if (!canUseFirestore()) return
  void setDoc(doc(getDb(), 'investigationTeams', state.teamSlug), next, {
    merge: true,
  }).catch((err) => {
    console.warn('[MFB] Firestore team write failed — local still applied.', err)
  })
}

function attachLocalListeners(
  onChange: () => void,
): () => void {
  let bc: BroadcastChannel | null = null
  let crisisBc: BroadcastChannel | null = null
  try {
    bc = new BroadcastChannel(CHANNEL)
    bc.onmessage = () => onChange()
  } catch {
    window.addEventListener(CHANNEL, onChange)
  }
  try {
    crisisBc = new BroadcastChannel(CRISIS_CHANNEL)
    crisisBc.onmessage = () => onChange()
  } catch {
    window.addEventListener(CRISIS_CHANNEL, onChange)
  }
  window.addEventListener('storage', onChange)
  const poll = window.setInterval(onChange, 1500)
  return () => {
    bc?.close()
    crisisBc?.close()
    window.removeEventListener(CHANNEL, onChange)
    window.removeEventListener(CRISIS_CHANNEL, onChange)
    window.removeEventListener('storage', onChange)
    window.clearInterval(poll)
  }
}

export function subscribeGlobal(
  onChange: (state: GlobalInvestigationState) => void,
): Unsubscribe {
  const fallback = defaultGlobalState()
  const emitLocal = () => onChange(readLocal(GLOBAL_KEY, fallback))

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
        const remote = {
          ...fallback,
          ...(snap.data() as GlobalInvestigationState),
        }
        // Mirror remote into local so other tabs stay hot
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
  const stopLocal = attachLocalListeners(emitLocal)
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
    actionUrl: def.actionUrl,
    actionLabel: def.actionLabel,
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
  }
  await saveGlobalState(next, { crisis: true })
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
  }
  await saveGlobalState(next, { crisis: true })
  return crisis
}

export async function dismissCrisisForTeam(
  crisisId: string,
  teamSlug: string,
): Promise<void> {
  if (!teamSlug || teamSlug === 'guest') {
    const raw = sessionStorage.getItem(GUEST_DISMISS_KEY)
    const list: string[] = raw ? (JSON.parse(raw) as string[]) : []
    sessionStorage.setItem(
      GUEST_DISMISS_KEY,
      JSON.stringify(Array.from(new Set([...list, crisisId]))),
    )
    broadcast(GLOBAL_KEY, { crisis: true })
    return
  }

  const global = await loadGlobalState()
  const nextActive = global.activeCrises.map((c) => {
    if (c.id !== crisisId) return c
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

export async function resetAllInvestigation(): Promise<void> {
  sessionStorage.removeItem(GUEST_DISMISS_KEY)
  await saveGlobalState(defaultGlobalState())
  for (const team of TEAM_ROSTER) {
    await saveTeamState(defaultTeamState(team.slug))
  }
}

export async function resetTeam(teamSlug: string): Promise<void> {
  await saveTeamState(defaultTeamState(teamSlug))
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
