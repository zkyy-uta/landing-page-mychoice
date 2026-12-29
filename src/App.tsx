import { useEffect } from 'react'
import { BrowserRouter, Navigate, Routes, Route, useLocation } from 'react-router-dom'
import { Home } from '@/pages/Home'
import { FAQContact } from '@/pages/FAQContact'
import { HowItWorks } from '@/pages/HowItWorks'
import { Features } from '@/pages/Features'
import { Explore } from '@/pages/Explore'
import { About } from '@/pages/About'
import { Login } from '@/pages/Login'
import { ChobbyChat } from '@/components/chobby/ChobbyChat'
import { AdminRoot } from '@/admin/AdminRoot'
import { RequireAdmin } from '@/admin/AdminShell'
import { AdminLogin } from '@/admin/pages/AdminLogin'
import { AdminOverview } from '@/admin/pages/AdminOverview'
import { AdminUsers } from '@/admin/pages/AdminUsers'
import { AdminCatalogue } from '@/admin/pages/AdminCatalogue'
import { AdminReports } from '@/admin/pages/AdminReports'
import { AdminNotifications } from '@/admin/pages/AdminNotifications'
import { AdminSettings } from '@/admin/pages/AdminSettings'
import { usePageMotion } from '@/hooks/usePageMotion'
import { WaveBackground } from '@/components/wave'
import { WaveErrorBoundary } from '@/components/wave'
import { WaveLayerTest } from '@/components/wave/WaveLayerTest'

/** Every navigation starts at the top of the new page instead of keeping the previous scroll. */
function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
  }, [pathname])

  return null
}

/** Applies the GSAP scroll motion again for each new page. */
function RouteMotion() {
  const { pathname } = useLocation()
  usePageMotion(pathname)
  return null
}

/** The public support widget stays out of the admin console. */
function SupportWidget() {
  const { pathname } = useLocation()
  if (pathname.startsWith('/admin')) return null
  return <ChobbyChat />
}

function App() {
  return (
    <BrowserRouter>
      <WaveErrorBoundary>
        <WaveBackground />
      </WaveErrorBoundary>
      {/* Content wrapper sits above the wave background. */}
      <div className="relative z-[1]">
        <ScrollToTop />
        <RouteMotion />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/features" element={<Features />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/about" element={<About />} />
          <Route path="/faq" element={<FAQContact />} />
          <Route path="/login" element={<Login />} />
          
          {/* Temporary test route for wave animation verification */}
          <Route path="/wave-test" element={<WaveLayerTest />} />

          {/* Old pages that now live inside Explore or the FAQ. */}
          <Route path="/dashboard/*" element={<Navigate to="/explore" replace />} />
          <Route path="/pricing" element={<Navigate to="/faq" replace />} />

          <Route path="/admin" element={<AdminRoot />}>
            <Route path="login" element={<AdminLogin />} />
            <Route element={<RequireAdmin />}>
              <Route index element={<AdminOverview />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="catalogue" element={<AdminCatalogue />} />
              <Route path="reports" element={<AdminReports />} />
              <Route path="notifications" element={<AdminNotifications />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>
          </Route>
        </Routes>
        <SupportWidget />
      </div>
    </BrowserRouter>
  )
}

export default App
