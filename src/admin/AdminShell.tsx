import { useEffect, useRef, useState, type Ref } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  Boxes,
  ChevronsUpDown,
  ExternalLink,
  LayoutGrid,
  LifeBuoy,
  LogOut,
  MessageSquare,
  Menu,
  Search,
  Settings2,
  Users,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAdminAuth } from './AdminAuth'
import { AdminLogin } from './pages/AdminLogin'
import { loadNotifications, useReadNotifications } from './notifications'
import { useAsyncData } from './useAsync'
import { ThemeToggle } from '@/components/theme/ThemeToggle'

const navItems = [
  { key: 'overview', label: 'Overview', href: '/admin', icon: LayoutGrid, end: true },
  { key: 'users', label: 'User Management', href: '/admin/users', icon: Users },
  { key: 'catalogue', label: 'Catalogue & Criteria', href: '/admin/catalogue', icon: Boxes },
  { key: 'reports', label: 'Reports & Feedback', href: '/admin/reports', icon: MessageSquare },
  { key: 'notifications', label: 'Notifications', href: '/admin/notifications', icon: Bell },
  { key: 'settings', label: 'System Settings', href: '/admin/settings', icon: Settings2 },
]

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { data: notifications } = useAsyncData(loadNotifications)
  const { readIds } = useReadNotifications()
  const unreadCount = (notifications ?? []).filter((item) => !readIds.includes(item.id)).length

  return (
    <div className="flex h-full flex-col bg-white/70 backdrop-blur-2xl">
      <div className="flex items-center gap-2.5 px-5 pb-5 pt-5">
        <Link to="/" className="flex items-center gap-2.5">
          <img src="/favicon.png" alt="" className="h-8 w-8 rounded-[10px] bg-white/95 p-0.5 ring-1 ring-white/70" />
          <span className="leading-tight">
            <span className="block text-[14.5px] font-semibold tracking-[-0.01em] text-[#171021]">MyChoice</span>
            <span className="block text-[8.5px] font-bold uppercase tracking-[0.22em] text-[#a99fbb]">Admin Core</span>
          </span>
        </Link>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3">
        {navItems.map((item) => (
          <NavLink
            key={item.key}
            to={item.href}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2.5 rounded-[10px] px-3 py-[9px] text-[12.5px] font-medium transition-colors',
                isActive
                  ? 'bg-gradient-to-r from-[#7c3aed] to-[#6127c7] text-white shadow-[0_10px_22px_-14px_rgba(97,39,199,0.95)]'
                  : 'text-[#5f5769] hover:bg-[#f8f4ff] hover:text-[#4a1fa8]'
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className="h-[15px] w-[15px]" strokeWidth={2} />
                <span className="truncate">{item.label}</span>
                {item.key === 'notifications' && unreadCount > 0 ? (
                  <span
                    className={cn(
                      'ml-auto rounded-full px-1.5 py-0.5 text-[9.5px] font-bold',
                      isActive ? 'bg-white/25 text-white' : 'bg-[#f1e9fe] text-[#6b28d9]'
                    )}
                  >
                    {unreadCount}
                  </span>
                ) : null}
              </>
            )}
          </NavLink>
        ))}

        <div className="mt-auto pb-4">
          <div className="rounded-[12px] border border-white/70 bg-white/70 px-3 py-3 backdrop-blur-md">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#8d84a0]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" /> Active
              </span>
              <span className="text-[9px] font-semibold text-[#a99fbb]">v2.4</span>
            </div>
            <p className="mt-1.5 text-[11.5px] font-semibold text-[#2b2138]">SAW Engine Online</p>
            <p className="text-[10.5px] text-[#8d84a0]">99.98% Model Health</p>
          </div>

          <div className="mt-3 flex items-center justify-between px-1">
            <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#b3aac2]">Quick actions</span>
            <div className="flex items-center gap-1">
              <a
                href="/"
                target="_blank"
                rel="noreferrer"
                aria-label="Open public site"
                className="flex h-6 w-6 items-center justify-center rounded-md text-[#9a90ac] hover:bg-[#f4efff] hover:text-[#6d34d9]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <Link
                to="/faq"
                aria-label="Support"
                className="flex h-6 w-6 items-center justify-center rounded-md text-[#9a90ac] hover:bg-[#f4efff] hover:text-[#6d34d9]"
              >
                <LifeBuoy className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </div>
  )
}

