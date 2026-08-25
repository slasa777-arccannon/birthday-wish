'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

interface UseAudioOptions {
  src: string | null
  initialVolume?: number
}

interface UseAudioReturn {
  isPlaying: boolean
  isMuted: boolean
  isReady: boolean
  /** True when a src was provided but the file could not be loaded */
  hasError: boolean
  play: () => Promise<void>
  pause: () => void
  toggleMute: () => void
  /** Smoothly fade volume to a target (0–1) over a duration in ms */
  fadeTo: (target: number, durationMs?: number) => void
}

/**
 * Lightweight audio controller built on a single <audio> element.
 * Handles autoplay restrictions, missing files, mute, and volume fading.
 */
export function useAudio({
  src,
  initialVolume = 0.4,
}: UseAudioOptions): UseAudioReturn {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const fadeFrame = useRef<number | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [isReady, setIsReady] = useState(false)
  const [hasError, setHasError] = useState(false)

  // Create the audio element once.
  useEffect(() => {
    if (!src) return
    const audio = new Audio(src)
    audio.loop = true
    audio.preload = 'auto'
    audio.volume = initialVolume
    audioRef.current = audio

    const onReady = () => setIsReady(true)
    const onError = () => setHasError(true)
    const onPlay = () => setIsPlaying(true)
    const onPause = () => setIsPlaying(false)

    audio.addEventListener('canplaythrough', onReady)
    audio.addEventListener('error', onError)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)

    return () => {
      audio.removeEventListener('canplaythrough', onReady)
      audio.removeEventListener('error', onError)
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.pause()
      audioRef.current = null
      if (fadeFrame.current) cancelAnimationFrame(fadeFrame.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src])

  const play = useCallback(async () => {
    const audio = audioRef.current
    if (!audio) return
    try {
      await audio.play()
    } catch {
      // Autoplay was blocked — caller can surface a manual play button.
      setIsPlaying(false)
    }
  }, [])

  const pause = useCallback(() => {
    audioRef.current?.pause()
  }, [])

  const toggleMute = useCallback(() => {
    const audio = audioRef.current
    if (!audio) {
      setIsMuted((m) => !m)
      return
    }
    audio.muted = !audio.muted
    setIsMuted(audio.muted)
  }, [])

  const fadeTo = useCallback((target: number, durationMs = 800) => {
    const audio = audioRef.current
    if (!audio) return
    if (fadeFrame.current) cancelAnimationFrame(fadeFrame.current)

    const start = audio.volume
    const clamped = Math.min(1, Math.max(0, target))
    const startTime = performance.now()

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs)
      audio.volume = start + (clamped - start) * t
      if (t < 1) {
        fadeFrame.current = requestAnimationFrame(step)
      }
    }
    fadeFrame.current = requestAnimationFrame(step)
  }, [])

  return { isPlaying, isMuted, isReady, hasError, play, pause, toggleMute, fadeTo }
}
