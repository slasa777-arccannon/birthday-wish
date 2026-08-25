'use client'

import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { config } from '@/data/config'
import { SceneButton } from '@/components/SceneButton'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { seededRandom } from '@/utils/positions'

interface BirthdayRevealProps {
  onContinue: () => void
  /** Called when the candle is blown out, so music can swell slightly. */
  onCandleOut?: () => void
}

const CONFETTI_COLORS = ['var(--rose)', 'var(--lavender)', 'var(--warm-white)', 'var(--rose-glow)']

/**
 * Screen 2 — an animated cake. Tapping the candle puts out the flame,
 * triggers soft confetti, nudges the music, and reveals the birthday message.
 */
export function BirthdayReveal({ onContinue, onCandleOut }: BirthdayRevealProps) {
  const reduced = useReducedMotion()
  const [lit, setLit] = useState(true)

  const confetti = useMemo(
    () =>
      Array.from({ length: 28 }).map((_, i) => ({
        left: seededRandom(`cl-${i}`) * 100,
        delay: seededRandom(`cd-${i}`) * 0.6,
        duration: 2 + seededRandom(`cu-${i}`) * 1.8,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        size: 6 + seededRandom(`cs-${i}`) * 6,
        rotate: seededRandom(`cr-${i}`) * 360,
      })),
    [],
  )

  const blowOut = () => {
    if (!lit) return
    setLit(false)
    onCandleOut?.()
  }

  return (
    <motion.section
      className="relative flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
      aria-label="Birthday reveal"
    >
      {/* Confetti burst after the candle goes out */}
      <AnimatePresence>
        {!lit && !reduced && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {confetti.map((c, i) => (
              <motion.span
                key={`confetti-${i}`}
                className="absolute top-[35%] rounded-[2px]"
                style={{
                  left: `${c.left}%`,
                  width: c.size,
                  height: c.size * 1.6,
                  background: c.color,
                }}
                initial={{ y: 0, opacity: 1, rotate: 0 }}
                animate={{ y: '60vh', opacity: 0, rotate: c.rotate }}
                transition={{ duration: c.duration, delay: c.delay, ease: 'easeIn' }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="mb-6 text-sm tracking-[0.2em] text-lavender/80 uppercase"
      >
        {lit ? 'Make a wish & tap the candle' : 'Your wish is on its way'}
      </motion.p>

      {/* Cake */}
      <div className="relative mb-10 select-none" aria-hidden="true">
        {/* Candle + flame */}
        <button
          type="button"
          onClick={blowOut}
          aria-label={lit ? 'Tap to blow out the candle' : 'Candle is out'}
          className="absolute left-1/2 top-0 z-20 -translate-x-1/2 -translate-y-[78%] cursor-pointer rounded-full p-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-glow"
        >
          {/* Flame */}
          <AnimatePresence>
            {lit && (
              <motion.span
                className="mx-auto mb-1 block h-5 w-3 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle at 50% 70%, #fff3c4, #ffb347 55%, #ff7a59 100%)',
                  boxShadow: '0 0 16px 4px color-mix(in srgb, #ffb347 70%, transparent)',
                }}
                initial={{ opacity: 0, scaleY: 0.6 }}
                animate={
                  reduced
                    ? { opacity: 1, scaleY: 1 }
                    : { opacity: 1, scaleY: [1, 1.18, 0.92, 1], x: [0, 0.6, -0.6, 0] }
                }
                exit={{ opacity: 0, scaleY: 0, y: -8 }}
                transition={
                  reduced
                    ? { duration: 0.3 }
                    : { duration: 1.1, repeat: Infinity, ease: 'easeInOut' }
                }
              />
            )}
          </AnimatePresence>
          {/* Smoke after blow out */}
          <AnimatePresence>
            {!lit && (
              <motion.span
                className="mx-auto mb-1 block h-5 w-2 rounded-full bg-warm-white/40"
                initial={{ opacity: 0.7, y: 0 }}
                animate={{ opacity: 0, y: -22 }}
                transition={{ duration: 1.4 }}
              />
            )}
          </AnimatePresence>
          {/* Candle stick */}
          <span className="mx-auto block h-10 w-2.5 rounded-sm bg-gradient-to-b from-rose to-rose-glow" />
        </button>

        {/* Cake body */}
        <div className="relative flex flex-col items-center">
          {/* Top tier */}
          <div className="h-12 w-36 rounded-t-2xl bg-gradient-to-b from-[#ffd9e8] to-[#ffb7d5] shadow-[0_0_30px_color-mix(in_srgb,var(--rose-glow)_30%,transparent)]" />
          {/* Drip layer */}
          <div className="-mt-1 h-4 w-40 rounded-b-xl bg-warm-white/90" />
          {/* Bottom tier */}
          <div className="-mt-1 h-16 w-52 rounded-2xl bg-gradient-to-b from-[#c9a9ff] to-[#9d7be0]" />
          {/* Plate */}
          <div className="-mt-1 h-2.5 w-60 rounded-full bg-warm-white/30 blur-[1px]" />
        </div>
      </div>

      {/* Birthday message — appears once the candle is out */}
      <AnimatePresence mode="wait">
        {!lit && (
          <motion.div
            key="msg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.4 }}
            className="flex flex-col items-center"
          >
            {/* CUSTOMIZE: her name pulls from data/config.ts */}
            <h2 className="font-heading text-5xl text-warm-white text-glow sm:text-6xl">
              Happy Birthday,
            </h2>
            <h2 className="font-heading text-5xl text-rose-glow text-glow sm:text-6xl">
              {config.girlfriendName}
            </h2>
            <p className="mt-4 max-w-sm text-pretty text-base leading-relaxed text-warm-white/85">
              Happy Birthday My Love
            </p>
            <div className="mt-10">
              <SceneButton label="Walk with me" onClick={onContinue} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  )
}
