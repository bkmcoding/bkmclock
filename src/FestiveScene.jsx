import { useEffect, useRef } from 'react'

function createFlake(width, height, initial = false) {
  const depth = Math.random()
  const isForeground = depth > 0.88
  const isMid = depth > 0.38 && !isForeground

  const radius = isForeground
    ? 4.2 + Math.random() * 4.5
    : isMid
      ? 1.7 + Math.random() * 1.8
      : 0.8 + Math.random() * 1.1

  const speedY = isForeground
    ? 0.95 + Math.random() * 0.75
    : isMid
      ? 0.48 + Math.random() * 0.45
      : 0.22 + Math.random() * 0.25

  const alpha = isForeground
    ? 0.16 + Math.random() * 0.16
    : isMid
      ? 0.45 + Math.random() * 0.38
      : 0.22 + Math.random() * 0.26

  return {
    x: Math.random() * width,
    y: initial ? Math.random() * height : -radius * 2 - Math.random() * 40,
    radius,
    speedY,
    driftAmp: isForeground ? 0.55 : isMid ? 0.35 : 0.18,
    phase: Math.random() * Math.PI * 2,
    phaseSpeed: 0.008 + Math.random() * 0.014,
    alpha,
    soft: isForeground,
  }
}

export default function FestiveScene() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let flakes = []
    let rafId = null
    let tick = 0

    const initFlakes = () => {
      const targetCount = Math.min(150, Math.max(60, Math.round((width * height) / 13500)))
      flakes = Array.from({ length: targetCount }, () => createFlake(width, height, true))
    }

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      initFlakes()
    }

    const drawFlake = (flake) => {
      const settleZone = Math.max(0, height - 68)
      const fade = flake.y > settleZone ? Math.max(0, 1 - (flake.y - settleZone) / 56) : 1
      const alpha = flake.alpha * fade
      if (alpha <= 0.01) return

      if (flake.soft) {
        const grad = ctx.createRadialGradient(flake.x, flake.y, 0, flake.x, flake.y, flake.radius)
        grad.addColorStop(0, `rgba(255, 250, 242, ${alpha})`)
        grad.addColorStop(0.5, `rgba(240, 246, 255, ${alpha * 0.45})`)
        grad.addColorStop(1, 'rgba(240, 246, 255, 0)')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.fillStyle = `rgba(248, 250, 255, ${alpha})`
        ctx.beginPath()
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height)
      tick += 1
      const wind = Math.sin(tick * 0.0045) * 0.28

      for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i]
        if (!reducedMotion) {
          flake.phase += flake.phaseSpeed
          flake.y += flake.speedY
          flake.x += Math.sin(flake.phase) * flake.driftAmp + wind

          if (flake.x > width + 16) flake.x = -16
          else if (flake.x < -16) flake.x = width + 16

          if (flake.y > height - 10) {
            flakes[i] = createFlake(width, height, false)
          }
        }
        drawFlake(flake)
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame)
      }
    }

    resize()
    renderFrame()
    window.addEventListener('resize', resize)

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <div className="festive-scene" aria-hidden="true">
      <canvas ref={canvasRef} className="festive-snow-canvas" />
      <div className="festive-snowdrift">
        <svg
          className="festive-drift festive-drift--back"
          viewBox="0 0 1440 180"
          preserveAspectRatio="none"
        >
          <path d="M0,180 L0,96 C150,42 290,72 440,104 C610,138 770,136 930,96 C1100,54 1270,38 1440,84 L1440,180 Z" />
        </svg>
        <svg
          className="festive-drift festive-drift--mid"
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
        >
          <path d="M0,160 L0,76 C175,38 340,94 535,112 C700,126 835,118 995,88 C1155,58 1300,48 1440,92 L1440,160 Z" />
        </svg>
        <svg
          className="festive-drift festive-drift--front"
          viewBox="0 0 1440 140"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="festive-snow-front" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fcfaf6" stopOpacity="0.96" />
              <stop offset="48%" stopColor="#e8eff6" stopOpacity="0.94" />
              <stop offset="100%" stopColor="#cfdce9" stopOpacity="0.98" />
            </linearGradient>
          </defs>
          <path
            fill="url(#festive-snow-front)"
            d="M0,140 L0,64 C135,34 265,62 410,96 C555,126 885,126 1045,92 C1195,58 1320,38 1440,68 L1440,140 Z"
          />
        </svg>
      </div>
    </div>
  )
}
