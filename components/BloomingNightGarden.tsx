'use client'

import { motion } from 'framer-motion'
import { SceneButton } from '@/components/SceneButton'

interface BloomingNightGardenProps {
  onContinue: () => void
}

export function BloomingNightGarden({ onContinue }: BloomingNightGardenProps) {
  return (
    <section className="relative min-h-[100dvh] w-full overflow-hidden bg-black">
      <iframe
        src="/scenes/blooming-night/index.html"
        title="Blooming night garden"
        className="absolute inset-0 h-full w-full border-0"
        loading="eager"
      />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 8.8, duration: 1 }}
        className="pointer-events-auto absolute bottom-10 left-1/2 z-50 -translate-x-1/2"
      >
        <SceneButton label="Keep going" onClick={onContinue} />
      </motion.div>
    </section>
  )
}
