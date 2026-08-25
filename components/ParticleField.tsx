'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { seededRandom } from '@/utils/positions'

interface ParticleFieldProps {
  /** Density of the floating hearts/particles. */
  heartCount?: number
  starCount?: number
  /** Slows or thins out the field for calmer scenes (e.g. the finale). */
  intensity?: number
}

/**
 * Ambient background: drifting hearts, twinkling stars, and a soft glow.
 * Values are seeded so server and client render identically (no hydration jump).
 */
export function ParticleField({
  heartCount = 14,
  starCount = 40,
  intensity = 1,
}: ParticleFieldProps) {
  const reduced = useReducedMotion()

  const hearts = useMemo(
    () =>
      Array.from({ length: heartCount }).map((_, i) => {
        const r1 = seededRandom(`hx-${i}`)
        const r2 = seededRandom(`hd-${i}`)
        const r3 = seededRandom(`hs-${i}`)
        const r4 = seededRandom(`hdl-${i}`)
        return {
          left: 4 + r1 * 92,
          duration: (16 + r2 * 14) / intensity,
          size: 10 + r3 * 18,
          delay: r4 * 12,
          opacity: 0.25 + r3 * 0.4,
        }
      }),
    [heartCount, intensity],
  )

  const stars = useMemo(
    () =>
      Array.from({ length: starCount }).map((_, i) => {
        const r1 = seededRandom(`sx-${i}`)
        const r2 = seededRandom(`sy-${i}`)
        const r3 = seededRandom(`ss-${i}`)
        const r4 = seededRandom(`sd-${i}`)
        return {
          left: r1 * 100,
          top: r2 * 100,
          size: 1 + r3 * 2.4,
          duration: (2.5 + r4 * 3) / intensity,
          delay: r3 * 4,
        }
      }),
    [starCount, intensity],
  )

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden"
    >
      {/* Soft ambient glow */}
      <div
        className="absolute left-1/2 top-0 h-[60vh] w-[120vw] -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(closest-side, color-mix(in srgb, var(--rose-glow) 18%, transparent), transparent)',
          opacity: 0.6 * intensity,
        }}
      />

      {/* Twinkling stars */}
      {stars.map((s, i) => (
        <motion.span
          key={`star-${i}`}
          className="absolute rounded-full bg-warm-white"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            boxShadow: '0 0 6px color-mix(in srgb, var(--warm-white) 70%, transparent)',
          }}
          initial={{ opacity: 0.2 }}
          animate={
            reduced
              ? { opacity: 0.5 }
              : { opacity: [0.15, 0.9, 0.15], scale: [1, 1.25, 1] }
          }
          transition={{
            duration: s.duration,
            delay: s.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Floating hearts */}
      {!reduced &&
        hearts.map((h, i) => (
          <motion.span
            key={`heart-${i}`}
            className="absolute select-none"
            style={{
              left: `${h.left}%`,
              fontSize: h.size,
              opacity: h.opacity,
            }}
            initial={{ y: '110vh' }}
            animate={{ y: '-15vh', x: [0, 12, -12, 0] }}
            transition={{
              y: {
                duration: h.duration,
                delay: h.delay,
                repeat: Infinity,
                ease: 'linear',
              },
              x: {
                duration: h.duration / 2,
                delay: h.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              },
            }}
          >
            <span style={{ color: 'var(--rose)' }}>♥</span>
          </motion.span>
        ))}
    </div>
  )
}
