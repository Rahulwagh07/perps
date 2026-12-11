import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'

function draw(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  ctx.clearRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'lighter'
  const { sin, cos, exp } = Math

  // A fixed star field above the moving surface.
  ctx.fillStyle = '#cdcaff'
  for (let i = 1; i < w / 3; i++) {
    const size = i % 13 ? 1 : 2
    ctx.globalAlpha = 0.32 + 0.25 * sin(i + t)
    ctx.fillRect(
      (((i * 73.31) % 101) / 101) * w,
      (0.4 + 0.36 * sin(i * 47.323)) * h,
      size,
      size
    )
  }

  // Project each row of the height field through a perspective camera.
  if (!w || !h) return
  const columns = Math.min(360, Math.ceil(w / 4))
  const points = new Float32Array(2 * columns + 3)
  ctx.lineWidth = 0.85
  for (let row = 0; row < 136; row++) {
    const z = row / 135
    const scale = 1 / (1.8 - 1.18 * z)
    const swell = sin(8 * z + t)
    const crest = exp(-((z - 0.43) ** 2) * 30)
    const light = (0.15 + 0.85 * crest) * Math.min(1, z * 9, (1 - z) * 5)
    const step = (w * scale) / columns
    const start = w / 2 - Math.ceil(w / (2 * step)) * step
    ctx.beginPath()
    let count = 0
    for (let px = start; px <= w + step; px += step) {
      const x = (px / w - 0.5) / scale
      const left = exp(-((x + 0.49 + 0.07 * swell) ** 2) * 18)
      const right = exp(-((x - 0.48 + 0.06 * cos(t + 9 * z)) ** 2) * 24)
      const ripple = sin(12 * x + 8 * z + t) + 0.45 * cos(19 * x - 13 * z - t)
      const height =
        (left * 0.65 + right * 1.12) * (0.19 + crest * 0.29 + 0.08 * swell) +
        ripple * (0.045 + 0.045 * crest) +
        0.05 * sin(16 * z - t + 5 * x)
      const y = h * (0.42 + scale * (0.49 - height))
      points[count++] = y
      ctx.lineTo(px, y)
    }
    ctx.strokeStyle = '#8481cf'
    ctx.globalAlpha = light * (row % 9 ? 0.22 : 0.55)
    ctx.stroke()
    ctx.fillStyle = '#c6c4ff'
    ctx.globalAlpha = light * 0.85
    const size = scale * 1.55
    for (let i = 0; i < count; i++) {
      ctx.fillRect(start + i * step, points[i], size, size)
    }
  }
}

export function WaveField() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [paused, setPaused] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  const time = useRef(0)

  useEffect(() => {
    const el = canvas.current!
    const ctx = el.getContext('2d')
    if (!ctx) return
    let frame = 0
    let last = 0
    let visible = false
    function render(now: number) {
      if (!paused && visible) frame = requestAnimationFrame(render)
      if (last && now - last < 1000 / 30) return
      if (last) time.current += Math.min(now - last, 80) * 0.00055
      last = now
      draw(ctx!, el.clientWidth, el.clientHeight, time.current)
    }
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(devicePixelRatio, 2)
      el.width = el.clientWidth * ratio
      el.height = el.clientHeight * ratio
      ctx.scale(ratio, ratio)
      draw(ctx, el.clientWidth, el.clientHeight, time.current)
    })
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      cancelAnimationFrame(frame)
      last = 0
      if (visible) render(performance.now())
    })
    observer.observe(el)
    resize.observe(el)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      observer.disconnect()
    }
  }, [paused])

  return (
    <>
      <canvas className="waves" ref={canvas} aria-hidden />
      <button
        className="motion"
        aria-label={paused ? 'Play animation' : 'Pause animation'}
        onClick={() => setPaused(!paused)}
      >
        {paused ? <Play size={14} /> : <Pause size={14} />}
      </button>
    </>
  )
}
