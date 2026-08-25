'use client'

import { motion } from 'framer-motion'
import { SceneButton } from '@/components/SceneButton'

interface TimerTreeSceneProps {
  onContinue: () => void
}

export function TimerTreeScene({ onContinue }: TimerTreeSceneProps) {
  return (
    <section className="relative min-h-[100dvh] w-full overflow-hidden bg-black">
      <iframe
        src="/scenes/timer-tree/index.html"
        title="Our story tree"
        className="absolute inset-0 h-full w-full border-0"
        loading="eager"
      />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 8, duration: 1 }}
        className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2"
      >
        <SceneButton label="Keep going" onClick={onContinue} />
      </motion.div>
    </section>
  )
}
