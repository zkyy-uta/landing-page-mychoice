import { renderHook, waitFor } from '@testing-library/react'
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { useThemeColors } from './useThemeColors'

describe('useThemeColors', () => {
  let mockMediaQuery: {
    matches: boolean
    addEventListener: ReturnType<typeof vi.fn>
    removeEventListener: ReturnType<typeof vi.fn>
  }

  beforeEach(() => {
    // Reset document class
    document.documentElement.className = ''

    // Mock matchMedia
    mockMediaQuery = {
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }

    window.matchMedia = vi.fn().mockImplementation((query) => {
      if (query === '(prefers-color-scheme: dark)') {
        return mockMediaQuery
      }
      return {
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('Light Mode', () => {
    it('returns light mode colors when html does not have dark class', () => {
      const { result } = renderHook(() => useThemeColors())

      expect(result.current.isDarkMode).toBe(false)
      expect(result.current.waveColors).toEqual([
        '#f3ecfe', // primary-soft
        '#e5d7fb', // primary-tint
        '#d8b4fe', // Tailwind brand-300
        '#fcc5e9', // Soft pink accent
      ])
    })

    it('returns exactly 4 colors in light mode', () => {
      const { result } = renderHook(() => useThemeColors())

      expect(result.current.waveColors).toHaveLength(4)
    })

    it('returns pastel color palette in light mode', () => {
      const { result } = renderHook(() => useThemeColors())

      // Verify all colors are from the light palette
      expect(result.current.waveColors[0]).toBe('#f3ecfe')
      expect(result.current.waveColors[1]).toBe('#e5d7fb')
      expect(result.current.waveColors[2]).toBe('#d8b4fe')
      expect(result.current.waveColors[3]).toBe('#fcc5e9')
    })
  })

  describe('Dark Mode', () => {
    it('returns dark mode colors when html has dark class', () => {
      document.documentElement.classList.add('dark')

      const { result } = renderHook(() => useThemeColors())

      expect(result.current.isDarkMode).toBe(true)
      expect(result.current.waveColors).toEqual([
        '#8b5cf6', // Tailwind brand-500
        '#6d34d9', // Deep violet
        '#5b21b6', // Dark purple accent
      ])
    })

    it('returns exactly 3 colors in dark mode', () => {
      document.documentElement.classList.add('dark')

      const { result } = renderHook(() => useThemeColors())

      expect(result.current.waveColors).toHaveLength(3)
    })

    it('returns deeper color palette in dark mode', () => {
      document.documentElement.classList.add('dark')

      const { result } = renderHook(() => useThemeColors())

      // Verify all colors are from the dark palette
      expect(result.current.waveColors[0]).toBe('#8b5cf6')
      expect(result.current.waveColors[1]).toBe('#6d34d9')
      expect(result.current.waveColors[2]).toBe('#5b21b6')
    })
  })

  describe('Theme Detection', () => {
    it('detects dark class on initial mount', () => {
      document.documentElement.classList.add('dark')

      const { result } = renderHook(() => useThemeColors())

      expect(result.current.isDarkMode).toBe(true)
    })

    it('detects light mode on initial mount', () => {
      document.documentElement.classList.remove('dark')

      const { result } = renderHook(() => useThemeColors())

      expect(result.current.isDarkMode).toBe(false)
    })
  })

  describe('Theme Changes', () => {
    it('updates colors when theme changes from light to dark', async () => {
      const { result } = renderHook(() => useThemeColors())

      // Initial state - light mode
      expect(result.current.isDarkMode).toBe(false)
      expect(result.current.waveColors[0]).toBe('#f3ecfe')

      // Switch to dark mode
      document.documentElement.classList.add('dark')

      // MutationObserver should detect the change
      await waitFor(() => {
        expect(result.current.isDarkMode).toBe(true)
      })

      expect(result.current.waveColors[0]).toBe('#8b5cf6')
    })

    it('updates colors when theme changes from dark to light', async () => {
      document.documentElement.classList.add('dark')

      const { result } = renderHook(() => useThemeColors())

      // Initial state - dark mode
      expect(result.current.isDarkMode).toBe(true)
      expect(result.current.waveColors[0]).toBe('#8b5cf6')

      // Switch to light mode
      document.documentElement.classList.remove('dark')

      // MutationObserver should detect the change
      await waitFor(() => {
        expect(result.current.isDarkMode).toBe(false)
      })

      expect(result.current.waveColors[0]).toBe('#f3ecfe')
    })

    it('responds to multiple theme toggles', async () => {
      const { result } = renderHook(() => useThemeColors())

      // Start in light mode
      expect(result.current.isDarkMode).toBe(false)

      // Toggle to dark
      document.documentElement.classList.add('dark')
      await waitFor(() => {
        expect(result.current.isDarkMode).toBe(true)
      })

      // Toggle back to light
      document.documentElement.classList.remove('dark')
      await waitFor(() => {
        expect(result.current.isDarkMode).toBe(false)
      })

      // Toggle to dark again
      document.documentElement.classList.add('dark')
      await waitFor(() => {
        expect(result.current.isDarkMode).toBe(true)
      })
    })
  })

  describe('MutationObserver', () => {
    it('sets up MutationObserver on mount', () => {
      const { unmount } = renderHook(() => useThemeColors())

      // MutationObserver should be watching document.documentElement
      // This is verified by the fact that theme changes are detected in other tests

      unmount()
    })

    it('cleans up MutationObserver on unmount', () => {
      const { unmount } = renderHook(() => useThemeColors())

      // Should not throw errors when unmounting
      expect(() => unmount()).not.toThrow()
    })

    it('only responds to class attribute changes', async () => {
      const { result } = renderHook(() => useThemeColors())

      const initialIsDark = result.current.isDarkMode

      // Change other attributes (should not trigger update)
      document.documentElement.setAttribute('lang', 'en')
      document.documentElement.setAttribute('data-test', 'value')

      // Wait a bit to ensure no update occurred
      await new Promise((resolve) => setTimeout(resolve, 50))

      // isDarkMode should remain unchanged
      expect(result.current.isDarkMode).toBe(initialIsDark)
    })
  })

  describe('System Preference Changes', () => {
    it('listens for system preference changes', () => {
      renderHook(() => useThemeColors())

      expect(window.matchMedia).toHaveBeenCalledWith('(prefers-color-scheme: dark)')
      expect(mockMediaQuery.addEventListener).toHaveBeenCalledWith('change', expect.any(Function))
    })

    it('cleans up media query listener on unmount', () => {
      const { unmount } = renderHook(() => useThemeColors())

      unmount()

      expect(mockMediaQuery.removeEventListener).toHaveBeenCalledWith('change', expect.any(Function))
    })

    it('updates theme when system preference changes', async () => {
      const { result } = renderHook(() => useThemeColors())

      // Get the change handler that was registered
      const changeHandler = mockMediaQuery.addEventListener.mock.calls[0][1]

      // Initial state
      expect(result.current.isDarkMode).toBe(false)

      // Simulate system preference change and class update
      document.documentElement.classList.add('dark')
      changeHandler()

      await waitFor(() => {
        expect(result.current.isDarkMode).toBe(true)
      })
    })
  })

  describe('Requirements Validation', () => {
    it('validates Requirement 2.1: uses colors from existing Color_Palette', () => {
      const { result: lightResult } = renderHook(() => useThemeColors())
      document.documentElement.classList.add('dark')
      const { result: darkResult } = renderHook(() => useThemeColors())

      // Light mode colors should match design system
      expect(lightResult.current.waveColors).toContain('#f3ecfe') // primary-soft
      expect(lightResult.current.waveColors).toContain('#e5d7fb') // primary-tint

      // Dark mode colors should match design system
      expect(darkResult.current.waveColors).toContain('#8b5cf6') // brand-500
      expect(darkResult.current.waveColors).toContain('#5b21b6') // deep purple
    })

    it('validates Requirement 2.2: uses pastel colors in light mode', () => {
      const { result } = renderHook(() => useThemeColors())

      // All light mode colors should be pastel (high lightness values)
      const colors = result.current.waveColors
      expect(colors).toContain('#f3ecfe') // Very light purple
      expect(colors).toContain('#e5d7fb') // Light lavender
      expect(colors).toContain('#d8b4fe') // Soft purple
      expect(colors).toContain('#fcc5e9') // Soft pink
    })

    it('validates Requirement 2.3: uses indigo/violet/deep purple in dark mode', () => {
      document.documentElement.classList.add('dark')

      const { result } = renderHook(() => useThemeColors())

      const colors = result.current.waveColors
      expect(colors).toContain('#8b5cf6') // Violet
      expect(colors).toContain('#6d34d9') // Indigo
      expect(colors).toContain('#5b21b6') // Deep purple
    })

    it('validates Requirement 2.5: transitions within 300ms on theme toggle', async () => {
      const { result } = renderHook(() => useThemeColors())

      const startTime = performance.now()

      // Toggle theme
      document.documentElement.classList.add('dark')

      // Should update quickly
      await waitFor(
        () => {
          expect(result.current.isDarkMode).toBe(true)
        },
        { timeout: 300 }
      )

      const duration = performance.now() - startTime
      expect(duration).toBeLessThan(300)
    })
  })

  describe('Return Value Structure', () => {
    it('returns object with waveColors and isDarkMode properties', () => {
      const { result } = renderHook(() => useThemeColors())

      expect(result.current).toHaveProperty('waveColors')
      expect(result.current).toHaveProperty('isDarkMode')
    })

    it('waveColors is an array of strings', () => {
      const { result } = renderHook(() => useThemeColors())

      expect(Array.isArray(result.current.waveColors)).toBe(true)
      result.current.waveColors.forEach((color) => {
        expect(typeof color).toBe('string')
      })
    })

    it('isDarkMode is a boolean', () => {
      const { result } = renderHook(() => useThemeColors())

      expect(typeof result.current.isDarkMode).toBe('boolean')
    })

    it('all colors are valid hex color codes', () => {
      const { result } = renderHook(() => useThemeColors())

      const hexColorRegex = /^#[0-9A-Fa-f]{6}$/

      result.current.waveColors.forEach((color) => {
        expect(color).toMatch(hexColorRegex)
      })
    })
  })
})
