'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail } from 'lucide-react'
import { letter } from '@/data/letter'
import { config } from '@/data/config'
import { useTypewriter } from '@/hooks/use-typewriter'
import { SceneButton } from '@/components/SceneButton'

interface LetterProps {
  onContinue: () => void
}

/**
 * Screen 6 — a sealed envelope that opens into a full letter, typed out
 * paragraph by paragraph. Reads from data/letter.ts.
 */
export function Letter({ onContinue }: LetterProps) {
  const [opened, setOpened] = useState(false)
  const fullText = [
    letter.salutation,
    '',
    ...letter.paragraphs.flatMap((p) => [p, '']),
    letter.signoff,
    letter.signature,
  ].join('\n')

  const { displayed, done } = useTypewriter({
    text: fullText,
    speed: 22,
    startDelay: 400,
    enabled: opened,
  })

  return (
    <section
      className="relative flex min-h-[100dvh] flex-col items-center justify-center px-6 py-16 text-center"
      aria-label="A letter for you"
    >
      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.div
            key="envelope"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col items-center"
          >
            <p className="mb-8 text-sm tracking-[0.2em] text-lavender/80 uppercase">
              One more thing
            </p>
            <motion.button
              type="button"
              onClick={() => setOpened(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              aria-label="Open the letter"
              className="glass relative flex h-40 w-56 flex-col items-center justify-center gap-3 rounded-2xl"
            >
              <motion.span
                animate={{ scale: [1, 1.06, 1] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Mail className="h-10 w-10 text-rose-glow" strokeWidth={1.2} />
              </motion.span>
              <span className="text-xs tracking-widest text-warm-white/70 uppercase">
                Tap to open
              </span>
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key="letter"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="glass w-full max-w-lg rounded-3xl px-7 py-10 text-left sm:px-10"
          >
            <p className="whitespace-pre-line font-heading text-2xl leading-relaxed text-warm-white sm:text-3xl">
              {displayed}
              {!done && (
                <span className="ml-0.5 inline-block animate-pulse text-rose-glow">
                  |
                </span>
              )}
            </p>

            <AnimatePresence>
              {done && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                  className="mt-8 flex justify-center"
                >
                  <SceneButton label={`For you, ${config.girlfriendName}`} onClick={onContinue} />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
