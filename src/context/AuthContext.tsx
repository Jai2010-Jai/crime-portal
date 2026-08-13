import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

interface AuthContextValue {
  authenticated: boolean
  authorizing: boolean
  login: (teamName: string, password: string) => Promise<boolean>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

const VALID_TEAM = 'UNIT-07'
const VALID_PASSWORD = 'TRACE-2026'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authenticated, setAuthenticated] = useState(() => {
    return sessionStorage.getItem('dd-auth') === '1'
  })
  const [authorizing, setAuthorizing] = useState(false)

  const login = useCallback(async (teamName: string, password: string) => {
    setAuthorizing(true)
    await new Promise((r) => setTimeout(r, 1400))
    const ok =
      teamName.trim().toUpperCase() === VALID_TEAM &&
      password.trim().toUpperCase() === VALID_PASSWORD
    if (ok) {
      sessionStorage.setItem('dd-auth', '1')
      setAuthenticated(true)
    }
    setAuthorizing(false)
    return ok
  }, [])

  const logout = useCallback(() => {
    sessionStorage.removeItem('dd-auth')
    setAuthenticated(false)
  }, [])

  const value = useMemo(
    () => ({ authenticated, authorizing, login, logout }),
    [authenticated, authorizing, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

export const AUTH_HINT = {
  team: VALID_TEAM,
  password: VALID_PASSWORD,
}
