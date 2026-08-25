'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart } from 'lucide-react'

interface IntroScreenProps {
  onContinue: () => void
}

/**
 * Screen 1 — builds anticipation with a glowing heart button.
 * Tapping the heart expands it, fades the screen, and begins the journey.
 */
export function IntroScreen({ onContinue }: IntroScreenProps) {
  const [expanding, setExpanding] = useState(false)

  const handleOpen = () => {
    // Prevent accidental double taps from firing the transition twice.
    if (expanding) return
    setExpanding(true)
    // Wait for the expand + fade animation before advancing.
    window.setTimeout(onContinue, 1100)
  }

  return (
    <motion.section
      className="relative flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: expanding ? 0 : 1 }}
      transition={{ duration: 0.8, ease: 'easeInOut' }}
      aria-label="Introduction"
    >
      <motion.p
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.3 }}
        className="mb-2 text-sm tracking-[0.25em] text-lavender/80 uppercase"
      >
        For you
      </motion.p>

      <motion.h1
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.5 }}
        className="font-heading text-5xl leading-tight text-warm-white text-glow sm:text-6xl"
      >
        Someone made this
        <br />
        with love
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1 }}
        className="mt-5 max-w-sm text-pretty text-sm leading-relaxed text-warm-white/70"
      >
        A little world built just for you. Tap the heart whenever you&apos;re
        ready to begin.
      </motion.p>

      {/* Glowing heart button */}
      <motion.button
        type="button"
        onClick={handleOpen}
        disabled={expanding}
        aria-label="Begin the experience"
        className="relative mt-12 flex h-32 w-32 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-glow"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 1.3 }}
      >
        {/* Pulsing halo */}
        <motion.span
          className="absolute inset-0 rounded-full"
          style={{
            background:
              'radial-gradient(closest-side, color-mix(in srgb, var(--rose-glow) 55%, transparent), transparent)',
          }}
          animate={{ scale: [1, 1.25, 1], opacity: [0.6, 0.95, 0.6] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.span
          animate={
            expanding
              ? { scale: 26 }
              : { scale: [1, 1.08, 1] }
          }
          transition={
            expanding
              ? { duration: 1, ease: 'easeIn' }
              : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }
          }
          className="relative z-10"
        >
          <Heart
            className="h-20 w-20 text-rose-glow"
            fill="currentColor"
            strokeWidth={1}
          />
        </motion.span>
      </motion.button>

      <AnimatePresence>
        {expanding && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-8 text-xs tracking-widest text-warm-white/60 uppercase"
          >
            Opening your surprise...
          </motion.p>
        )}
      </AnimatePresence>
    </motion.section>
  )
}
