'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Volume2, VolumeX, Music } from 'lucide-react'
import { useAudio } from '@/hooks/use-audio'

interface AudioControllerProps {
  src: string | null
  volume?: number
  started: boolean
}

export function AudioController({
  src,
  volume = 0.4,
  started,
}: AudioControllerProps) {
  const { isPlaying, isMuted, hasError, play, toggleMute, fadeTo } = useAudio({
    src,
    initialVolume: volume,
  })

  const [showBanner, setShowBanner] = useState(false)

  useEffect(() => {
    if (started && src && !isPlaying) {
      void play()
      const t = setTimeout(() => {
        setShowBanner(true)
      }, 1500)
      return () => clearTimeout(t)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, src])

  useEffect(() => {
    if (isPlaying) setShowBanner(false)
  }, [isPlaying])

  useEffect(() => {
    if (isPlaying) fadeTo(volume, 1200)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [volume, isPlaying])

  const noMusic = !src || hasError

  const handlePlay = () => {
    if (noMusic) return
    if (!isPlaying) {
      void play()
      setShowBanner(false)
    } else {
      toggleMute()
    }
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="fixed right-4 top-4 z-50"
      >
        <button
          type="button"
          onClick={handlePlay}
          aria-label="Toggle music"
          disabled={noMusic}
          className="glass flex h-11 w-11 items-center justify-center rounded-full text-warm-white transition-transform duration-300 hover:scale-105 active:scale-95 disabled:opacity-40"
        >
          {noMusic ? (
            <Music className="h-5 w-5 opacity-70" />
          ) : !isPlaying || isMuted ? (
            <VolumeX className="h-5 w-5" />
          ) : (
            <Volume2 className="h-5 w-5" />
          )}
        </button>
      </motion.div>

      <AnimatePresence>
        {showBanner && !isPlaying && !noMusic && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.5 }}
            className="fixed bottom-8 left-1/2 z-50 -translate-x-1/2"
          >
            <button
              type="button"
              onClick={handlePlay}
              className="flex items-center gap-2 rounded-full bg-rose-glow px-6 py-3 text-sm font-medium text-white shadow-[0_0_24px_color-mix(in_srgb,var(--rose-glow)_60%,transparent)] transition-transform hover:scale-105 active:scale-95"
            >
              <Music className="h-4 w-4" />
              Tap to play music 🎵
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}