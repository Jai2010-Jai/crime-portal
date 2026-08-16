import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Atmosphere } from './components/Atmosphere'
import { CrisisOverlay } from './components/CrisisOverlay'
import { Layout } from './components/Layout'
import { AuthProvider, useAuth } from './context/AuthContext'
import { InvestigationProvider } from './context/InvestigationContext'
import { Admin } from './pages/Admin'
import { Communications } from './pages/Communications'
import { CrisisFeed } from './pages/CrisisFeed'
import { Dashboard } from './pages/Dashboard'
import { Evidence } from './pages/Evidence'
import { Forensics } from './pages/Forensics'
import { Login } from './pages/Login'
import { SearchTerminal } from './pages/SearchTerminal'
import { SecurePortal } from './pages/SecurePortal'
import { Submission } from './pages/Submission'
import { Suspects } from './pages/Suspects'
import { Timeline } from './pages/Timeline'
import { Welcome } from './pages/Welcome'
import type { ReactNode } from 'react'

function RequireAuth({ children }: { children: ReactNode }) {
  const { authenticated, ready } = useAuth()
  if (!ready) return null
  if (!authenticated) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <InvestigationProvider>
        <BrowserRouter>
          <Atmosphere />
          {/* Global crisis overlay — every route, every screen */}
          <CrisisOverlay />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/admin" element={<Admin />} />
            <Route
              path="/welcome"
              element={
                <RequireAuth>
                  <Welcome />
                </RequireAuth>
              }
            />
            <Route
              path="/"
              element={
                <RequireAuth>
                  <Layout />
                </RequireAuth>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="search" element={<SearchTerminal />} />
              <Route path="portal" element={<SecurePortal />} />
              <Route path="evidence" element={<Evidence />} />
              <Route path="suspects" element={<Suspects />} />
              <Route path="communications" element={<Communications />} />
              <Route path="timeline" element={<Timeline />} />
              <Route path="forensics" element={<Forensics />} />
              <Route path="crisis" element={<CrisisFeed />} />
              <Route path="submit" element={<Submission />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </InvestigationProvider>
    </AuthProvider>
  )
}
