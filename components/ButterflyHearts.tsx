'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { SceneButton } from '@/components/SceneButton'

interface ButterflyHeartsProps {
  onContinue: () => void
}

/* ---------- small numeric helpers (ported from romantic.js) ---------- */
const rand = (a: number, b: number) => a + Math.random() * (b - a)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)

/** Draws a filled heart shape, tip pointing down. */
function heartShape(c: CanvasRenderingContext2D, x: number, top: number, w: number, h: number) {
  c.beginPath()
  c.moveTo(x, top + h * 0.28)
  c.bezierCurveTo(x, top, x - w * 0.5, top, x - w * 0.5, top + h * 0.28)
  c.bezierCurveTo(x - w * 0.5, top + h * 0.6, x - w * 0.16, top + h * 0.8, x, top + h)
  c.bezierCurveTo(x + w * 0.16, top + h * 0.8, x + w * 0.5, top + h * 0.6, x + w * 0.5, top + h * 0.28)
  c.bezierCurveTo(x + w * 0.5, top, x, top, x, top + h * 0.28)
  c.closePath()
}

interface Voice {
  top: string
  mid: string
  btm: string
  glow: string
}

// Two butterfly color themes, tuned to the app's rose/lavender palette.
const VOICES: Voice[] = [
  { top: '#ffe3f0', mid: '#ff8fbf', btm: '#d94f8f', glow: 'rgba(255,143,191,0.42)' },
  { top: '#e6dcff', mid: '#cdb4ff', btm: '#8f6fd0', glow: 'rgba(205,180,255,0.42)' },
]

interface Butterfly {
  v: Voice
  ph: number
  speed: number
  ampX: number
  ampY: number
  size: number
  enter: number
  sx: number
  sy: number
  x: number
  y: number
  ang: number
  bank: number
  pts: { x: number; y: number; t: number }[]
  sparks: { x: number; y: number; t: number }[]
  lastSpark: number
  nextHeart: number
}

interface MiniHeart {
  x: number
  y: number
  vx: number
  vy: number
  ph: number
  age: number
  life: number
  v: Voice
  s: number
}

interface Shoot {
  x: number
  y: number
  vx: number
  vy: number
  age: number
  life: number
  pts: { x: number; y: number }[]
}

interface ConstPoint {
  x: number
  y: number
  ph: number
  delay: number
}

/**
 * Screen 5 — two butterflies drift across the night sky, trailing tiny
 * hearts and occasionally bursting into sparks when their paths cross.
 * A faint heart-shaped constellation resolves overhead as they settle.
 * Ported from the "Celestial Starfield & Butterfly Flight" scene in the
 * Moonlight Bloom reference project. Replaces the old tap-to-find surprises.
 */
