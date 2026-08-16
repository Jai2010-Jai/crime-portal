import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  hasReachedStage,
  maxStage,
  type StageId,
} from '../data/investigation'
import { runSearch, type SearchOutcome } from '../lib/investigationEngine'
import {
  bumpTeamActivity,
  dismissCrisisForTeam,
  getGuestDismissedCrisisIds,
  loadTeamState,
  patchGlobal,
  subscribeGlobal,
  subscribeTeam,
  type ActiveCrisis,
  type GlobalInvestigationState,
  type TeamInvestigationState,
  defaultGlobalState,
  defaultTeamState,
} from '../lib/investigationStore'
import { CCTV_SLOTS } from '../data/investigation'
import { useAuth } from './AuthContext'

interface InvestigationContextValue {
  ready: boolean
  global: GlobalInvestigationState
  team: TeamInvestigationState
  effectiveStage: StageId
  activeCrisis: ActiveCrisis | null
  casePaused: boolean
  search: (query: string) => Promise<SearchOutcome>
  advanceTo: (stage: StageId) => Promise<void>
  markDecrypted: (fileId: string, keys?: string[]) => Promise<void>
  addDiscoveredKey: (key: string) => Promise<void>
  dismissCrisis: () => Promise<void>
  pinTimeline: (eventId: string) => Promise<void>
  unlockCctvFromFinalArchive: () => Promise<void>
  isEvidenceUnlocked: (evidenceId: string, tags?: string[]) => boolean
  isCctvUnlocked: (cctvId: string) => boolean
  hasCrisis: (id: string) => boolean
}

const InvestigationContext = createContext<InvestigationContextValue | null>(
  null,
)

