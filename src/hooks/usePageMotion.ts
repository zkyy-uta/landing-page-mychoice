import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

function reduceMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Adds GSAP motion to the public pages: each section fades in on scroll,
 * grids show their cards one after another, headings rise in, and the
 * Chobby mascot floats gently. Admin pages get no motion.
 */
export function usePageMotion(pathname: string) {
  useEffect(() => {
    if (pathname.startsWith('/admin')) return
    if (reduceMotion()) return

    const ctx = gsap.context(() => {
      const sections = Array.from(document.querySelectorAll('section'))

      sections.forEach((section) => {
        Array.from(section.children).forEach((block) => {
          if (block.classList.contains('motion-skip')) return

          const isGrid = block.className.includes('grid')
          if (isGrid) {
            gsap.from(Array.from(block.children), {
              autoAlpha: 0,
              y: 36,
              duration: 0.7,
              ease: 'power3.out',
              stagger: 0.08,
              scrollTrigger: { trigger: block, start: 'top 88%', once: true },
            })
            return
          }

          gsap.from(block, {
            autoAlpha: 0,
            y: 32,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: { trigger: block, start: 'top 92%', once: true },
          })
        })
      })

      // Hero headline: each line rises in with a small delay.
      document.querySelectorAll('section h1').forEach((heading) => {
        const lines = Array.from(heading.querySelectorAll('span')).filter(
          (line) => line.textContent?.trim().length > 0
        )
        if (lines.length === 0) return
        gsap.from(lines, {
          autoAlpha: 0,
          y: 26,
          duration: 0.8,
          ease: 'power3.out',
          stagger: 0.09,
          delay: 0.1,
        })
      })

      // Gentle floating loop for the mascot images.
      document.querySelectorAll('img[alt="Chobby mascot"]').forEach((image) => {
        gsap.to(image, {
          y: -8,
          duration: 2.8,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        })
      })
    })

    return () => {
      ctx.revert()
      ScrollTrigger.refresh()
    }
  }, [pathname])
}
