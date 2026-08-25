'use client'

import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { config } from '@/data/config'
import type { SceneId } from '@/types'
import { ParticleField } from '@/components/ParticleField'
import { AudioController } from '@/components/AudioController'
import { Loader } from '@/components/Loader'
import { IntroScreen } from '@/components/IntroScreen'
import { BirthdayReveal } from '@/components/BirthdayReveal'
import { RoseBloom } from '@/components/RoseBloom'
import { MemoryTimeline } from '@/components/MemoryTimeline'
import { TimerTreeScene } from '@/components/TimerTreeScene'
import { BloomingNightGarden } from '@/components/BloomingNightGarden'
import { ButterflyHearts } from '@/components/ButterflyHearts'
import { Letter } from '@/components/Letter'
import { FinalScene } from '@/components/FinalScene'

const ORDER: SceneId[] = [
  'loader',
  'intro',
  'reveal',
  'rosebloom',
  'memories',
  'timetree',
  'hearts',
  'surprises',
  'letter',
  'final',
]

/** Per-scene background music volume + particle intensity for emotional pacing. */
const SCENE_TUNING: Record<SceneId, { volume: number; intensity: number; hearts: number; stars: number }> = {
  loader: { volume: 0, intensity: 0.6, hearts: 0, stars: 30 },
  intro: { volume: 0.35, intensity: 1, hearts: 14, stars: 46 },
  reveal: { volume: 0.55, intensity: 1.1, hearts: 12, stars: 40 },
  rosebloom: { volume: 0.45, intensity: 0.7, hearts: 4, stars: 34 },
  memories: { volume: 0.45, intensity: 0.9, hearts: 8, stars: 36 },
  timetree: { volume: 0.42, intensity: 0.8, hearts: 6, stars: 34 },
  hearts: { volume: 0.45, intensity: 0.95, hearts: 6, stars: 36 },
  surprises: { volume: 0.4, intensity: 0.9, hearts: 6, stars: 44 },
  letter: { volume: 0.35, intensity: 0.6, hearts: 4, stars: 30 },
  final: { volume: 0.3, intensity: 0.4, hearts: 3, stars: 22 },
}

/**
 * Top-level orchestrator: owns the current scene, the audio state, and the
 * cross-fade transitions between screens for the whole journey.
 */
export function Experience() {
  const [scene, setScene] = useState<SceneId>('loader')
  const [started, setStarted] = useState(false)
  const [candleBoost, setCandleBoost] = useState(0)

  const tuning = SCENE_TUNING[scene]
  const goTo = (next: SceneId) => setScene(next)

  const advance = () => {
    const idx = ORDER.indexOf(scene)
    if (idx < ORDER.length - 1) goTo(ORDER[idx + 1])
  }

  const volume = useMemo(
    () => Math.min(1, tuning.volume + candleBoost),
    [tuning.volume, candleBoost],
  )

  const restart = () => {
    setCandleBoost(0)
    setScene('intro')
  }

  return (
    <main className="relative min-h-[100dvh] w-full overflow-hidden">
      {/* Ambient background, tuned per scene */}
      <ParticleField
        key={`pf-${scene}`}
        heartCount={tuning.hearts}
        starCount={tuning.stars}
        intensity={tuning.intensity}
      />

      {/* Music control (autoplay attempt + manual fallback) */}
      {scene !== 'loader' && (
        <AudioController src={config.backgroundMusic} volume={volume} started={started} />
      )}

      {/* Scene cross-fade */}
      <div className="relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={scene}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
          >
            {scene === 'loader' && (
              <Loader
                onDone={() => {
                  setStarted(true)
                  advance()
                }}
              />
            )}
            {scene === 'intro' && <IntroScreen onContinue={advance} />}
            {scene === 'reveal' && (
              <BirthdayReveal onContinue={advance} onCandleOut={() => setCandleBoost(0.15)} />
            )}
            {scene === 'rosebloom' && <RoseBloom onContinue={advance} />}
            {scene === 'memories' && <MemoryTimeline onContinue={advance} />}
            {scene === 'timetree' && <TimerTreeScene onContinue={advance} />}
            {scene === 'hearts' && <BloomingNightGarden onContinue={advance} />}
            {scene === 'surprises' && <ButterflyHearts onContinue={advance} />}
            {scene === 'letter' && <Letter onContinue={advance} />}
            {scene === 'final' && <FinalScene onReplay={restart} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  )
}
