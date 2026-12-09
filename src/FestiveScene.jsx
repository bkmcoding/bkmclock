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
    const motionScale = reducedMotion ? 0.35 : 1
    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 1.25)
    let flakes = []
    let rafId = null
    let tick = 0

    // Pre-render one offscreen soft-flake sprite so we never allocate gradients per frame
    const softSprite = document.createElement('canvas')
    softSprite.width = 32
    softSprite.height = 32
    const spriteCtx = softSprite.getContext('2d')
    if (spriteCtx) {
      const grad = spriteCtx.createRadialGradient(16, 16, 0, 16, 16, 16)
      grad.addColorStop(0, 'rgba(255, 250, 242, 1)')
      grad.addColorStop(0.5, 'rgba(240, 246, 255, 0.45)')
      grad.addColorStop(1, 'rgba(240, 246, 255, 0)')
      spriteCtx.fillStyle = grad
      spriteCtx.fillRect(0, 0, 32, 32)
    }

    const initFlakes = () => {
      const targetCount = Math.min(95, Math.max(45, Math.round((width * height) / 18000)))
      flakes = Array.from({ length: targetCount }, () => createFlake(width, height, true))
    }

    const resize = () => {
      width = canvas.clientWidth || window.innerWidth
      height = canvas.clientHeight || window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 1.25)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      initFlakes()
    }

    const drawFlake = (flake) => {
      const settleZone = Math.max(0, height - 68)
      const fade = flake.y > settleZone ? Math.max(0, 1 - (flake.y - settleZone) / 56) : 1
      const alpha = flake.alpha * fade
      if (alpha <= 0.01) return

      if (flake.soft) {
        ctx.globalAlpha = alpha
        const size = flake.radius * 2
        ctx.drawImage(softSprite, flake.x - flake.radius, flake.y - flake.radius, size, size)
        ctx.globalAlpha = 1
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
      const wind = Math.sin(tick * 0.0045) * 0.28 * motionScale

      for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i]
        flake.phase += flake.phaseSpeed * motionScale
        flake.y += flake.speedY * motionScale
        flake.x += Math.sin(flake.phase) * flake.driftAmp * motionScale + wind

        if (flake.x > width + 16) flake.x = -16
        else if (flake.x < -16) flake.x = width + 16

        if (flake.y > height - 10) {
          flakes[i] = createFlake(width, height, false)
        }
        drawFlake(flake)
      }

      rafId = window.requestAnimationFrame(renderFrame)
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
      <div className="festive-snowmist" />
      <canvas ref={canvasRef} className="festive-snow-canvas" />
      <div className="festive-snowdrift">
        <svg
          className="festive-drift festive-drift--back"
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="festive-snow-back" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#b9cde2" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#6f87a3" stopOpacity="0.06" />
            </linearGradient>
          </defs>
          <path
            fill="url(#festive-snow-back)"
            d="M0,160 L0,82 C190,46 355,68 545,94 C740,118 920,104 1110,66 C1265,36 1365,48 1440,68 L1440,160 Z"
          />
        </svg>
        <svg
          className="festive-drift festive-drift--mid"
          viewBox="0 0 1440 140"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="festive-snow-mid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#dde7f2" stopOpacity="0.68" />
              <stop offset="60%" stopColor="#b5c6da" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#8da3bd" stopOpacity="0.72" />
            </linearGradient>
          </defs>
          <path
            fill="url(#festive-snow-mid)"
            d="M0,140 L0,64 C165,40 315,74 495,88 C685,102 865,92 1045,62 C1210,36 1340,46 1440,72 L1440,140 Z"
          />
        </svg>
        <svg
          className="festive-drift festive-drift--front"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="festive-snow-front" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#faf6ee" stopOpacity="0.95" />
              <stop offset="32%" stopColor="#e4ecf4" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#bdcde0" stopOpacity="0.96" />
            </linearGradient>
          </defs>
          <path
            fill="url(#festive-snow-front)"
            d="M0,120 L0,54 C180,32 350,58 530,76 C705,94 875,86 1065,64 C1230,44 1345,38 1440,58 L1440,120 Z"
          />
          <path
            fill="none"
            stroke="rgba(255, 249, 236, 0.72)"
            strokeWidth="2"
            d="M0,54 C180,32 350,58 530,76 C705,94 875,86 1065,64 C1230,44 1345,38 1440,58"
          />
        </svg>
      </div>
    </div>
  )
}
