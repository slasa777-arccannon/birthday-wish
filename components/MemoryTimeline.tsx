'use client'

import { useRef } from 'react'
import { motion } from 'framer-motion'
import { Calendar, ChevronLeft, ChevronRight, Heart } from 'lucide-react'
import { memories } from '@/data/memories'
import { SafeImage } from '@/components/SafeImage'
import { SceneButton } from '@/components/SceneButton'

interface MemoryTimelineProps {
  onContinue: () => void
}

/**
 * Screen 3 — a swipeable, horizontally scrolling timeline of memories.
 * Cards animate into view as they're revealed. Reads from data/memories.ts.
 */
export function MemoryTimeline({ onContinue }: MemoryTimelineProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  const scrollBy = (dir: 1 | -1) => {
    const el = scrollRef.current
    if (!el) return
    const amount = Math.min(el.clientWidth * 0.8, 360)
    el.scrollBy({ left: amount * dir, behavior: 'smooth' })
  }

  const isEmpty = memories.length === 0

  return (
    <section
      className="relative flex min-h-[100dvh] flex-col items-center justify-center px-4 py-16"
      aria-label="Our memories"
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        className="mb-8 text-center"
      >
        <p className="mb-2 text-sm tracking-[0.2em] text-lavender/80 uppercase">
          A little timeline
        </p>
        <h2 className="font-heading text-5xl text-warm-white text-glow-soft sm:text-6xl">
          Our story, so far
        </h2>
      </motion.div>

      {isEmpty ? (
        // Graceful fallback when no memories have been added yet.
        <div className="glass mx-auto max-w-sm rounded-3xl px-6 py-10 text-center">
          <Heart className="mx-auto mb-3 h-7 w-7 text-rose" />
          <p className="text-sm leading-relaxed text-warm-white/80">
            Add your favorite moments in{' '}
            <span className="text-rose-glow">data/memories.ts</span> and they
            will bloom right here.
          </p>
        </div>
      ) : (
        <div className="relative w-full max-w-5xl">
          {/* Scroll controls (hidden on small touch screens) */}
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label="Previous memory"
            className="glass absolute left-1 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-warm-white sm:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label="Next memory"
            className="glass absolute right-1 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-warm-white sm:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div
            ref={scrollRef}
            className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-2 pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {memories.map((m, i) => (
              <motion.article
                key={m.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.6, delay: (i % 2) * 0.1 }}
                className="glass w-[78vw] max-w-[320px] shrink-0 snap-center overflow-hidden rounded-3xl"
              >
                <SafeImage
                  src={m.image}
                  alt={m.title}
                  className="h-48 w-full object-cover"
                  fallbackLabel="Add a photo in /public/assets/photos"
                />
                <div className="p-5 text-left">
                  <div className="mb-2 flex items-center gap-1.5 text-xs text-lavender">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{m.date}</span>
                  </div>
                  <h3 className="font-heading text-3xl leading-none text-warm-white">
                    {m.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-warm-white/75">
                    {m.message}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
          <p className="mt-1 text-center text-xs text-warm-white/50 sm:hidden">
            Swipe to relive each moment
          </p>
        </div>
      )}

      <div className="mt-10">
        <SceneButton label="There's more" onClick={onContinue} />
      </div>
    </section>
  )
}
