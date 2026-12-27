import { useEffect, useRef, useState } from 'react'

const DURATION = 1100

type CountUpProps = {
  value: number
  decimals?: number
  suffix?: string
  delay?: number
  className?: string
}

/**
 * Shows a score and counts it up the first time it enters the viewport.
 * Space for the final value is reserved, so nearby text does not move.
 * Users with `prefers-reduced-motion` see the final value at once.
 */
export function CountUp({ value, decimals = 0, suffix = '', delay = 0, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const started = useRef(false)
  const finalText = `${value.toFixed(decimals)}${suffix}`
  const zeroText = `${(0).toFixed(decimals)}${suffix}`
  const [text, setText] = useState(zeroText)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced || typeof IntersectionObserver === 'undefined') {
      setText(finalText)
      return
    }

    let frame = 0
    let cancelled = false
    setText(zeroText)

    const start = () => {
      if (started.current) return
      started.current = true
      const begin = performance.now() + delay
      const tick = (now: number) => {
        if (cancelled) return
        const progress = Math.min(1, Math.max(0, (now - begin) / DURATION))
        if (progress < 1) {
          const eased = 1 - Math.pow(1 - progress, 3)
          setText(`${(value * eased).toFixed(decimals)}${suffix}`)
          frame = requestAnimationFrame(tick)
        } else {
          setText(finalText)
        }
      }
      frame = requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          start()
          observer.disconnect()
        }
      },
      { threshold: 0.2 }
    )
    observer.observe(node)

    return () => {
      cancelled = true
      observer.disconnect()
      cancelAnimationFrame(frame)
      started.current = false
    }
  }, [value, decimals, suffix, delay, finalText, zeroText])

  return (
    <span
      ref={ref}
      className={className}
      style={{ display: 'inline-block', minWidth: `${finalText.length}ch` }}
    >
      {text}
    </span>
  )
}
