import { Moon, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useTheme } from '@/lib/theme'

/** Turns dark mode on or off. Light mode is the default theme. */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme()
  const dark = theme === 'dark'
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode'

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={cn(
        'btn-interactive inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#ffffff]/80 bg-white/60 text-ink shadow-[0_8px_20px_-14px_rgba(76,29,149,0.5)] backdrop-blur-md hover:bg-white/85 dark:border-white/15 dark:bg-white/10 dark:text-ink dark:hover:bg-white/20',
        className
      )}
    >
      {dark ? <Sun className="h-[16px] w-[16px]" strokeWidth={1.9} /> : <Moon className="h-[16px] w-[16px]" strokeWidth={1.9} />}
    </button>
  )
}
