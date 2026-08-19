<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { usePlatformStore } from '../../stores/platform'
import type { Device, Fence, Target } from '../../types/platform'
import { dist } from '../../utils/geo'

const store = usePlatformStore()
const canvasRef = ref<HTMLCanvasElement | null>(null)
const wrapRef = ref<HTMLElement | null>(null)
const hover = ref('')
let raf = 0
let sweep = 0
let ro: ResizeObserver | null = null

const LIMIT = 4200

function project(
  x: number,
  y: number,
  alt: number,
  w: number,
  h: number,
): { px: number; py: number; gx: number; gy: number; scale: number } {
  const scale = (Math.min(w, h) / 2 / LIMIT) * 0.9
  const cx = w / 2
  const cy = h / 2 + 8
  if (store.mapMode === '3d') {
    return {
      px: cx + x * scale,
      py: cy - y * scale * 0.5 - alt * 0.16,
      gx: cx + x * scale,
      gy: cy - y * scale * 0.5,
      scale,
    }
  }
  return { px: cx + x * scale, py: cy - y * scale, gx: cx + x * scale, gy: cy - y * scale, scale }
}

function unproject(px: number, py: number, w: number, h: number): { x: number; y: number } {
  const scale = (Math.min(w, h) / 2 / LIMIT) * 0.9
  const cx = w / 2
  const cy = h / 2 + 8
  if (store.mapMode === '3d') {
    return { x: (px - cx) / scale, y: (cy - py) / (scale * 0.5) }
  }
  return { x: (px - cx) / scale, y: (cy - py) / scale }
}

function deviceColor(d: Device): string {
  if (d.status === 'online') return '#22d3ee'
  if (d.status === 'fault') return '#fb7185'
  if (d.status === 'maintenance') return '#fbbf24'
  return '#64748b'
}

function targetColor(t: Target): string {
  if (t.status === 'whitelist') return '#34d399'
  if (t.status === 'disposed') return '#64748b'
  if (t.cls === 'bird') return '#a78bfa'
  if (t.threat === 'critical' || t.threat === 'high') return '#fb7185'
  if (t.cls === 'unknown') return '#fbbf24'
  return '#38bdf8'
}

function drawFence(ctx: CanvasRenderingContext2D, fence: Fence, w: number, h: number, t: number) {
  const dash = [8, 6]
  ctx.save()
  ctx.strokeStyle = fence.color
  ctx.fillStyle = fence.color + '22'
  ctx.lineWidth = 1.4
  ctx.setLineDash(dash)
  ctx.lineDashOffset = -t * 30
  ctx.beginPath()
  if (fence.kind === 'circle') {
    const a = project(fence.cx, fence.cy, 0, w, h)
    const b = project(fence.cx + fence.radius, fence.cy, 0, w, h)
    ctx.arc(a.gx, a.gy, Math.abs(b.gx - a.gx), 0, Math.PI * 2)
  } else {
    fence.points.forEach((p, i) => {
      const q = project(p.x, p.y, 0, w, h)
      if (i === 0) ctx.moveTo(q.gx, q.gy)
      else ctx.lineTo(q.gx, q.gy)
    })
    ctx.closePath()
  }
  ctx.fill()
  ctx.stroke()
  ctx.setLineDash([])
  const labelAt =
    fence.kind === 'circle' ? project(fence.cx, fence.cy + fence.radius, 0, w, h) : project(fence.points[0].x, fence.points[0].y, 0, w, h)
  ctx.fillStyle = fence.color
  ctx.font = '11px "Noto Sans SC", sans-serif'
  ctx.fillText(`${fence.name}${fence.autoDispose ? ' · 自动处置' : ''}`, labelAt.gx + 8, labelAt.gy)
  ctx.restore()
}

