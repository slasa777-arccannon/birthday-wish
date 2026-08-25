'use client'

import { useState } from 'react'
import { ImageOff } from 'lucide-react'

interface SafeImageProps {
  src?: string
  alt: string
  className?: string
  /** Shown when no src is provided or the image fails to load. */
  fallbackLabel?: string
}

/**
 * An <img> wrapper that lazy-loads and shows a soft fallback if the image is
 * missing or fails to load — so empty asset folders never break the layout.
 */
export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel = 'Add your photo here',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false)
  const showFallback = !src || failed

  if (showFallback) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-[color-mix(in_srgb,var(--lavender)_10%,transparent)] text-center text-muted-foreground ${className}`}
        role="img"
        aria-label={`${alt} (placeholder)`}
      >
        <ImageOff className="h-6 w-6 opacity-60" />
        <span className="px-3 text-xs leading-relaxed opacity-70">
          {fallbackLabel}
        </span>
      </div>
    )
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src || '/placeholder.svg'}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  )
}
