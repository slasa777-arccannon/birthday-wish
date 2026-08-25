'use client'

import { useEffect, useRef } from 'react'

interface StardustHeartProps {
  className?: string
}

/**
 * The finale visual — 15,000 particles assemble into a heart made of
 * stardust. Drag / swipe to rotate it. Ported from the standalone
 * Stardust Heart.html canvas prototype into a self-contained component.
 */
export function StardustHeart({ className = '' }: StardustHeartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0
    let height = 0
    let rafId = 0
    let time = 0
    let angleX = 0
    let angleY = 0.15
    let isDragging = false
    let lastX = 0
    let lastY = 0

    const parent = canvas.parentElement
    const resize = () => {
      const w = parent?.clientWidth ?? window.innerWidth
      const h = parent?.clientHeight ?? window.innerHeight
      width = canvas.width = w
      height = canvas.height = h
    }
    resize()

    type Particle = {
      x: number
      y: number
      z: number
      targetX: number
      targetY: number
      targetZ: number
      color: string
      size: number
      progress: number
      assembleSpeed: number
      offset: number
    }

    const PARTICLE_COUNT = 6000
    const particles: Particle[] = []
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const t = Math.random() * Math.PI * 2
      particles.push({
        x: (Math.random() - 0.5) * width * 1.5,
        y: (Math.random() - 0.5) * height * 1.5,
        z: (Math.random() - 0.5) * 1000,
        targetX: 16 * Math.pow(Math.sin(t), 3) * 8,
        targetY:
          -(
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)
          ) * 8,
        targetZ: (Math.random() - 0.5) * 110,
        color: `hsl(${Math.random() * 50 + 325}, 100%, ${Math.random() * 40 + 50}%)`,
        size: Math.random() * 2.2 + 0.8,
        progress: 0,
        assembleSpeed: Math.random() * 0.001 + 0.003,
        offset: Math.random() * Math.PI * 2,
      })
    }

    type Firefly = { x: number; y: number; z: number; size: number; alpha: number }
    const fireflies: Firefly[] = []
    for (let i = 0; i < 90; i++) {
      fireflies.push({
        x: (Math.random() - 0.5) * 700,
        y: (Math.random() - 0.5) * 700,
        z: (Math.random() - 0.5) * 700,
        size: Math.random() * 1.5 + 0.5,
        alpha: Math.random(),
      })
    }

    const start = (x: number, y: number) => {
      isDragging = true
      lastX = x
      lastY = y
    }
    const move = (x: number, y: number) => {
      if (!isDragging) return
      angleY += (x - lastX) * 0.007
      angleX += (y - lastY) * 0.007
      lastX = x
      lastY = y
    }
    const end = () => {
      isDragging = false
    }

    const onPointerDown = (e: PointerEvent) => start(e.clientX, e.clientY)
    const onPointerMove = (e: PointerEvent) => move(e.clientX, e.clientY)
    const onPointerUp = () => end()

    canvas.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('resize', resize)

    const animate = () => {
      ctx.fillStyle = 'rgba(9,2,14,0.22)'
      ctx.fillRect(0, 0, width, height)
      const cx = width / 2
      const cy = height / 2
      time += 0.03

      fireflies.forEach((f) => {
        f.z -= 0.4
        if (f.z < -350) f.z = 350
        const scale = 320 / (320 + f.z)
        const x = f.x * scale + cx
        const y = f.y * scale + cy
        if (x >= 0 && x <= width && y >= 0 && y <= height) {
          ctx.fillStyle = `rgba(255,180,220,${Math.abs(Math.sin(time + f.alpha)) * 0.4})`
          ctx.fillRect(x, y, f.size * scale, f.size * scale)
        }
      })

      const cosX = Math.cos(angleX)
      const sinX = Math.sin(angleX)
      const cosY = Math.cos(angleY)
      const sinY = Math.sin(angleY)

      particles.forEach((p) => {
        if (p.progress < 1) {
          p.progress = Math.min(1, p.progress + p.assembleSpeed)
        }
        const progress = 1 - Math.pow(1 - p.progress, 3)
        const bx = p.x + (p.targetX - p.x) * progress
        const by = p.y + (p.targetY - p.y) * progress
        const bz = p.z + (p.targetZ - p.z) * progress
        const wave = p.progress >= 1 ? Math.sin(time * 2 + p.offset) * 0.06 + 1 : 1
        const px = bx * wave
        const py = by * wave
        const pz = bz * wave

        const y1 = py * cosX - pz * sinX
        const z1 = py * sinX + pz * cosX
        const x2 = px * cosY + z1 * sinY
        const z2 = -px * sinY + z1 * cosY
        const perspective = 400 / (400 + z2)

        ctx.beginPath()
        ctx.arc(
          x2 * perspective + cx,
          y1 * perspective + cy,
          Math.max(0.6, p.size * perspective),
          0,
          Math.PI * 2,
        )
        ctx.fillStyle = p.color
        ctx.fill()
      })

      rafId = requestAnimationFrame(animate)
    }
    rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      canvas.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className={`touch-none ${className}`}
      aria-label="A heart made of stardust — drag to rotate"
      role="img"
    />
  )
}