function drawDevice(ctx: CanvasRenderingContext2D, d: Device, w: number, h: number, now: number) {
  const p = project(d.x, d.y, 0, w, h)
  const c = deviceColor(d)
  ctx.save()
  if (d.type === 'radar' && d.status === 'online') {
    const pulse = ((now / 1800) % 1)
    ctx.strokeStyle = `rgba(34,211,238,${0.35 - pulse * 0.3})`
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(p.px, p.py, 16 + pulse * 22, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.translate(p.px, p.py)
  ctx.fillStyle = c
  ctx.strokeStyle = c
  ctx.lineWidth = 1.5
  ctx.beginPath()
  if (d.type === 'radar') {
    ctx.moveTo(0, -9)
    ctx.lineTo(8, 7)
    ctx.lineTo(-8, 7)
    ctx.closePath()
  } else if (d.type === 'jammer' || d.type === 'gun') {
    ctx.rect(-7, -7, 14, 14)
  } else if (d.type === 'spoof') {
    ctx.arc(0, 0, 7, 0, Math.PI * 2)
  } else {
    ctx.moveTo(-7, 0)
    ctx.lineTo(0, -8)
    ctx.lineTo(7, 0)
    ctx.lineTo(0, 8)
    ctx.closePath()
  }
  ctx.fill()
  if (store.layers.labels) {
    ctx.font = '11px "Noto Sans SC", sans-serif'
    ctx.fillStyle = '#bae6fd'
    ctx.fillText(d.name, 10, 4)
  }
  if (store.selectedDeviceId === d.id) {
    ctx.strokeStyle = '#fff'
    ctx.beginPath()
    ctx.arc(0, 0, 14, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.restore()
}

function drawElectric(ctx: CanvasRenderingContext2D, x: number, y: number, seed: number) {
  ctx.save()
  ctx.strokeStyle = 'rgba(186,230,253,0.9)'
  ctx.shadowColor = '#22d3ee'
  ctx.shadowBlur = 12
  ctx.lineWidth = 1.2
  for (let k = 0; k < 5; k++) {
    ctx.beginPath()
    ctx.moveTo(x, y)
    let px = x
    let py = y
    const ang = seed * 2 + k * 1.256
    for (let i = 0; i < 5; i++) {
      px += Math.cos(ang + Math.sin(seed * 8 + i) * 0.9) * 10
      py += Math.sin(ang + Math.cos(seed * 7 + i) * 0.9) * 10
      ctx.lineTo(px, py)
    }
    ctx.stroke()
  }
  ctx.restore()
}

function drawTarget(ctx: CanvasRenderingContext2D, t: Target, w: number, h: number, now: number) {
  const p = project(t.x, t.y, t.alt, w, h)
  const c = targetColor(t)
  if (store.mapMode === '3d') {
    ctx.strokeStyle = 'rgba(148,163,184,0.45)'
    ctx.beginPath()
    ctx.moveTo(p.gx, p.gy)
    ctx.lineTo(p.px, p.py)
    ctx.stroke()
    ctx.fillStyle = 'rgba(148,163,184,0.35)'
    ctx.beginPath()
    ctx.ellipse(p.gx, p.gy, 6, 3, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  if (store.layers.trails && t.trail.length > 1) {
    ctx.beginPath()
    t.trail.forEach((pt, i) => {
      const q = project(pt.x, pt.y, pt.alt, w, h)
      if (i === 0) ctx.moveTo(q.px, q.py)
      else ctx.lineTo(q.px, q.py)
    })
    ctx.strokeStyle = c + '99'
    ctx.lineWidth = 1.4
    ctx.stroke()
  }
  ctx.save()
  ctx.translate(p.px, p.py)
  ctx.rotate(t.heading)
  ctx.fillStyle = c
  ctx.strokeStyle = '#ecfeff'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(0, -11)
  ctx.lineTo(7, 9)
  ctx.lineTo(0, 5)
  ctx.lineTo(-7, 9)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.restore()

  if (store.selectedTargetId === t.id) {
    ctx.strokeStyle = '#fff'
    ctx.setLineDash([4, 3])
    ctx.beginPath()
    ctx.arc(p.px, p.py, 16, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])
  }

  const hot = store.pulses.some((x) => x.targetId === t.id && now - x.at < 4000)
  if (hot) {
    const k = ((now / 400) % 1)
    ctx.strokeStyle = `rgba(251,113,133,${1 - k})`
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(p.px, p.py, 12 + k * 28, 0, Math.PI * 2)
    ctx.stroke()
    drawElectric(ctx, p.px, p.py, now / 180)
  }

  if (store.layers.labels) {
    ctx.font = '11px "Share Tech Mono", monospace'
    ctx.fillStyle = c
    ctx.fillText(`${t.callsign}  ${Math.round(t.alt)}m  ${t.speed.toFixed(0)}m/s`, p.px + 12, p.py - 8)
  }
}

function drawPlayback(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const pb = store.playback
  if (!pb.active || pb.points.length < 2) return
  const dur = (pb.points[pb.points.length - 1].t - pb.points[0].t) / 1000
  const t = Math.min(dur, Math.max(0, pb.cursor))
  const abs = pb.points[0].t + t * 1000
  ctx.beginPath()
  pb.points.forEach((pt, i) => {
    const q = project(pt.x, pt.y, pt.alt, w, h)
    if (i === 0) ctx.moveTo(q.px, q.py)
    else ctx.lineTo(q.px, q.py)
  })
  ctx.strokeStyle = '#fbbf24'
  ctx.setLineDash([6, 4])
  ctx.stroke()
  ctx.setLineDash([])
  let cur = pb.points[0]
  for (const pt of pb.points) {
    if (pt.t <= abs) cur = pt
  }
  const p = project(cur.x, cur.y, cur.alt, w, h)
  ctx.fillStyle = '#fbbf24'
  ctx.beginPath()
  ctx.arc(p.px, p.py, 6, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillText(pb.title, p.px + 10, p.py - 10)
}

function render(time: number) {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const dpr = window.devicePixelRatio || 1
  const w = canvas.width / dpr
  const h = canvas.height / dpr
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)

  const g = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, Math.max(w, h) * 0.6)
  g.addColorStop(0, 'rgba(8, 47, 73, 0.35)')
  g.addColorStop(1, 'rgba(2, 6, 23, 0.05)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)

  const origin = project(0, 0, 0, w, h)
  ctx.strokeStyle = 'rgba(34,211,238,0.15)'
  ctx.lineWidth = 1
  for (let r = 1000; r <= 4000; r += 1000) {
    const edge = project(r, 0, 0, w, h)
    const rad = Math.abs(edge.gx - origin.gx)
    ctx.beginPath()
    if (store.mapMode === '3d') ctx.ellipse(origin.gx, origin.gy, rad, rad * 0.5, 0, 0, Math.PI * 2)
    else ctx.arc(origin.gx, origin.gy, rad, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = 'rgba(125,211,252,0.45)'
    ctx.font = '10px "Share Tech Mono", monospace'
    ctx.fillText(`${r / 1000}km`, origin.gx + 6, origin.gy - (store.mapMode === '3d' ? rad * 0.5 : rad) + 12)
  }

  ctx.beginPath()
  ctx.moveTo(origin.gx, 16)
  ctx.lineTo(origin.gx, h - 16)
  ctx.moveTo(16, origin.gy)
  ctx.lineTo(w - 16, origin.gy)
  ctx.strokeStyle = 'rgba(34,211,238,0.12)'
  ctx.stroke()

  ctx.fillStyle = '#67e8f9'
  ctx.font = '12px Orbitron, sans-serif'
  ctx.fillText('N', origin.gx - 4, 22)
  ctx.fillText('E', w - 22, origin.gy + 4)

  if (store.layers.sweep) {
    sweep += 0.007
    const ang = sweep
    ctx.save()
    ctx.translate(origin.gx, origin.gy)
    ctx.rotate(ang)
    const grd = ctx.createLinearGradient(0, 0, Math.min(w, h) * 0.48, 0)
    grd.addColorStop(0, 'rgba(34,211,238,0)')
    grd.addColorStop(1, 'rgba(34,211,238,0.18)')
    ctx.fillStyle = grd
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.arc(0, 0, Math.min(w, h) * 0.48, 0, 0.55)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  if (store.layers.fences) {
    store.fences.forEach((f) => drawFence(ctx, f, w, h, time / 1000))
  }
  if (store.layers.devices) {
    store.devices.forEach((d) => drawDevice(ctx, d, w, h, time))
  }
  store.targets
    .filter((t) => t.status !== 'lost')
    .forEach((t) => drawTarget(ctx, t, w, h, time))
  drawPlayback(ctx, w, h)

  ctx.fillStyle = 'rgba(125,211,252,0.45)'
  ctx.font = '11px "Share Tech Mono", monospace'
  ctx.fillText(
    `${store.settings.mapSource.toUpperCase()} · ${store.settings.mapCrs} · ${store.mapMode.toUpperCase()}`,
    16,
    h - 14,
  )
}

function loop(t: number) {
  render(t)
  raf = requestAnimationFrame(loop)
}

function resize() {
  const canvas = canvasRef.value
  const wrap = wrapRef.value
  if (!canvas || !wrap) return
  const dpr = window.devicePixelRatio || 1
  const rect = wrap.getBoundingClientRect()
  canvas.width = Math.max(1, Math.floor(rect.width * dpr))
  canvas.height = Math.max(1, Math.floor(rect.height * dpr))
  canvas.style.width = `${rect.width}px`
  canvas.style.height = `${rect.height}px`
}

function onClick(ev: MouseEvent) {
  const canvas = canvasRef.value
  if (!canvas) return
  const rect = canvas.getBoundingClientRect()
  const px = ev.clientX - rect.left
  const py = ev.clientY - rect.top
  const w = rect.width
  const h = rect.height
  let best: { id: string; kind: 't' | 'd'; d: number } | null = null
  for (const t of store.liveTargets) {
    const p = project(t.x, t.y, t.alt, w, h)
    const d = dist(px, py, p.px, p.py)
    if (d < 16 && (!best || d < best.d)) best = { id: t.id, kind: 't', d }
  }
  for (const dev of store.devices) {
    const p = project(dev.x, dev.y, 0, w, h)
    const d = dist(px, py, p.px, p.py)
    if (d < 16 && (!best || d < best.d)) best = { id: dev.id, kind: 'd', d }
  }
  if (best?.kind === 't') store.selectTarget(best.id)
  else if (best?.kind === 'd') store.selectedDeviceSet(best.id)
  else store.selectTarget(null)
}

function onMove(ev: MouseEvent) {
  const canvas = canvasRef.value
  if (!canvas) return
  const rect = canvas.getBoundingClientRect()
  const world = unproject(ev.clientX - rect.left, ev.clientY - rect.top, rect.width, rect.height)
  hover.value = `X ${world.x.toFixed(0)}  Y ${world.y.toFixed(0)}`
}

onMounted(() => {
  resize()
  ro = new ResizeObserver(resize)
  if (wrapRef.value) ro.observe(wrapRef.value)
  raf = requestAnimationFrame(loop)
})

onUnmounted(() => {
  cancelAnimationFrame(raf)
  ro?.disconnect()
})

watch(() => store.mapMode, resize)
</script>

<template>
  <div ref="wrapRef" class="map-wrap">
    <canvas ref="canvasRef" @click="onClick" @mousemove="onMove" />
    <div class="hud-br">{{ hover }}</div>
  </div>
</template>

<style scoped>
.map-wrap {
  position: absolute;
  inset: 0;
}
canvas {
  display: block;
  width: 100%;
  height: 100%;
  cursor: crosshair;
}
.hud-br {
  position: absolute;
  right: 16px;
  bottom: 12px;
  font-family: var(--mono);
  font-size: 11px;
  color: var(--muted);
  pointer-events: none;
}
</style>
