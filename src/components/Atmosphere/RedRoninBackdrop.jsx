import { useEffect, useRef } from 'react'

const reduceMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Full-viewport Black, Red, and White atmospheric backdrop:
 * subtle crimson embers, fine architectural grid, and soft depth glow.
 */
export default function RedRoninBackdrop() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    let rafId = 0
    let width = 0
    let height = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const particles = Array.from({ length: 42 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vy: 0.00018 + Math.random() * 0.00038,
      vx: (Math.random() - 0.5) * 0.00014,
      r: i % 5 === 0 ? 1.8 : 0.9 + Math.random() * 0.9,
      isRed: i % 3 !== 0,
      alpha: 0.16 + Math.random() * 0.42,
    }))

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height)

      // Subtle atmospheric crimson radial glow top-right
      const grad = ctx.createRadialGradient(
        width * 0.76,
        height * 0.28,
        0,
        width * 0.76,
        height * 0.28,
        Math.max(width, height) * 0.55,
      )
      grad.addColorStop(0, 'rgba(180, 12, 24, 0.22)')
      grad.addColorStop(0.45, 'rgba(110, 0, 10, 0.09)')
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, width, height)

      // Subtle secondary lower-left crimson depth
      const grad2 = ctx.createRadialGradient(
        width * 0.14,
        height * 0.82,
        0,
        width * 0.14,
        height * 0.82,
        Math.max(width, height) * 0.42,
      )
      grad2.addColorStop(0, 'rgba(140, 0, 12, 0.12)')
      grad2.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = grad2
      ctx.fillRect(0, 0, width, height)

      for (const p of particles) {
        p.y -= p.vy
        p.x += p.vx
        if (p.y < -0.02) p.y = 1.02
        if (p.x < -0.02) p.x = 1.02
        if (p.x > 1.02) p.x = -0.02

        ctx.beginPath()
        ctx.arc(p.x * width, p.y * height, p.r, 0, Math.PI * 2)
        ctx.fillStyle = p.isRed
          ? `rgba(229, 72, 77, ${p.alpha})`
          : `rgba(255, 255, 255, ${p.alpha * 0.55})`
        ctx.fill()
      }
    }

    resize()
    drawFrame()

    if (!reduceMotion()) {
      const tick = () => {
        drawFrame()
        rafId = requestAnimationFrame(tick)
      }
      rafId = requestAnimationFrame(tick)
    }

    window.addEventListener('resize', resize, { passive: true })
    return () => {
      window.removeEventListener('resize', resize)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.032)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.032)_1px,transparent_1px)] bg-[size:5rem_5rem]" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full block" />
    </div>
  )
}
