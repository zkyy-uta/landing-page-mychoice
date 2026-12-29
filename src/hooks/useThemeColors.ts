import { useEffect, useState } from 'react'

// Light mode: Pastel purple, lavender, soft pink
const lightModeColors = [
  '#f3ecfe', // rgb(243, 236, 254) - primary-soft
  '#e5d7fb', // rgb(229, 215, 251) - primary-tint
  '#d8b4fe', // Tailwind brand-300
  '#fcc5e9', // Soft pink accent
]

// Dark mode: Indigo, violet, deep purple
const darkModeColors = [
  '#8b5cf6', // Tailwind brand-500
  '#6d34d9', // Deep violet
  '#5b21b6', // Dark purple accent
]

/**
 * Extracts wave colors from CSS custom properties and detects theme changes.
 * Returns theme-aware colors for the wave animation background.
 */
export function useThemeColors(): {
  waveColors: string[]
  isDarkMode: boolean
} {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return document.documentElement.classList.contains('dark')
  })

  useEffect(() => {
    // Update theme state based on html.dark class
    const updateTheme = () => {
      setIsDarkMode(document.documentElement.classList.contains('dark'))
    }

    // Watch for changes to html.dark class using MutationObserver
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
          updateTheme()
        }
      })
    })

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })

    // Listen for system preference changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleMediaChange = () => {
      // Only update if the app responds to system preferences
      // (some apps may have manual theme switching that overrides system preference)
      updateTheme()
    }

    mediaQuery.addEventListener('change', handleMediaChange)

    // Initial theme detection
    updateTheme()

    return () => {
      observer.disconnect()
      mediaQuery.removeEventListener('change', handleMediaChange)
    }
  }, [])

  return {
    waveColors: isDarkMode ? darkModeColors : lightModeColors,
    isDarkMode,
  }
}