function Topbar({
  onOpenMenu,
  menuButtonRef,
}: {
  onOpenMenu: () => void
  menuButtonRef: Ref<HTMLButtonElement>
}) {
  const { profile, signOut } = useAdminAuth()
  const { data: notifications } = useAsyncData(loadNotifications)
  const { readIds } = useReadNotifications()
  const unreadCount = (notifications ?? []).filter((item) => !readIds.includes(item.id)).length
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (!menuOpen) return
    const close = () => setMenuOpen(false)
    window.addEventListener('click', close)
    return () => window.removeEventListener('click', close)
  }, [menuOpen])

  return (
    <header className="sticky top-0 z-40 border-b border-white/60 bg-white/65 shadow-[0_10px_30px_-26px_rgba(76,29,149,0.35)] backdrop-blur-xl">
      <div className="flex h-[60px] items-center gap-3 px-4 sm:px-6">
        <button
          ref={menuButtonRef}
          onClick={onOpenMenu}
          aria-label="Open navigation"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6b6279] hover:bg-[#f6f1ff] lg:hidden"
        >
          <Menu className="h-4.5 w-4.5" />
        </button>

        <div className="hidden items-center gap-2 text-[12px] sm:flex">
          <Link to="/admin" className="font-medium text-[#3d3448] hover:text-[#6d34d9]">
            Admin Portal
          </Link>
          <span className="text-[#c9c0d6]">/</span>
          <span className="rounded-full bg-[#f3ecfe] px-2.5 py-1 text-[10.5px] font-semibold text-[#6b28d9]">
            Production Console
          </span>
        </div>

        <form
          className="ml-2 hidden w-full max-w-[320px] items-center gap-2 rounded-[10px] border border-white/70 bg-white/70 px-3 backdrop-blur-md md:flex"
          onSubmit={(event) => {
            event.preventDefault()
            navigate(`/admin/users${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`)
          }}
        >
          <Search className="h-3.5 w-3.5 text-[#a99fbb]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search users, criteria, models…"
            className="h-9 w-full bg-transparent text-[11.5px] text-[#2b2138] placeholder:text-[#a99fbb] focus:outline-none"
          />
        </form>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 pl-2">
          <ThemeToggle className="h-8 w-8" />

          <Link
            to="/admin/notifications"
            aria-label="Notifications"
            className="relative flex h-8 w-8 items-center justify-center rounded-lg text-[#6b6279] hover:bg-[#f6f1ff]"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 ? (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#e0455c] px-1 text-[8.5px] font-bold text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            ) : null}
          </Link>

          <div className="mx-1 hidden h-6 w-px bg-[#eee7f7] sm:block" />

          <div className="relative">
            <button
              onClick={(event) => {
                event.stopPropagation()
                setMenuOpen((open) => !open)
              }}
              className="flex items-center gap-2 rounded-[10px] px-1.5 py-1 hover:bg-[#f8f4ff]"
            >
              <span className="hidden text-right leading-tight sm:block">
                <span className="block text-[11.5px] font-semibold text-[#2b2138]">
                  {profile?.full_name ?? profile?.email?.split('@')[0] ?? 'Admin'}
                </span>
                <span className="block text-[9.5px] text-[#9a90ac]">Superuser</span>
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#6d34d9] text-[11.5px] font-semibold text-white">
                {(profile?.full_name ?? 'A').charAt(0).toUpperCase()}
              </span>
              <ChevronsUpDown className="hidden h-3 w-3 text-[#a99fbb] sm:block" />
            </button>

            {menuOpen ? (
              <div className="absolute right-0 top-11 w-56 rounded-[14px] border border-white/70 bg-white/90 p-1.5 shadow-[0_18px_38px_-22px_rgba(28,15,46,0.45)] backdrop-blur-2xl">
                <div className="px-2.5 py-2">
                  <p className="truncate text-[12px] font-semibold text-[#2b2138]">{profile?.email}</p>
                  <p className="text-[10.5px] text-[#9a90ac]">Administrator</p>
                </div>
                <Link
                  to="/admin/settings"
                  className="flex items-center gap-2 rounded-[9px] px-2.5 py-2 text-[12px] text-[#4d445c] hover:bg-[#f8f4ff]"
                >
                  <Settings2 className="h-3.5 w-3.5" /> System settings
                </Link>
                <button
                  onClick={() => void signOut()}
                  className="flex w-full items-center gap-2 rounded-[9px] px-2.5 py-2 text-left text-[12px] text-[#b02a3c] hover:bg-[#fdf3f4]"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign out
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  )
}

export function RequireAdmin() {
  const { loading, profile, isAdmin, sessionExpired } = useAdminAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#f3ebfe] via-[#faf6ff] to-[#efe4ff] dark:bg-none">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-[#ded3f2] border-t-[#6d34d9]" />
      </div>
    )
  }

  // Only administrators may hold a session in the console; anyone else is
  // signed out by AdminAuth and sent back to the login screen.
  if (!profile || !isAdmin) {
    // Idle timeout: cover the whole console with the login screen. The
    // dashboard is not rendered at all, so nothing behind it stays visible.
    if (sessionExpired) {
      return (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#f7f1ff] dark:bg-[#0f0a24]">
          <AdminLogin from={`${location.pathname}${location.search}`} />
        </div>
      )
    }
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  }

  return <AdminShell />
}

