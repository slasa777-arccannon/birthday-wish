'use client'

import { motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'

interface SceneButtonProps {
  label: string
  onClick: () => void
  /** Visual emphasis. */
  variant?: 'solid' | 'ghost'
}

/** Shared button used to advance between scenes, styled to match the theme. */
export function SceneButton({
  label,
  onClick,
  variant = 'solid',
}: SceneButtonProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
      className={
        variant === 'solid'
          ? 'group inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 text-sm font-medium text-primary-foreground shadow-[0_0_24px_color-mix(in_srgb,var(--rose-glow)_45%,transparent)] transition-shadow hover:shadow-[0_0_38px_color-mix(in_srgb,var(--rose-glow)_60%,transparent)]'
          : 'group inline-flex items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--lavender)_35%,transparent)] px-7 py-3 text-sm font-medium text-warm-white/90 transition-colors hover:bg-[color-mix(in_srgb,var(--lavender)_12%,transparent)]'
      }
    >
      {label}
      <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
    </motion.button>
  )
}
