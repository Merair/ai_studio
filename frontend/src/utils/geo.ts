export function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}

export function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function rand(min: number, max: number): number {
  return min + Math.random() * (max - min)
}

export function dist(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(ax - bx, ay - by)
}

export function headingTo(ax: number, ay: number, bx: number, by: number): number {
  return Math.atan2(bx - ax, by - ay)
}

export function move(x: number, y: number, heading: number, speed: number, dt: number): { x: number; y: number } {
  return {
    x: x + Math.sin(heading) * speed * dt,
    y: y + Math.cos(heading) * speed * dt,
  }
}

export function pointInCircle(x: number, y: number, cx: number, cy: number, r: number): boolean {
  return dist(x, y, cx, cy) <= r
}

export function pointInPolygon(x: number, y: number, pts: { x: number; y: number }[]): boolean {
  let inside = false
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i].x
    const yi = pts[i].y
    const xj = pts[j].x
    const yj = pts[j].y
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi
    if (intersect) inside = !inside
  }
  return inside
}

export function pad(n: number, len = 2): string {
  return String(n).padStart(len, '0')
}

export function formatTime(ts: number, withDate = false): string {
  const d = new Date(ts)
  const hms = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  if (!withDate) return hms
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${hms}`
}

export function formatDuration(ms: number): string {
  const s = Math.floor(ms / 1000)
  const m = Math.floor(s / 60)
  const h = Math.floor(m / 60)
  if (h > 0) return `${h}时${m % 60}分`
  if (m > 0) return `${m}分${s % 60}秒`
  return `${s}秒`
}

export function formatKm(m: number): string {
  if (Math.abs(m) >= 1000) return `${(m / 1000).toFixed(2)} km`
  return `${Math.round(m)} m`
}

export function bearingLabel(rad: number): string {
  const deg = ((rad * 180) / Math.PI + 360) % 360
  const dirs = ['北', '东北', '东', '东南', '南', '西南', '西', '西北']
  return `${dirs[Math.round(deg / 45) % 8]} ${deg.toFixed(0)}°`
}