function IdleWarningDialog({
  onStay,
  onSignOut,
}: {
  onStay: () => void
  onSignOut: () => void
}) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onStay()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onStay])

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#171021]/45 p-4 backdrop-blur-md">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="idle-warning-title"
        aria-describedby="idle-warning-description"
        className="w-full max-w-[380px] rounded-[16px] border border-white/70 bg-white/95 p-5 shadow-[0_24px_60px_-24px_rgba(28,15,46,0.55)] backdrop-blur-2xl"
      >
        <h2 id="idle-warning-title" className="text-[15px] font-semibold text-[#171021]">
          Your session will end soon
        </h2>
        <p id="idle-warning-description" className="mt-2 text-[12px] leading-relaxed text-[#5f5769]">
          You have been idle for a while. You will be signed out in about one minute. Stay signed
          in to keep any unsaved changes.
        </p>
        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onSignOut}
            className="rounded-[10px] px-3.5 py-2 text-[12px] font-semibold text-[#b02a3c] hover:bg-[#fdf3f4]"
          >
            Sign out now
          </button>
          <button
            type="button"
            onClick={onStay}
            autoFocus
            className="rounded-[10px] bg-gradient-to-r from-[#7c3aed] to-[#6127c7] px-3.5 py-2 text-[12px] font-semibold text-white shadow-[0_10px_22px_-14px_rgba(97,39,199,0.95)] hover:brightness-105"
          >
            Stay signed in
          </button>
        </div>
      </div>
    </div>
  )
}

function AdminShell() {
  const { idleWarning, staySignedIn, signOut } = useAdminAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const drawerRef = useRef<HTMLDivElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  // While the drawer is open: focus starts on the close button, Tab and
  // Shift+Tab wrap inside the drawer, and Escape closes it. On close, focus
  // goes back to the menu button.
  useEffect(() => {
    if (!mobileOpen) return
    const panel = drawerRef.current
    if (!panel) return

    const focusable = () =>
      Array.from(panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'))

    focusable()[0]?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setMobileOpen(false)
        return
      }
      if (event.key !== 'Tab') return

      const items = focusable()
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      menuButtonRef.current?.focus()
    }
  }, [mobileOpen])

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f3ebfe] via-[#faf6ff] to-[#efe4ff] dark:bg-none">
      <aside className="fixed inset-y-0 left-0 hidden w-[238px] border-r border-white/60 shadow-[8px_0_30px_-26px_rgba(76,29,149,0.35)] lg:block">
        <SidebarContent />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="absolute inset-0 bg-[#171021]/45 backdrop-blur-md" onClick={() => setMobileOpen(false)} />
          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Admin navigation"
            className="absolute inset-y-0 left-0 w-[260px] border-r border-white/60 bg-white/90 shadow-xl backdrop-blur-2xl"
          >
            <button
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              className="absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-lg text-[#6b6279] hover:bg-[#f6f1ff]"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      ) : null}

      <div className="lg:pl-[238px]">
        <Topbar onOpenMenu={() => setMobileOpen(true)} menuButtonRef={menuButtonRef} />
        <main className="mx-auto w-full max-w-[1220px] px-4 py-6 sm:px-6">
          <Outlet />
        </main>
      </div>

      {idleWarning ? (
        <IdleWarningDialog onStay={staySignedIn} onSignOut={() => void signOut()} />
      ) : null}
    </div>
  )
}
