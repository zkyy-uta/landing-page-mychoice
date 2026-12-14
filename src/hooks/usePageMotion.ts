import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const EASE = 'power3.out'

type Reveal = {
  /** Elements that move. */
  targets: HTMLElement[]
  /** Element the scroll position is measured from. */
  trigger: HTMLElement
  /** Grid children get a small stagger. */
  grid: boolean
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Decorative layers and opt-out blocks must not be animated. */
function isDecoration(el: Element) {
  if (!(el instanceof HTMLElement)) return false
  return (
    el.classList.contains('pointer-events-none') ||
    el.classList.contains('motion-skip') ||
    getComputedStyle(el).position === 'absolute'
  )
}

/** Real grids are detected by layout, not by a class-name substring. */
function isGrid(el: Element) {
  return el instanceof HTMLElement && getComputedStyle(el).display === 'grid'
}

function cardChildren(parent: HTMLElement) {
  return Array.from(parent.children).filter((el) => !isDecoration(el)) as HTMLElement[]
}

/**
 * Finds the blocks worth moving inside a section. A single wrapper is unwrapped
 * so the header and the cards below it can enter one after another.
 */
function collectReveals(node: Element, depth = 0): Reveal[] {
  const children = cardChildren(node as HTMLElement)

  if (children.length === 1 && !isGrid(children[0]) && depth < 3) {
    const nested = collectReveals(children[0], depth + 1)
    if (nested.length > 0) return nested
  }

  const reveals: Reveal[] = []
  children.forEach((child) => {
    if (isGrid(child)) {
      const cards = cardChildren(child)
      if (cards.length > 1) {
        reveals.push({ targets: cards, trigger: child, grid: true })
        return
      }
    }
    reveals.push({ targets: [child], trigger: child, grid: false })
  })
  return reveals
}

/**
 * GSAP motion for the public pages. The hero plays a short entrance, headings
 * wipe open, cards rise in a stagger, progress bars grow from the left, the glow
 * shapes drift on scroll and the Chobby mascot floats. Admin pages stay still,
 * and `prefers-reduced-motion` turns everything off.
 */
export function usePageMotion(pathname: string) {
  useEffect(() => {
    if (pathname.startsWith('/admin')) return
    if (prefersReducedMotion()) return

    const ctx = gsap.context(() => {
      const sections = Array.from(document.querySelectorAll('section'))
      const hero = sections[0]

      // Hero headline: each line wipes up from behind its own mask.
      if (hero) {
        const lines = Array.from(hero.querySelectorAll('h1 span')).filter(
          (line) => line.textContent?.trim().length
        )
        gsap.fromTo(
          lines,
          { clipPath: 'inset(0% 0% 100% 0%)', yPercent: 18, autoAlpha: 0 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            yPercent: 0,
            autoAlpha: 1,
            duration: 0.95,
            ease: 'power4.out',
            stagger: 0.09,
            delay: 0.08,
            clearProps: 'clipPath,transform',
          }
        )
      }

      sections.forEach((section, sectionIndex) => {
        const isHero = sectionIndex === 0

        collectReveals(section).forEach((reveal, index) => {
          const offset = reveal.grid ? 34 : 26
          const end: gsap.TweenVars = {
            autoAlpha: 1,
            y: 0,
            duration: reveal.grid ? 0.7 : 0.8,
            ease: EASE,
            stagger: reveal.grid ? 0.075 : 0,
            // Inline transforms would block the Tailwind hover lift on cards.
            clearProps: 'transform',
          }

          if (isHero) {
            gsap.fromTo(reveal.targets, { autoAlpha: 0, y: offset }, { ...end, delay: 0.16 + index * 0.12 })
            return
          }

          gsap.fromTo(reveal.targets, { autoAlpha: 0, y: offset }, {
            ...end,
            scrollTrigger: { trigger: reveal.trigger, start: 'top 92%', once: true },
          })
        })
      })

      // Section headings open like a curtain instead of just fading.
      gsap.utils.toArray<HTMLElement>('section h2').forEach((heading) => {
        if (!heading.textContent?.trim().length) return
        gsap.fromTo(
          heading,
          { clipPath: 'inset(0% 0% 100% 0%)', y: 16, opacity: 0 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'power4.out',
            clearProps: 'clipPath,transform',
            scrollTrigger: { trigger: heading, start: 'top 90%', once: true },
          }
        )
      })

      // Weight bars fill from the left edge once they are on screen.
      gsap.utils.toArray<HTMLElement>('section div.rounded-full[style*="width"]').forEach((bar) => {
        gsap.fromTo(
          bar,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: 1.1,
            ease: 'power2.out',
            delay: 0.15,
            clearProps: 'transform',
            scrollTrigger: { trigger: bar, start: 'top 96%', once: true },
          }
        )
      })

      // Hero glow shapes drift slowly for a sense of depth.
      gsap.utils.toArray<HTMLElement>('section > .pointer-events-none.absolute').forEach((glow) => {
        const section = glow.parentElement
        if (!section) return
        gsap.to(glow, {
          y: 70,
          ease: 'none',
          scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: 0.6 },
        })
      })

      // The mascot breathes with a slow float.
      gsap.utils.toArray<HTMLElement>('img[alt="Chobby mascot"]').forEach((image) => {
        gsap.to(image, {
          y: -9,
          duration: 2.8,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        })
      })
    })

    ScrollTrigger.refresh()

    return () => {
      ctx.revert()
      ScrollTrigger.refresh()
    }
  }, [pathname])
}
