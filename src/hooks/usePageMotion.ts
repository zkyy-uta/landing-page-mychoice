import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const EASE = 'power3.out'

/** Smaller distances, shorter fades and a shorter stagger for phone screens. */
type MotionScale = {
  cardOffset: number
  blockOffset: number
  cardDuration: number
  blockDuration: number
  stagger: number
  heroStagger: number
  heroDuration: number
  headingOffset: number
  headingDuration: number
  barDuration: number
  parallax: number
  float: number
  floatDuration: number
}

const FULL: MotionScale = {
  cardOffset: 34,
  blockOffset: 26,
  cardDuration: 0.7,
  blockDuration: 0.8,
  stagger: 0.075,
  heroStagger: 0.09,
  heroDuration: 0.95,
  headingOffset: 16,
  headingDuration: 0.85,
  barDuration: 1.1,
  parallax: 70,
  float: -9,
  floatDuration: 2.8,
}

const COMPACT: MotionScale = {
  cardOffset: 18,
  blockOffset: 14,
  cardDuration: 0.55,
  blockDuration: 0.6,
  stagger: 0.045,
  heroStagger: 0.06,
  heroDuration: 0.75,
  headingOffset: 10,
  headingDuration: 0.65,
  barDuration: 0.9,
  parallax: 24,
  float: -6,
  floatDuration: 3.2,
}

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
 * Runs the reveal at once when the trigger is already on screen. Without this a
 * rebuilt motion (window resize, for example) leaves content above the scroll
 * position hidden, because no scroll event ever fires for it.
 */
function animateIn(
  targets: Element[],
  trigger: Element,
  start: string,
  visibleAt: number,
  from: gsap.TweenVars,
  to: gsap.TweenVars
) {
  if (trigger.getBoundingClientRect().top < window.innerHeight * visibleAt) {
    gsap.fromTo(targets, from, to)
    return
  }
  gsap.fromTo(targets, from, {
    ...to,
    scrollTrigger: { trigger, start, once: true },
  })
}

function buildMotion(scale: MotionScale) {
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
        duration: scale.heroDuration,
        ease: 'power4.out',
        stagger: scale.heroStagger,
        delay: 0.08,
        clearProps: 'clipPath,transform',
      }
    )
  }

  sections.forEach((section, sectionIndex) => {
    const isHero = sectionIndex === 0

    collectReveals(section).forEach((reveal, index) => {
      const end: gsap.TweenVars = {
        autoAlpha: 1,
        y: 0,
        duration: reveal.grid ? scale.cardDuration : scale.blockDuration,
        ease: EASE,
        stagger: reveal.grid ? scale.stagger : 0,
        // Inline transforms would block the Tailwind hover lift on cards.
        clearProps: 'transform',
      }
      const start: gsap.TweenVars = {
        autoAlpha: 0,
        y: reveal.grid ? scale.cardOffset : scale.blockOffset,
      }

      if (isHero) {
        gsap.fromTo(reveal.targets, start, { ...end, delay: 0.16 + index * 0.12 })
        return
      }

      animateIn(reveal.targets, reveal.trigger, 'top 92%', 0.92, start, end)
    })
  })

  // Section headings open like a curtain instead of just fading.
  gsap.utils.toArray<HTMLElement>('section h2').forEach((heading) => {
    if (!heading.textContent?.trim().length) return
    animateIn(
      [heading],
      heading,
      'top 90%',
      0.9,
      { clipPath: 'inset(0% 0% 100% 0%)', y: scale.headingOffset, opacity: 0 },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        y: 0,
        opacity: 1,
        duration: scale.headingDuration,
        ease: 'power4.out',
        clearProps: 'clipPath,transform',
      }
    )
  })

  // Weight bars fill from the left edge once they are on screen.
  gsap.utils.toArray<HTMLElement>('section div.rounded-full[style*="width"]').forEach((bar) => {
    animateIn(
      [bar],
      bar,
      'top 96%',
      0.96,
      { scaleX: 0, transformOrigin: 'left center' },
      {
        scaleX: 1,
        duration: scale.barDuration,
        ease: 'power2.out',
        delay: 0.15,
        clearProps: 'transform',
      }
    )
  })

  // Hero glow shapes drift slowly for a sense of depth.
  gsap.utils.toArray<HTMLElement>('section > .pointer-events-none.absolute').forEach((glow) => {
    const section = glow.parentElement
    if (!section) return
    gsap.to(glow, {
      y: scale.parallax,
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: 0.6 },
    })
  })

  // The mascot breathes with a slow float.
  gsap.utils.toArray<HTMLElement>('img[alt="Chobby mascot"]').forEach((image) => {
    gsap.to(image, {
      y: scale.float,
      duration: scale.floatDuration,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
    })
  })
}

/**
 * GSAP motion for the public pages. The hero plays a short entrance, headings
 * wipe open, cards rise in a stagger, progress bars grow from the left, the glow
 * shapes drift on scroll and the Chobby mascot floats.
 *
 * Phone screens use shorter, smaller moves. Admin pages stay still, and
 * `prefers-reduced-motion` turns everything off.
 */
export function usePageMotion(pathname: string) {
  useEffect(() => {
    if (pathname.startsWith('/admin')) return
    if (prefersReducedMotion()) return

    // matchMedia rebuilds the motion when the screen crosses 768px.
    const mm = gsap.matchMedia()
    mm.add('(max-width: 767px)', () => buildMotion(COMPACT))
    mm.add('(min-width: 768px)', () => buildMotion(FULL))

    ScrollTrigger.refresh()

    return () => {
      mm.revert()
      ScrollTrigger.refresh()
    }
  }, [pathname])
}
