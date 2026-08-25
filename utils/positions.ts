/**
 * Generate `count` positions (in percentages) that don't overlap within a
 * minimum distance. Falls back gracefully if it can't place them all.
 */
export function generatePositions(
  count: number,
  minDistance = 18,
  bounds = { minX: 8, maxX: 92, minY: 38, maxY: 88 },
): { x: number; y: number }[] {
  const positions: { x: number; y: number }[] = []
  const maxAttempts = count * 40

  let attempts = 0
  while (positions.length < count && attempts < maxAttempts) {
    attempts++
    const x = bounds.minX + Math.random() * (bounds.maxX - bounds.minX)
    const y = bounds.minY + Math.random() * (bounds.maxY - bounds.minY)
    const tooClose = positions.some(
      (p) => Math.hypot(p.x - x, p.y - y) < minDistance,
    )
    if (!tooClose) positions.push({ x, y })
  }

  // If we couldn't place enough without overlap, fill the rest on a loose grid.
  while (positions.length < count) {
    const i = positions.length
    const cols = Math.ceil(Math.sqrt(count))
    positions.push({
      x: bounds.minX + ((i % cols) / cols) * (bounds.maxX - bounds.minX),
      y:
        bounds.minY +
        (Math.floor(i / cols) / cols) * (bounds.maxY - bounds.minY),
    })
  }

  return positions
}

/** Deterministic pseudo-random from a seed string (stable across renders). */
export function seededRandom(seed: string): number {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return ((h >>> 0) % 10000) / 10000
}
