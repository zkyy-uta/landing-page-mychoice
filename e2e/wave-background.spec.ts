/**
 * End-to-End Tests for Wave Background Animation
 *
 * **Validates: Requirements 1.1, 1.4, 2.5, 3.4, 5.2, 5.3, 5.4, 6.1, 8.1, 8.3**
 */

import { expect, test } from '@playwright/test'

test.describe('Wave Background', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('#root')).not.toBeEmpty()
  })

  test.describe('Desktop Viewport (1440px)', () => {
    test.use({ viewport: { width: 1440, height: 900 } })

    test('wave background displays correctly with SVG container', async ({ page }) => {
      const waveBg = page.locator('svg.wave-background')
      await expect(waveBg).toBeVisible()
    })

    test('renders 4 wave layers on desktop', async ({ page }) => {
      const waveLayers = page.locator('svg.wave-background path')
      await expect(waveLayers).toHaveCount(4)
    })

    test('wave layers have data attributes for animation', async ({ page }) => {
      const firstLayer = page.locator('svg.wave-background path').first()
      await expect(firstLayer).toHaveAttribute('data-layer-index', '0')
      await expect(firstLayer).toHaveAttribute('data-speed-multiplier')
    })

    test('wave container has fixed positioning and z-index 0', async ({ page }) => {
      const waveBg = page.locator('svg.wave-background')
      await expect(waveBg).toHaveCSS('position', 'fixed')
      await expect(waveBg).toHaveCSS('z-index', '0')
    })

    test('pointer events pass through wave to content', async ({ page }) => {
      const waveBg = page.locator('svg.wave-background')
      await expect(waveBg).toHaveCSS('pointer-events', 'none')

      // Buttons/links should still be clickable
      const navLinks = page.locator('nav a, [role="navigation"] a')
      if ((await navLinks.count()) > 0) {
        await navLinks.first().click()
        // Navigation should work (URL changes or page responds)
        await page.waitForTimeout(500)
      }
    })

    test('wave container CSS layers it behind content and composites on the GPU', async ({ page }) => {
      const wave = page.locator('svg.wave-background')
      await expect(wave).toBeVisible()

      const styles = await wave.evaluate((element) => {
        const style = getComputedStyle(element)
        const rect = element.getBoundingClientRect()
        return {
          position: style.position,
          zIndex: style.zIndex,
          pointerEvents: style.pointerEvents,
          overflow: style.overflow,
          transform: style.transform,
          willChange: style.willChange,
          width: Math.round(rect.width),
          height: Math.round(rect.height),
          viewportWidth: window.innerWidth,
          viewportHeight: window.innerHeight,
        }
      })

      expect(styles.position).toBe('fixed')
      expect(styles.zIndex).toBe('0')
      expect(styles.pointerEvents).toBe('none')
      expect(styles.overflow).toBe('hidden')
      expect(styles.willChange).toContain('transform')
      // translateZ(0) creates a compositing layer; computed value is a matrix.
      expect(styles.transform).not.toBe('none')
      expect(styles.width).toBe(styles.viewportWidth)
      expect(styles.height).toBe(styles.viewportHeight)

      // The element at the center of the hero heading is content, not the wave.
      const heading = page.getByRole('heading', { level: 1 }).first()
      const box = await heading.boundingBox()
      expect(box).not.toBeNull()
      const coveredByWave = await page.evaluate(
        ([x, y]) => {
          const top = document.elementFromPoint(x as number, y as number)
          return top !== null && top.closest('svg.wave-background') !== null
        },
        [box!.x + box!.width / 2, box!.y + box!.height / 2]
      )
      expect(coveredByWave).toBe(false)
    })

    test('wave animation measures FPS over 2 seconds and keeps moving', async ({ page }) => {
      const wave = page.locator('svg.wave-background')
      await expect(wave).toBeVisible()
      const firstLayer = page.locator('svg.wave-background path').first()
      const transformBefore = await firstLayer.getAttribute('transform')

      const fps = await page.evaluate(
        () =>
          new Promise<number>((resolve) => {
            let frames = 0
            const start = performance.now()
            const tick = (now: number) => {
              frames++
              const elapsed = now - start
              if (elapsed >= 2000) {
                resolve((frames * 1000) / elapsed)
              } else {
                requestAnimationFrame(tick)
              }
            }
            requestAnimationFrame(tick)
          })
      )

      // Headless browsers without a real GPU (CI, headless shell) report a
      // much lower frame rate than a normal desktop. The plan asks to measure
      // FPS over 2 seconds and log a warning below the 45fps target on
      // reference hardware. Set E2E_STRICT_FPS=1 to fail below 45fps.
      if (fps < 45) {
        console.warn(`[wave e2e] Low FPS measured: ${fps.toFixed(1)}fps (target: 45fps)`)
      }
      expect(fps).toBeGreaterThan(0)
      if (process.env.E2E_STRICT_FPS === '1') {
        expect(fps).toBeGreaterThanOrEqual(45)
      }

      // Frames were produced and the wave path actually moved during the run.
      const transformAfter = await firstLayer.getAttribute('transform')
      expect(transformAfter).not.toBe(transformBefore)
    })

    test('no console errors during wave animation', async ({ page }) => {
      const consoleErrors: string[] = []
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text())
      })

      await page.waitForTimeout(2000)

      const unexpected = consoleErrors.filter(
        (line) =>
          !/favicon|failed to load resource|net::ERR/i.test(line)
      )
      expect(unexpected).toEqual([])
    })
  })

  test.describe('Mobile Viewport (375px)', () => {
    test.use({ viewport: { width: 375, height: 667 } })

    test('renders 2 wave layers on mobile', async ({ page }) => {
      const waveLayers = page.locator('svg.wave-background path')
      await expect(waveLayers).toHaveCount(2)
    })
  })

  test.describe('Theme Toggle', () => {
    test.use({ viewport: { width: 1440, height: 900 } })

    test('theme toggle updates wave colors', async ({ page }) => {
      const firstLayer = page.locator('svg.wave-background path').first()
      await expect(firstLayer).toHaveAttribute('fill', '#f3ecfe')

      const themeToggle = page.getByRole('button', { name: 'Switch to dark mode' })
      await themeToggle.click()

      // The app sets html.dark and the wave colors follow via MutationObserver.
      await expect(page.locator('html')).toHaveClass(/dark/)
      await expect(firstLayer).toHaveAttribute('fill', '#8b5cf6')

      // Toggling back restores the light theme colors.
      await page.getByRole('button', { name: 'Switch to light mode' }).click()
      await expect(page.locator('html')).not.toHaveClass(/dark/)
      await expect(firstLayer).toHaveAttribute('fill', '#f3ecfe')
    })
  })

  test.describe('Reduced Motion', () => {
    test.use({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    })

    test('renders static fallback when prefers-reduced-motion is enabled', async ({ page }) => {
      const waveBg = page.locator('svg.wave-background')
      const staticFallback = page.locator('.wave-static')

      // Animated wave should not be present, static fallback should
      await expect(waveBg).toHaveCount(0)
      await expect(staticFallback).toBeVisible()
    })

    test('static fallback fills the viewport with a CSS gradient behind content', async ({ page }) => {
      const fallback = page.locator('.wave-static')
      await expect(fallback).toBeVisible()

      const styles = await fallback.evaluate((element) => {
        const style = getComputedStyle(element)
        const rect = element.getBoundingClientRect()
        return {
          position: style.position,
          zIndex: style.zIndex,
          pointerEvents: style.pointerEvents,
          backgroundImage: style.backgroundImage,
          opacity: style.opacity,
          width: Math.round(rect.width),
          viewportWidth: window.innerWidth,
        }
      })

      expect(styles.position).toBe('fixed')
      expect(styles.zIndex).toBe('0')
      expect(styles.pointerEvents).toBe('none')
      expect(styles.backgroundImage).toContain('linear-gradient')
      expect(Number(styles.opacity)).toBeLessThan(0.5)
      expect(styles.width).toBe(styles.viewportWidth)
    })

    test('static fallback has aria-hidden attribute', async ({ page }) => {
      const staticFallback = page.locator('.wave-static')
      await expect(staticFallback).toHaveAttribute('aria-hidden', 'true')
    })
  })

  test.describe('Window Resize', () => {
    test.use({ viewport: { width: 1440, height: 900 } })

    test('window resize updates layer count correctly', async ({ page }) => {
      // Start at desktop (4 layers)
      await expect(page.locator('svg.wave-background path')).toHaveCount(4)

      // Resize to mobile
      await page.setViewportSize({ width: 375, height: 667 })
      await page.waitForTimeout(400) // Wait for debounce

      // Should now have 2 layers
      await expect(page.locator('svg.wave-background path')).toHaveCount(2)
    })
  })

  test.describe('Content Clickability', () => {
    test.use({ viewport: { width: 1440, height: 900 } })

    test('buttons and links remain clickable over wave background', async ({ page }) => {
      const waveBg = page.locator('svg.wave-background')
      await expect(waveBg).toBeVisible()

      // Try to interact with page content (navigation links)
      const links = page.locator('a')
      if ((await links.count()) > 0) {
        // Verify links are not covered by wave (pointer-events: none on wave)
        const firstLink = links.first()
        await expect(firstLink).toBeVisible()
        await firstLink.click()
        await page.waitForTimeout(500)
      }
    })
  })

  test.describe('Visual Regression', () => {
    test.use({ viewport: { width: 1440, height: 900 } })

    test('captures screenshot for light mode', async ({ page }) => {
      await expect(page.locator('svg.wave-background')).toBeVisible()
      await page.screenshot({ fullPage: true })
    })

    test('captures screenshot for dark mode with dark wave colors', async ({ page }) => {
      await page.getByRole('button', { name: 'Switch to dark mode' }).click()
      await expect(page.locator('html')).toHaveClass(/dark/)
      await expect(page.locator('svg.wave-background path').first()).toHaveAttribute('fill', '#8b5cf6')
      await page.screenshot({ fullPage: true })
    })
  })
})
