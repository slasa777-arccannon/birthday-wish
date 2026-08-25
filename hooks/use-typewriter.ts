'use client'

import { useEffect, useState } from 'react'
import { useReducedMotion } from '@/hooks/use-reduced-motion'

interface UseTypewriterOptions {
  text: string
  /** ms per character */
  speed?: number
  /** delay before typing begins (ms) */
  startDelay?: number
  enabled?: boolean
}

/**
 * Reveals `text` one character at a time. Respects reduced motion by showing
 * the full text immediately.
 */
export function useTypewriter({
  text,
  speed = 45,
  startDelay = 0,
  enabled = true,
}: UseTypewriterOptions): { displayed: string; done: boolean } {
  const reduced = useReducedMotion()
  const [displayed, setDisplayed] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!enabled) return

    if (reduced) {
      setDisplayed(text)
      setDone(true)
      return
    }

    setDisplayed('')
    setDone(false)

    let i = 0
    let interval: ReturnType<typeof setInterval>
    const startTimer = setTimeout(() => {
      interval = setInterval(() => {
        i++
        setDisplayed(text.slice(0, i))
        if (i >= text.length) {
          clearInterval(interval)
          setDone(true)
        }
      }, speed)
    }, startDelay)

    return () => {
      clearTimeout(startTimer)
      clearInterval(interval)
    }
  }, [text, speed, startDelay, enabled, reduced])

  return { displayed, done }
}
