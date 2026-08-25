'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useReducedMotion } from '@/hooks/use-reduced-motion'

interface RoseBloomProps {
  onContinue: () => void
}

const PETAL_LAYERS = [
  { count: 4, width: 24, height: 46, curl: 78, delay: 0, depth: 2 },
  { count: 5, width: 34, height: 58, curl: 65, delay: 0.25, depth: 9 },
  { count: 6, width: 46, height: 72, curl: 48, delay: 0.55, depth: 18 },
  { count: 7, width: 58, height: 88, curl: 22, delay: 0.90, depth: 30 },
  { count: 8, width: 72, height: 104, curl: -5, delay: 1.30, depth: 44 },
  { count: 9, width: 86, height: 118, curl: -25, delay: 1.75, depth: 60 },
  { count: 10, width: 98, height: 130, curl: -48, delay: 2.25, depth: 76 },
]

/**
 * Screen 2.5 — a rose blooms from a single stem, petal layer by petal
 * layer, as a transition into the memories that follow. Auto-advances,
 * but can be skipped with a tap.
 */
export function RoseBloom({ onContinue }: RoseBloomProps) {
  const reduced = useReducedMotion()
  const [done, setDone] = useState(false)

  useEffect(() => {
    const showHint = setTimeout(() => setDone(true), reduced ? 200 : 2800)
    const advance = setTimeout(onContinue, reduced ? 500 : 8000)
    return () => {
      clearTimeout(showHint)
      clearTimeout(advance)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced])

  return (
    <motion.section
      className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-6 text-center"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
      aria-label="A rose blooms for you"
      role="button"
      tabIndex={0}
      onClick={onContinue}
    >
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
        className="mb-10 text-sm tracking-[0.2em] text-lavender/80 uppercase"
      >
        Something grew, just for you
      </motion.p>

      <div
        className="relative flex h-[420px] w-[320px] items-end justify-center"
        style={{
          perspective: 1200,
          transformStyle: 'preserve-3d',
          transform: 'rotateX(-22deg)',
        }}
      >
        {/* Stem */}
        <motion.div
          className="absolute bottom-0 left-1/2 w-[10px] -translate-x-1/2 rounded-full bg-gradient-to-t from-[#2f6b3a] to-[#4f9a5c]"
          initial={{ height: 0 }}
          animate={{ height: 250 }}
          transition={{ duration: 2.2, ease: 'easeOut' }}
        />
        {/* Leaves */}
        <motion.span
          className="absolute bottom-10 left-[calc(50%-2px)] h-7 w-14 -translate-x-full rounded-l-full rounded-tr-full bg-[#4f9a5c]"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        />
        <motion.span
          className="absolute bottom-16 left-[calc(50%+2px)] h-7 w-14 rounded-r-full rounded-tl-full bg-[#4f9a5c]"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.65 }}
        />

        {/* Bloom head */}
        <div
          className="absolute bottom-[245px] left-1/2 -translate-x-1/2"
          style={{
            perspective: 900,
            transformStyle: 'preserve-3d',
          }}
        >
          <motion.div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl"
            style={{
              width: 160,
              height: 160,
              background:
                'radial-gradient(closest-side, color-mix(in srgb, var(--rose-glow) 45%, transparent), transparent)',
            }}
            animate={{ opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          />
          {PETAL_LAYERS.map((layer, li) =>
            Array.from({ length: layer.count }).map((_, i) => {
              const angleStep = 360 / layer.count
              const layerOffset = li * 24
              const angle = layerOffset + i * angleStep
              const scale = 1
              return (
                <motion.span
                  key={`${li}-${i}`}
                  className="absolute left-1/2 bottom-0 origin-bottom rounded-[50%_50%_35%_35%]"
                  initial={{
                    opacity: 0,
                  }}
                  animate={{
                    opacity: 1,
                  }}
                  transition={{
                    duration: 1.8,
                    delay: 0.9 + layer.delay,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{
                    width: layer.width,
                    height: layer.height,
                    background:
                      li === 0
                        ? 'linear-gradient(to bottom, #c94f82, #7d2850)'
                        : li === 1
                          ? 'linear-gradient(to bottom, #e06b9a, #a83263)'
                          : li === 2
                            ? 'linear-gradient(to bottom, #ed80aa, #bd4778)'
                            : li === 3
                              ? 'linear-gradient(to bottom, #f294b9, #cf5b88)'
                              : li === 4
                                ? 'linear-gradient(to bottom, #f7a6c7, #d96b96)'
                                : li === 5
                                  ? 'linear-gradient(to bottom, #e584a2 0%, #b94f70 40%, #7b304b 75%, #411a27 100%)'
                                  : 'linear-gradient(to bottom, #f2a2bc 0%, #d46a8b 40%, #913b59 75%, #4f202f 100%)',
                    transform: `
                      translateX(-50%)
                      rotateY(${angle}deg)
                      translateZ(${layer.depth}px)
                      rotateX(${layer.curl}deg)
                      scale(${scale})
                    `,
                    transformStyle: 'preserve-3d',
                    backfaceVisibility: 'hidden',
                  }}
                />
              )
            }),
          )}
          <motion.div
            className="absolute left-1/2 bottom-0 rounded-full"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1, delay: 1.8 }}
            style={{
              width: 28,
              height: 28,
              transform: 'translateX(-50%) translateZ(70px)',
              background:
                'radial-gradient(circle at 35% 30%, #ffd1e1, #d85a88 55%, #8f3158)',
              boxShadow: '0 0 25px rgba(255, 130, 180, 0.45)',
              transformStyle: 'preserve-3d',
            }}
          />
        </div>
        <motion.div
          className="absolute bottom-[170px] left-1/2 h-8 w-8 -translate-x-1/2"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.2 }}
          style={{
            background: 'linear-gradient(to bottom, #5fae68, #24552d)',
            clipPath: 'polygon(50% 0%, 100% 100%, 50% 75%, 0% 100%)',
          }}
        />
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: done ? 1 : 0 }}
        transition={{ duration: 0.8 }}
        className="mt-10 text-xs tracking-widest text-warm-white/50 uppercase"
      >
        Tap anywhere to continue
      </motion.p>
    </motion.section>
  )
}
