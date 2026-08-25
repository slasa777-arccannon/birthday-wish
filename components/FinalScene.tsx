'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, X } from 'lucide-react'
import { config } from '@/data/config'
import { useTypewriter } from '@/hooks/use-typewriter'
import { StardustHeart } from '@/components/StardustHeart'

interface FinalSceneProps {
  /** Restart the whole experience from the intro. */
  onReplay: () => void
}

const LINE_ONE = 'You became my favorite part of every story'

/**
 * Screen 8 — the grand finale. A heart of 15,000 drifting particles
 * assembles itself; drag it, then read the last of the message.
 */
export function FinalScene({ onReplay }: FinalSceneProps) {
  const [showSecond, setShowSecond] = useState(false)
  const [popup, setPopup] = useState(false)

  const { displayed, done } = useTypewriter({ text: LINE_ONE, speed: 55, startDelay: 900 })

  useEffect(() => {
    if (done) {
      const t = setTimeout(() => setShowSecond(true), 600)
      return () => clearTimeout(t)
    }
  }, [done])

  return (
    <section
      className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-6 py-14 text-center"
      aria-label="A final message"
    >
      {/* Draggable stardust heart backdrop */}
      <div className="absolute inset-0 -z-0">
        <StardustHeart className="h-full w-full" />
      </div>

      <div className="relative z-10 mt-[38vh] flex flex-col items-center sm:mt-[42vh]">
        <p className="min-h-[2.5rem] font-heading text-3xl leading-tight text-warm-white text-glow sm:text-5xl">
          {displayed}
          {!done && <span className="ml-0.5 inline-block animate-pulse text-rose-glow">|</span>}
        </p>

        <AnimatePresence>
          {showSecond && (
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2 }}
              className="mx-auto mt-5 max-w-md text-pretty text-base leading-relaxed text-warm-white/85"
            >
              {config.endingMessage}
            </motion.p>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showSecond && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.6 }}
              className="mt-8 flex flex-col items-center gap-4"
            >
              <p className="text-[11px] tracking-widest text-warm-white/45 uppercase">
                Drag the heart above
              </p>
              <motion.button
                type="button"
                onClick={() => setPopup(true)}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3.5 text-sm font-medium text-primary-foreground shadow-[0_0_28px_color-mix(in_srgb,var(--rose-glow)_50%,transparent)]"
              >
                <Heart className="h-4 w-4" fill="currentColor" />
                One Last Surprise
              </motion.button>
              <button
                type="button"
                onClick={onReplay}
                className="text-xs tracking-widest text-warm-white/50 underline-offset-4 transition-colors hover:text-warm-white/80 hover:underline"
              >
                REPLAY FROM THE START
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Final popup */}
      <AnimatePresence>
        {popup && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center px-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPopup(false)}
            role="dialog"
            aria-modal="true"
            aria-label="One last surprise"
          >
            <div className="absolute inset-0 bg-[color-mix(in_srgb,var(--deep-1)_82%,transparent)] backdrop-blur-md" />
            <motion.div
              className="glass relative z-10 w-full max-w-sm rounded-3xl p-8 text-center"
              initial={{ scale: 0.8, y: 24 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 24 }}
              transition={{ duration: 0.5 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setPopup(false)}
                aria-label="Close"
                className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-warm-white/70 transition-colors hover:bg-white/10 hover:text-warm-white"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="mb-4 text-5xl">🎂</div>
              <h3 className="font-heading text-4xl text-rose-glow text-glow">
                Happy Birthday, {config.nickname}
              </h3>
              {/* EDIT ME — replace with your own final whisper */}
              <p className="mt-4 text-pretty text-sm leading-relaxed text-warm-white/85">
                Write the very last line here — the one thing you want
                her to fall asleep thinking about tonight.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
