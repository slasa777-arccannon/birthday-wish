'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart } from 'lucide-react'

interface LoaderProps {
  onDone: () => void
}

const STEPS = [
  { at: 15, text: 'Loading every reason I love you\u2026' },
  { at: 40, text: 'Gathering our favorite memories\u2026' },
  { at: 65, text: 'Growing something beautiful\u2026' },
  { at: 88, text: 'Adding a little bit of magic\u2026' },
  { at: 100, text: 'Ready.' },
]

/**
 * Screen 0 — "compiling love" terminal-style loader. Sets the tone that
 * this whole thing was hand-built, then hands off to the heart intro.
 */
export function Loader({ onDone }: LoaderProps) {
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const duration = 2600
    const start = performance.now()
    let raf: number

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      // ease-out
      const eased = 1 - Math.pow(1 - t, 2)
      setProgress(Math.round(eased * 100))
      if (t < 1) {
        raf = requestAnimationFrame(tick)
      } else {
        setReady(true)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const currentText =
    STEPS.find((s) => progress <= s.at)?.text ?? STEPS[STEPS.length - 1].text

  return (
    <motion.section
      className="relative flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
      aria-label="Loading"
    >
      <motion.span
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
        className="mb-6"
      >
        <Heart className="h-10 w-10 text-rose-glow" fill="currentColor" strokeWidth={0.5} />
      </motion.span>

      <p className="mb-1 font-mono text-[11px] tracking-widest text-lavender/70 uppercase">
        love.compile()
      </p>

      <div className="mt-4 h-1.5 w-64 max-w-[70vw] overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full rounded-full bg-rose-glow"
          style={{ width: `${progress}%` }}
          transition={{ ease: 'linear' }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.p
          key={currentText}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.3 }}
          className="mt-4 min-h-[1.25rem] font-mono text-xs text-warm-white/70"
        >
          {currentText} {progress}%
        </motion.p>
      </AnimatePresence>

      <AnimatePresence>
        {ready && (
          <motion.button
            type="button"
            onClick={onDone}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className="mt-10 inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3.5 text-sm font-medium text-primary-foreground shadow-[0_0_28px_color-mix(in_srgb,var(--rose-glow)_50%,transparent)]"
          >
            Tap to Begin
          </motion.button>
        )}
      </AnimatePresence>
    </motion.section>
  )
}
