import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import {
  checkTeamAccessKey,
  findTeamByName,
  findTeamBySlug,
  isTestAccount,
  mergeTeamProfile,
  type TeamProfile,
} from '../data/teams'
import {
  getDb,
  getFirebaseAuth,
  isFirebaseConfigured,
  slugifyTeamName,
  teamEmailFromSlug,
  useDemoAuth,
} from '../lib/firebase'
import {
  getTeamOverride,
  fetchTeamRosterOverride,
  subscribeRosterOverrides,
} from '../lib/rosterStore'

interface AuthContextValue {
  authenticated: boolean
  authorizing: boolean
  ready: boolean
  team: TeamProfile | null
  login: (teamName: string, password: string) => Promise<boolean>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

const SESSION_KEY = 'dd-team-slug'

function teamFromFirestoreData(
  slug: string,
  data: Record<string, unknown> | undefined,
  fallbackName: string,
): TeamProfile {
  const local = findTeamBySlug(slug)
  if (!data) {
    return (
      local ?? {
        id: slug,
        name: fallbackName,
        slug,
        members: [],
      }
    )
  }

  const membersRaw = Array.isArray(data.members) ? data.members : []
  const members = membersRaw.map((m, i) => {
    const row = (m ?? {}) as Record<string, unknown>
    const photo =
      String(row.photo ?? '').trim() || local?.members[i]?.photo || ''
    return {
      realName: String(row.realName ?? ''),
      agentName: String(row.agentName ?? 'Agent Unknown'),
      photo,
    }
  })

  return {
    id: String(data.id ?? slug),
    name: String(data.name ?? fallbackName),
    slug,
    members: members.length ? members : (local?.members ?? []),
  }
}

function withOverride(profile: TeamProfile, override?: TeamProfile): TeamProfile {
  return override ? mergeTeamProfile(profile, override) : profile
}

async function loadTeamProfile(
  slug: string,
  fallbackName: string,
): Promise<TeamProfile> {
  // Prefer live teamRoster (uploaded https portraits) over stale local cache.
  const override =
    (await fetchTeamRosterOverride(slug)) ?? getTeamOverride(slug)
  const local =
    findTeamBySlug(slug) ?? findTeamByName(fallbackName) ?? null

  if (useDemoAuth || !isFirebaseConfigured()) {
    const base =
      local ?? {
        id: slug,
        name: fallbackName,
        slug,
        members: [],
      }
    return withOverride(base, override)
  }

  try {
    const snap = await getDoc(doc(getDb(), 'teams', slug))
    if (snap.exists()) {
      const fromFs = teamFromFirestoreData(
        slug,
        snap.data() as Record<string, unknown>,
        fallbackName,
      )
      const base = fromFs.members.length ? fromFs : (local ?? fromFs)
      return withOverride(base, override)
    }
  } catch {
    // fall through to local
  }

  const base =
    local ?? {
      id: slug,
      name: fallbackName,
      slug,
      members: [],
    }
  return withOverride(base, override)
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authenticated, setAuthenticated] = useState(false)
  const [authorizing, setAuthorizing] = useState(false)
  const [ready, setReady] = useState(false)
  const [team, setTeam] = useState<TeamProfile | null>(null)
  const teamSlugRef = useRef<string | null>(null)

  // Live-apply admin roster edits to the signed-in unit without re-login.
  useEffect(() => {
    return subscribeRosterOverrides((overrides) => {
      const slug = teamSlugRef.current
      if (!slug) return
      setTeam((prev) => {
        if (!prev || prev.slug !== slug) return prev
        const base = findTeamBySlug(slug) ?? prev
        const next = withOverride(base, overrides[slug])
        if (
          next.name === prev.name &&
          next.members.length === prev.members.length &&
          next.members.every(
            (m, i) =>
              m.realName === prev.members[i]?.realName &&
              m.agentName === prev.members[i]?.agentName &&
              m.photo === prev.members[i]?.photo,
          )
        ) {
          return prev
        }
        return next
      })
    })
  }, [])

  useEffect(() => {
    if (useDemoAuth || !isFirebaseConfigured()) {
      const slug = sessionStorage.getItem(SESSION_KEY)
      if (slug) {
        teamSlugRef.current = slug
        void loadTeamProfile(slug, slug).then((profile) => {
          setTeam(profile)
          setAuthenticated(true)
          setReady(true)
        })
      } else {
        setReady(true)
      }
      return
    }

    const auth = getFirebaseAuth()
    const unsub = onAuthStateChanged(auth, (next) => {
      void (async () => {
        if (!next) {
          setAuthenticated(false)
          setTeam(null)
          teamSlugRef.current = null
          sessionStorage.removeItem(SESSION_KEY)
          setReady(true)
          return
        }
        const slug =
          sessionStorage.getItem(SESSION_KEY) ||
          next.email?.split('@')[0] ||
          'unknown'
        teamSlugRef.current = slug
        const profile = await loadTeamProfile(slug, slug)
        setTeam(profile)
        setAuthenticated(true)
        setReady(true)
      })()
    })
    return unsub
  }, [])

  const login = useCallback(async (teamName: string, password: string) => {
    setAuthorizing(true)
    try {
      const trimmed = teamName.trim()
      const local = findTeamByName(trimmed)
      const slug = local?.slug ?? slugifyTeamName(trimmed)

      if (isTestAccount(trimmed, password) && local) {
        await new Promise((r) => setTimeout(r, 400))
        const profile = await loadTeamProfile(slug, local.name)
        sessionStorage.setItem(SESSION_KEY, slug)
        teamSlugRef.current = slug
        setTeam(profile)
        setAuthenticated(true)
        return true
      }

      if (useDemoAuth || !isFirebaseConfigured()) {
        await new Promise((r) => setTimeout(r, 900))
        const ok = Boolean(local) && checkTeamAccessKey(trimmed, password)
        if (!ok) return false
        const profile = await loadTeamProfile(slug, local?.name ?? trimmed)
        sessionStorage.setItem(SESSION_KEY, slug)
        teamSlugRef.current = slug
        setTeam(profile)
        setAuthenticated(true)
        return true
      }

      const email = teamEmailFromSlug(slug)
      await signInWithEmailAndPassword(getFirebaseAuth(), email, password)
      const profile = await loadTeamProfile(slug, local?.name ?? trimmed)
      sessionStorage.setItem(SESSION_KEY, slug)
      teamSlugRef.current = slug
      setTeam(profile)
      setAuthenticated(true)
      return true
    } catch {
      return false
    } finally {
      setAuthorizing(false)
    }
  }, [])

  const logout = useCallback(async () => {
    sessionStorage.removeItem(SESSION_KEY)
    teamSlugRef.current = null
    setTeam(null)
    setAuthenticated(false)
    if (!useDemoAuth && isFirebaseConfigured()) {
      await signOut(getFirebaseAuth())
    }
  }, [])

  const value = useMemo(
    () => ({
      authenticated,
      authorizing,
      ready,
      team,
      login,
      logout,
    }),
    [authenticated, authorizing, ready, team, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
