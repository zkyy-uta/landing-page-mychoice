import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, User, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import myChoiceLogo from '@/assets/mychoice-logo.png'
import { trackEvent } from '@/lib/metrics'
import { ThemeToggle } from '@/components/theme/ThemeToggle'

const links = [
  { name: 'Home', href: '/' },
  { name: 'Explore', href: '/explore' },
  { name: 'Features', href: '/features' },
  { name: 'How It Works', href: '/how-it-works' },
  { name: 'About', href: '/about' },
  { name: 'FAQ', href: '/faq' },
]

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  const isActive = (href: string) =>
    location.pathname === href || (href !== '/' && location.pathname.startsWith(href))

  // The bar turns into a floating glass capsule after a short scroll.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setIsOpen(false)
  }, [location.pathname])

  return (
    <header
      className={cn(
        'sticky top-0 z-[60] h-[78px] w-full border-b transition-all duration-500',
        scrolled
          ? 'border-transparent bg-transparent pt-[8px]'
          : 'border-white/60 bg-white/65 shadow-[0_10px_30px_-26px_rgba(76,29,149,0.35)] backdrop-blur-xl'
      )}
    >
      <div
        className={cn(
          'mx-auto flex w-full items-center justify-between transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
          scrolled
            ? 'h-[60px] max-w-[1140px] rounded-full border border-white/70 bg-white/65 px-5 shadow-[0_20px_50px_-24px_rgba(76,29,149,0.4)] ring-1 ring-[#e7d9fb]/70 backdrop-blur-2xl md:px-6'
            : 'h-[77px] max-w-[1180px] border border-transparent bg-transparent px-6 md:px-8'
        )}
      >
        {/* Logo */}
        <Link to="/" className="flex shrink-0 items-center transition-transform duration-200 hover:scale-[1.03]">
          <img src={myChoiceLogo} alt="MyChoice" className="h-[34px] w-auto dark:brightness-125" />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-7 lg:flex xl:gap-8">
          {links.map((link) => (
            <Link
              key={link.name}
              to={link.href}
              className={cn(
                'relative text-[14.5px] transition-colors after:absolute after:-bottom-1.5 after:left-0 after:h-[2px] after:rounded-full after:bg-primary after:transition-all after:duration-300',
                isActive(link.href)
                  ? 'font-semibold text-ink after:w-full'
                  : 'text-muted after:w-0 hover:text-ink hover:after:w-full'
              )}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-4 lg:flex">
          <ThemeToggle />
          <Link
            to="/login"
            className="text-[14px] font-medium text-muted transition-colors hover:text-ink"
          >
            Log In
          </Link>
          <Link
            to="/explore"
            onClick={() => void trackEvent('navbar_get_started_click', { location: 'desktop' })}
            className="btn-interactive rounded-full bg-primary px-6 py-2.5 text-[14px] font-semibold text-white shadow-md shadow-primary/25 hover:bg-primary-deep hover:shadow-lg hover:shadow-primary/35"
          >
            Try MyChoice
          </Link>
          <Link
            to="/login"
            aria-label="Account"
            className="flex h-[36px] w-[36px] items-center justify-center rounded-full bg-[#2b1b3d] text-white transition-all duration-200 hover:scale-105 hover:bg-[#3b2653] active:scale-95"
          >
            <User className="h-[15px] w-[15px]" />
          </Link>
        </div>

        {/* Mobile actions */}
        <div className="flex items-center gap-1.5 lg:hidden">
          <ThemeToggle className="h-8 w-8" />
          <button
            onClick={() => setIsOpen((o) => !o)}
            className="rounded-lg p-1.5 text-muted transition-colors hover:bg-primary-soft/60 hover:text-primary active:scale-95"
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="absolute inset-x-4 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-white/70 bg-white/95 p-2 shadow-[0_24px_60px_-28px_rgba(76,29,149,0.5)] backdrop-blur-2xl lg:hidden">
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  'rounded-lg px-3 py-2.5 text-[14.5px] font-medium transition-colors',
                  isActive(link.href)
                    ? 'bg-primary-soft text-primary'
                    : 'text-muted hover:bg-[#faf7fe] hover:text-ink'
                )}
              >
                {link.name}
              </Link>
            ))}
            <div className="mt-2 flex gap-2 border-t border-[#f4eefb] pt-2">
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="flex-1 rounded-xl border border-line py-2.5 text-center text-[14px] font-medium text-ink active:scale-[0.97]"
              >
                Log In
              </Link>
              <Link
                to="/explore"
                onClick={() => {
                  setIsOpen(false)
                  void trackEvent('navbar_get_started_click', { location: 'mobile' })
                }}
                className="flex-1 rounded-xl bg-primary py-2.5 text-center text-[14px] font-semibold text-white active:scale-[0.97]"
              >
                Try MyChoice
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