export function ButterflyHearts({ onContinue }: ButterflyHeartsProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const reduced = useReducedMotion()
  const [showHint, setShowHint] = useState(false)

  useEffect(() => {
    const showT = setTimeout(() => setShowHint(true), reduced ? 200 : 4200)
    const advanceT = setTimeout(onContinue, reduced ? 600 : 9000)
    return () => {
      clearTimeout(showT)
      clearTimeout(advanceT)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let W = 0
    let H = 0
    let raf = 0
    let last = 0
    let t = 0
    let lastCross = 0
    let lastShoot = 0

    const butterflies: Butterfly[] = []
    let bHearts: MiniHeart[] = []
    let xBurst: { x: number; y: number; vx: number; vy: number; age: number; life: number }[] = []
    let shoots: Shoot[] = []
    let constellation: ConstPoint[] = []

    function resize() {
      const canvasEl = canvasRef.current
      if (!canvasEl) return
      W = canvasEl.clientWidth
      H = canvasEl.clientHeight
      const d = Math.min(window.devicePixelRatio || 1, 2)
      canvasEl.width = Math.round(W * d)
      canvasEl.height = Math.round(H * d)
      ctx!.setTransform(d, 0, 0, d, 0, 0)

      // Heart-shaped constellation (classic parametric heart curve).
      constellation = []
      const s = Math.min(W, H) * 0.024
      for (let i = 0; i < 13; i++) {
        const a = -Math.PI / 2 + (i / 12) * Math.PI * 2
        constellation.push({
          x: W * 0.5 + 16 * Math.pow(Math.sin(a), 3) * s,
          y:
            H * 0.46 -
            (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * s * 0.92,
          ph: rand(0, 6.28),
          delay: 0.6 + i * 0.16,
        })
      }

      if (butterflies.length === 0) {
        butterflies.push(
          {
            v: VOICES[0],
            ph: 0,
            speed: 0.5,
            ampX: 0.22,
            ampY: 0.17,
            size: 0.062,
            enter: 0,
            sx: W * -0.12,
            sy: H * 0.32,
            x: W * -0.12,
            y: H * 0.32,
            ang: 0,
            bank: 0,
            pts: [],
            sparks: [],
            lastSpark: 0,
            nextHeart: rand(1.4, 2.2),
          },
          {
            v: VOICES[1],
            ph: 2.4,
            speed: 0.58,
            ampX: 0.17,
            ampY: 0.13,
            size: 0.052,
            enter: 0,
            sx: W * 1.12,
            sy: H * 0.72,
            x: W * 1.12,
            y: H * 0.72,
            ang: 0,
            bank: 0,
            pts: [],
            sparks: [],
            lastSpark: 0,
            nextHeart: rand(1.4, 2.2),
          },
        )
      }
    }

    function butterflyPos(b: Butterfly, tt: number) {
      const u = tt * b.speed + b.ph
      return {
        x: W * 0.5 + Math.sin(u) * b.ampX * W * (1 + 0.16 * Math.sin(tt * 0.13 + b.ph)),
        y: H * 0.42 + Math.sin(2 * u) * b.ampY * H * 0.5 + Math.sin(u * 3 + 1.2) * H * 0.018,
      }
    }

    function updateButterflies(tt: number, dt: number) {
      for (const b of butterflies) {
        b.enter = Math.min(1, b.enter + dt * 0.5)
        const e = easeOutCubic(b.enter)
        const p2 = butterflyPos(b, tt)
        const p1 = butterflyPos(b, tt - 0.04)
        const ex = lerp(b.sx, p2.x, e)
        const ey = lerp(b.sy, p2.y, e)
        const ex1 = lerp(b.sx, p1.x, e)
        const ey1 = lerp(b.sy, p1.y, e)
        b.x = ex
        b.y = ey
        b.ang = Math.atan2(ey - ey1, ex - ex1)
        b.bank = Math.sin(2 * (tt * b.speed + b.ph)) * 0.24 * e
        b.pts.push({ x: ex, y: ey, t: tt })
        if (tt - b.lastSpark > 0.14) {
          b.lastSpark = tt
          b.sparks.push({ x: ex + rand(-3, 3), y: ey + rand(-3, 3), t: tt })
        }
        b.nextHeart -= dt
        if (b.nextHeart <= 0 && b.enter > 0.5) {
          b.nextHeart = rand(1.2, 2.1)
          bHearts.push({
            x: ex + rand(-6, 6),
            y: ey,
            vx: rand(-4, 4),
            vy: rand(-16, -26) * (H / 800),
            ph: rand(0, 6.28),
            age: 0,
            life: rand(1.5, 2.2),
            v: b.v,
            s: rand(0.4, 0.8) * (Math.min(W, H) / 800),
          })
        }
      }
      if (butterflies.length === 2) {
        const [b0, b1] = butterflies
        const d = Math.hypot(b0.x - b1.x, b0.y - b1.y)
        const thr = (b0.size + b1.size) * Math.min(W, H) * 1.3
        if (d < thr && tt - lastCross > 2.2) {
          lastCross = tt
          const mx = (b0.x + b1.x) / 2
          const my = (b0.y + b1.y) / 2
          for (let i = 0; i < 7; i++) {
            xBurst.push({
              x: mx,
              y: my,
              vx: rand(-42, 42) * (H / 800),
              vy: rand(-56, -12) * (H / 800),
              age: 0,
              life: rand(0.6, 1),
            })
          }
        }
      }
      if (tt > 2.2 && shoots.length < 2 && tt - lastShoot > rand(3.2, 5)) {
        lastShoot = tt
        shoots.push({
          x: rand(W * 0.55, W * 0.95),
          y: rand(H * 0.06, H * 0.3),
          vx: -rand(220, 300) * (W / 1440),
          vy: rand(70, 100) * (H / 800),
          age: 0,
          life: 1.1,
          pts: [],
        })
      }
    }

    function drawTrails(sc: number) {
      ctx!.save()
      ctx!.globalCompositeOperation = 'lighter'
      for (const b of butterflies) {
        for (let i = b.pts.length - 1; i >= 0; i--) {
          const p = b.pts[i]
          const k = (t - p.t) / 1.6
          if (k >= 1) {
            b.pts.splice(i, 1)
            continue
          }
          ctx!.globalAlpha = 0.8 * (1 - k)
          ctx!.fillStyle = b.v.mid
          ctx!.beginPath()
          ctx!.arc(p.x, p.y, (0.5 + 2.8 * (1 - k)) * sc, 0, Math.PI * 2)
          ctx!.fill()
        }
        for (let i = b.sparks.length - 1; i >= 0; i--) {
          const s = b.sparks[i]
          const k = (t - s.t) / 0.9
          if (k >= 1) {
            b.sparks.splice(i, 1)
            continue
          }
          ctx!.globalAlpha = 0.9 * (1 - k)
          ctx!.fillStyle = '#ffe1a0'
          ctx!.beginPath()
          ctx!.arc(s.x, s.y, (0.7 + 1.4 * (1 - k)) * sc, 0, Math.PI * 2)
          ctx!.fill()
        }
      }
      ctx!.restore()
      ctx!.globalAlpha = 1
    }

    function drawButterfly(b: Butterfly, sc: number) {
      const flap = Math.sin(t * 17 + b.ph * 2)
      const open = 0.24 + 0.76 * Math.abs(flap)
      const S = b.size * Math.min(W, H) * (1 + 0.05 * Math.sin(t * 9 + b.ph))
      ctx!.save()
      ctx!.translate(b.x, b.y)
      ctx!.rotate(b.ang + b.bank * (flap < 0 ? -1 : 1))

      ctx!.save()
      ctx!.globalCompositeOperation = 'lighter'
      const g = ctx!.createRadialGradient(0, 0, 0, 0, 0, S * 1.7)
      g.addColorStop(0, b.v.glow)
      g.addColorStop(1, 'rgba(255,255,255,0)')
      ctx!.fillStyle = g
      ctx!.beginPath()
      ctx!.arc(0, 0, S * 1.7, 0, Math.PI * 2)
      ctx!.fill()
      ctx!.restore()

      for (const side of [-1, 1]) {
        ctx!.save()
        ctx!.scale(side * open, open)
        const fw = S * 0.78
        const fh = S * 0.42
        ctx!.save()
        ctx!.translate(S * 0.28, -S * 0.34)
        ctx!.rotate(-0.3)
        const wg = ctx!.createLinearGradient(0, -fh, 0, fh)
        wg.addColorStop(0, b.v.top)
        wg.addColorStop(0.55, b.v.mid)
        wg.addColorStop(1, b.v.btm)
        ctx!.fillStyle = wg
        ctx!.beginPath()
        ctx!.ellipse(0, 0, fw, fh, 0, 0, Math.PI * 2)
        ctx!.fill()
        ctx!.restore()
        ctx!.fillStyle = 'rgba(255,255,255,0.8)'
        ctx!.beginPath()
        ctx!.arc(S * 0.52, -S * 0.34, S * 0.075, 0, Math.PI * 2)
        ctx!.fill()
        ctx!.save()
        ctx!.translate(S * 0.18, S * 0.3)
        ctx!.rotate(0.28)
        const hw = S * 0.5
        const hh = S * 0.34
        const hg = ctx!.createLinearGradient(0, -hh, 0, hh)
        hg.addColorStop(0, b.v.mid)
        hg.addColorStop(1, b.v.btm)
        ctx!.fillStyle = hg
        ctx!.beginPath()
        ctx!.ellipse(0, 0, hw, hh, 0, 0, Math.PI * 2)
        ctx!.fill()
        ctx!.restore()
        ctx!.restore()
      }

      ctx!.strokeStyle = 'rgba(255,220,240,0.9)'
      ctx!.lineWidth = Math.max(1, S * 0.035)
      ctx!.lineCap = 'round'
      ctx!.beginPath()
      ctx!.moveTo(S * 0.5, -S * 0.06)
      ctx!.quadraticCurveTo(S * 0.68, -S * 0.28, S * 0.82, -S * 0.3)
      ctx!.stroke()
      ctx!.beginPath()
      ctx!.moveTo(S * 0.5, S * 0.06)
      ctx!.quadraticCurveTo(S * 0.68, S * 0.28, S * 0.82, S * 0.3)
      ctx!.stroke()
      const bodyG = ctx!.createLinearGradient(0, -S * 0.1, 0, S * 0.1)
      bodyG.addColorStop(0, '#4a2a56')
      bodyG.addColorStop(1, '#241330')
      ctx!.fillStyle = bodyG
      ctx!.beginPath()
      ctx!.ellipse(S * 0.05, 0, S * 0.5, S * 0.09, 0, 0, Math.PI * 2)
      ctx!.fill()
      ctx!.fillStyle = b.v.top
      ctx!.beginPath()
      ctx!.arc(S * 0.52, 0, S * 0.09, 0, Math.PI * 2)
      ctx!.fill()
      ctx!.restore()
    }

    function drawMiniHeart(h: MiniHeart) {
      const k = h.age / h.life
      const S = h.s
      ctx!.save()
      ctx!.globalAlpha = Math.sin(k * Math.PI) * 0.9
      ctx!.save()
      ctx!.globalCompositeOperation = 'lighter'
      const og = ctx!.createRadialGradient(h.x, h.y, 0, h.x, h.y, S * 1.6)
      og.addColorStop(0, h.v.glow)
      og.addColorStop(1, 'rgba(255,255,255,0)')
      ctx!.fillStyle = og
      ctx!.beginPath()
      ctx!.arc(h.x, h.y, S * 1.6, 0, Math.PI * 2)
      ctx!.fill()
      ctx!.restore()
      const g = ctx!.createLinearGradient(0, h.y - S, 0, h.y + S)
      g.addColorStop(0, h.v.top)
      g.addColorStop(1, h.v.btm)
      ctx!.fillStyle = g
      heartShape(ctx!, h.x, h.y - S * 0.55, S, S * 0.95)
      ctx!.fill()
      ctx!.restore()
    }

    function drawParticles() {
      for (let i = bHearts.length - 1; i >= 0; i--) {
        const h = bHearts[i]
        h.age += 1 / 60
        h.vy += 5 / 60
        h.x += (h.vx + Math.sin(t * 2 + h.ph) * 7) / 60
        h.y += h.vy / 60
        if (h.age >= h.life) {
          bHearts.splice(i, 1)
          continue
        }
        drawMiniHeart(h)
      }
      ctx!.save()
      ctx!.globalCompositeOperation = 'lighter'
      for (let i = xBurst.length - 1; i >= 0; i--) {
        const p = xBurst[i]
        p.age += 1 / 60
        p.x += p.vx / 60
        p.y += p.vy / 60
        p.vy += 60 / 60
        const k = p.age / p.life
        if (k >= 1) {
          xBurst.splice(i, 1)
          continue
        }
        ctx!.globalAlpha = (1 - k) * 0.9
        ctx!.fillStyle = '#ffe1a0'
        ctx!.beginPath()
        ctx!.arc(p.x, p.y, 0.8 + 1.3 * (1 - k), 0, Math.PI * 2)
        ctx!.fill()
      }
      ctx!.restore()
      ctx!.globalAlpha = 1

      for (let i = shoots.length - 1; i >= 0; i--) {
        const s = shoots[i]
        s.age += 1 / 60
        s.x += s.vx / 60
        s.y += s.vy / 60
        s.pts.push({ x: s.x, y: s.y })
        if (s.pts.length > 26) s.pts.shift()
        if (s.age >= s.life) {
          shoots.splice(i, 1)
          continue
        }
        ctx!.save()
        ctx!.globalCompositeOperation = 'lighter'
        for (let j = 0; j < s.pts.length; j++) {
          const q = s.pts[j]
          const k = j / s.pts.length
          ctx!.globalAlpha = 0.7 * k
          ctx!.fillStyle = '#fff0e0'
          ctx!.beginPath()
          ctx!.arc(q.x, q.y, 0.6 + 2.2 * k, 0, Math.PI * 2)
          ctx!.fill()
        }
        const g = ctx!.createRadialGradient(s.x, s.y, 0, s.x, s.y, 14)
        g.addColorStop(0, 'rgba(255,255,255,0.95)')
        g.addColorStop(1, 'rgba(255,255,255,0)')
        ctx!.fillStyle = g
        ctx!.beginPath()
        ctx!.arc(s.x, s.y, 14, 0, Math.PI * 2)
        ctx!.fill()
        ctx!.restore()
      }
    }

    function drawConstellation() {
      const vis = constellation.map((st) => clamp01((t - st.delay) / 0.5))
      let avg = 0
      ctx!.save()
      ctx!.globalCompositeOperation = 'lighter'
      for (let i = 0; i < constellation.length - 1; i++) {
        const a = Math.min(vis[i], vis[i + 1]) * 0.4
        if (a <= 0) continue
        ctx!.strokeStyle = `rgba(255,220,240,${a})`
        ctx!.lineWidth = 1.1
        ctx!.beginPath()
        ctx!.moveTo(constellation[i].x, constellation[i].y)
        ctx!.lineTo(constellation[i + 1].x, constellation[i + 1].y)
        ctx!.stroke()
      }
      for (let i = 0; i < constellation.length; i++) {
        const st = constellation[i]
        const v = vis[i]
        if (v <= 0) continue
        avg += v
        const tw = 0.6 + 0.4 * Math.sin(t * 2 + st.ph)
        const r = (1.6 + 0.9 * tw) * (Math.min(W, H) / 800) * 2.2
        ctx!.globalAlpha = v * (0.5 + 0.5 * tw)
        ctx!.fillStyle = '#ffffff'
        ctx!.beginPath()
        ctx!.arc(st.x, st.y, r, 0, Math.PI * 2)
        ctx!.fill()
      }
      if (avg > 0) {
        const hcx = W * 0.5
        const hcy = H * 0.46
        const hr = Math.min(W, H) * 0.22
        const g = ctx!.createRadialGradient(hcx, hcy, 0, hcx, hcy, hr)
        g.addColorStop(0, `rgba(255,170,200,${0.14 * Math.min(1, avg / 4)})`)
        g.addColorStop(1, 'rgba(255,170,200,0)')
        ctx!.fillStyle = g
        ctx!.beginPath()
        ctx!.arc(hcx, hcy, hr, 0, Math.PI * 2)
        ctx!.fill()
      }
      ctx!.restore()
      ctx!.globalAlpha = 1
    }

    function frame(now: number) {
      if (!last) last = now
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      t += dt

      ctx!.clearRect(0, 0, W, H)
      const sc = Math.min(W, H) / 800
      updateButterflies(t, dt)
      drawTrails(sc)
      for (const b of butterflies) drawButterfly(b, sc)
      drawConstellation()
      drawParticles()

      raf = requestAnimationFrame(frame)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    if (reduced) {
      // Render one settled, static frame instead of animating.
      t = 999
      for (const b of butterflies) {
        b.enter = 1
        const p = butterflyPos(b, t)
        b.x = p.x
        b.y = p.y
      }
      const sc = Math.min(W, H) / 800
      ctx.clearRect(0, 0, W, H)
      for (const b of butterflies) drawButterfly(b, sc)
      drawConstellation()
    } else {
      raf = requestAnimationFrame(frame)
    }

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      bHearts = []
      xBurst = []
      shoots = []
    }
  }, [reduced])

  return (
    <section
      className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-6 py-16 text-center"
      aria-label="Two butterflies find each other"
      role="button"
      tabIndex={0}
      onClick={onContinue}
    >
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9 }}
        className="relative z-10 mb-2"
      >
        <p className="mb-2 text-sm tracking-[0.2em] text-lavender/80 uppercase">
          Watch closely
        </p>
        <h2 className="font-heading text-5xl text-warm-white text-glow-soft sm:text-6xl">
          A little magic finds you
        </h2>
        <p className="mx-auto mt-3 max-w-xs text-pretty text-sm leading-relaxed text-warm-white/70">
          Two hearts drift through the night sky, leaving little ones behind
          wherever they go.
        </p>
      </motion.div>

      <div className="relative z-10 mt-auto pt-10">
        <AnimatePresence mode="wait">
          {showHint ? (
            <motion.div
              key="next"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <SceneButton label="Keep going" onClick={onContinue} />
            </motion.div>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-xs tracking-widest text-warm-white/50 uppercase"
            >
              Tap anywhere to continue
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