export function InvestigationProvider({ children }: { children: ReactNode }) {
  const { team: authTeam, authenticated } = useAuth()
  const [ready, setReady] = useState(false)
  const [global, setGlobal] = useState<GlobalInvestigationState>(
    defaultGlobalState(),
  )
  const [team, setTeam] = useState<TeamInvestigationState>(
    defaultTeamState('guest'),
  )
  const [dismissTick, setDismissTick] = useState(0)

  const slug = authTeam?.slug ?? null

  useEffect(() => {
    const unsub = subscribeGlobal(setGlobal)
    return unsub
  }, [])

  useEffect(() => {
    if (!authenticated || !slug) {
      setTeam(defaultTeamState('guest'))
      setReady(true)
      return
    }
    setReady(false)
    const unsub = subscribeTeam(slug, (state) => {
      setTeam(state)
      setReady(true)
    })
    void loadTeamState(slug).then(setTeam)
    return unsub
  }, [authenticated, slug])

  const effectiveStage = useMemo(() => {
    // Team progresses via search; global floor can raise everyone after crises
    return maxStage(team.stage, global.globalStageFloor)
  }, [team.stage, global.globalStageFloor])

  const activeCrisis = useMemo(() => {
    const guestDismissed = getGuestDismissedCrisisIds()
    return (
      global.activeCrises.find((c) => {
        if (guestDismissed.includes(c.id)) return false
        if (slug && (c.dismissedBy ?? []).includes(slug)) return false
        return true
      }) ?? null
    )
  }, [global.activeCrises, slug, dismissTick])

  const advanceTo = useCallback(
    async (stage: StageId) => {
      if (!slug) return
      const next = maxStage(team.stage, stage)
      if (next === team.stage) return
      const updated = await bumpTeamActivity(slug, { stage: next })
      setTeam(updated)
    },
    [slug, team.stage],
  )

  const search = useCallback(
    async (query: string) => {
      const fired = global.crisisHistory
        .map((c) => c.id)
        .filter((id): id is import('../data/investigation').CrisisId =>
          ['crisis_laptop', 'crisis_call', 'crisis_smartwatch'].includes(id),
        )
      const outcome = runSearch(
        query,
        effectiveStage,
        global.modularEvidence,
        fired,
        team.unlockedSearchIds,
      )
      if (!slug) return outcome

      const patch: Partial<TeamInvestigationState> = {
        searchCount: team.searchCount + 1,
      }
      if (outcome.kind === 'hit' && outcome.record) {
        patch.unlockedSearchIds = Array.from(
          new Set([...team.unlockedSearchIds, outcome.record.id]),
        )
        if (outcome.advancesTo) {
          patch.stage = maxStage(team.stage, outcome.advancesTo)
        }
        if (outcome.record.id === 'SR-AEGIS-REF') {
          patch.discoveredKeys = Array.from(
            new Set([...team.discoveredKeys, 'AEGIS-408']),
          )
        }
        if (outcome.record.id === 'SR-7319') {
          patch.discoveredKeys = Array.from(
            new Set([
              ...(patch.discoveredKeys ?? team.discoveredKeys),
              '7319',
            ]),
          )
        }
        // After smartwatch TOD / AP-17 hits, nudge toward masked/final
        if (outcome.record.id === 'SR-TOD') {
          patch.stage = maxStage(patch.stage ?? team.stage, 'masked')
          patch.discoveredKeys = Array.from(
            new Set([
              ...(patch.discoveredKeys ?? team.discoveredKeys),
              '19:47:12',
            ]),
          )
        }
        if (outcome.record.id === 'SR-AP17') {
          patch.stage = maxStage(patch.stage ?? team.stage, 'final')
          patch.discoveredKeys = Array.from(
            new Set([
              ...(patch.discoveredKeys ?? team.discoveredKeys),
              'AP-17',
            ]),
          )
        }
      }
      const updated = await bumpTeamActivity(slug, patch)
      setTeam(updated)
      return outcome
    },
    [
      effectiveStage,
      global.modularEvidence,
      global.crisisHistory,
      slug,
      team.searchCount,
      team.unlockedSearchIds,
      team.discoveredKeys,
      team.stage,
    ],
  )

  const markDecrypted = useCallback(
    async (fileId: string, keys: string[] = []) => {
      if (!slug) return
      const updated = await bumpTeamActivity(slug, {
        decryptedFiles: Array.from(
          new Set([...team.decryptedFiles, fileId]),
        ),
        discoveredKeys: Array.from(
          new Set([...team.discoveredKeys, ...keys]),
        ),
      })
      setTeam(updated)
    },
    [slug, team.decryptedFiles, team.discoveredKeys],
  )

  const addDiscoveredKey = useCallback(
    async (key: string) => {
      if (!slug) return
      const updated = await bumpTeamActivity(slug, {
        discoveredKeys: Array.from(
          new Set([...team.discoveredKeys, key]),
        ),
      })
      setTeam(updated)
    },
    [slug, team.discoveredKeys],
  )

  const dismissCrisis = useCallback(async () => {
    if (!activeCrisis) return
    await dismissCrisisForTeam(activeCrisis.id, slug ?? 'guest')
    setDismissTick((n) => n + 1)
  }, [slug, activeCrisis])

  const pinTimeline = useCallback(
    async (eventId: string) => {
      if (!slug) return
      const updated = await bumpTeamActivity(slug, {
        timelinePins: Array.from(new Set([...team.timelinePins, eventId])),
      })
      setTeam(updated)
    },
    [slug, team.timelinePins],
  )

  const unlockCctvFromFinalArchive = useCallback(async () => {
    const ids = CCTV_SLOTS.map((s) => s.id)
    await patchGlobal({
      unlockedCctv: Array.from(new Set([...global.unlockedCctv, ...ids])),
    })
    if (slug) {
      const updated = await bumpTeamActivity(slug, {
        stage: maxStage(team.stage, 'cctv'),
        decryptedFiles: Array.from(
          new Set([...team.decryptedFiles, 'MFB_FINAL_ARCHIVE']),
        ),
      })
      setTeam(updated)
    }
  }, [global.unlockedCctv, slug, team.stage, team.decryptedFiles])

  const hasCrisis = useCallback(
    (id: string) => global.crisisHistory.some((c) => c.id === id),
    [global.crisisHistory],
  )

  const isEvidenceUnlocked = useCallback(
    (evidenceId: string, tags: string[] = []) => {
      if (global.unlockedEvidenceIds.includes(evidenceId)) return true

      // Progressive defaults: early hotel access available after location verify
      if (evidenceId === 'EV-001') {
        return hasReachedStage(effectiveStage, 'bank')
      }

      // Encrypted Aegis brief — after financial decrypt path or admin
      if (evidenceId === 'EV-ENC-01') {
        return (
          team.decryptedFiles.includes('AEGIS_FIN_408') ||
          hasReachedStage(effectiveStage, 'encrypted')
        )
      }

      // Device extracts require laptop crisis
      const deviceTags = ['whatsapp', 'cdr', 'browser', 'device', 'laptop']
      if (
        tags.some((t) => deviceTags.includes(t)) ||
        ['EV-002', 'EV-003', 'EV-004', 'EV-005', 'EV-006', 'EV-007', 'EV-008', 'EV-009'].includes(
          evidenceId,
        )
      ) {
        return hasCrisis('crisis_laptop')
      }

      // Default: unlocked once past qr / device pipeline
      return hasReachedStage(effectiveStage, 'device')
    },
    [global.unlockedEvidenceIds, effectiveStage, team.decryptedFiles, hasCrisis],
  )

  const isCctvUnlocked = useCallback(
    (cctvId: string) => {
      if (global.unlockedCctv.includes(cctvId)) return true
      return false
    },
    [global.unlockedCctv],
  )

  const value = useMemo(
    () => ({
      ready,
      global,
      team,
      effectiveStage,
      activeCrisis,
      casePaused: global.status === 'paused',
      search,
      advanceTo,
      markDecrypted,
      addDiscoveredKey,
      dismissCrisis,
      pinTimeline,
      unlockCctvFromFinalArchive,
      isEvidenceUnlocked,
      isCctvUnlocked,
      hasCrisis,
    }),
    [
      ready,
      global,
      team,
      effectiveStage,
      activeCrisis,
      search,
      advanceTo,
      markDecrypted,
      addDiscoveredKey,
      dismissCrisis,
      pinTimeline,
      unlockCctvFromFinalArchive,
      isEvidenceUnlocked,
      isCctvUnlocked,
      hasCrisis,
    ],
  )

  return (
    <InvestigationContext.Provider value={value}>
      {children}
    </InvestigationContext.Provider>
  )
}

export function useInvestigation() {
  const ctx = useContext(InvestigationContext)
  if (!ctx) {
    throw new Error('useInvestigation must be used within InvestigationProvider')
  }
  return ctx
}
