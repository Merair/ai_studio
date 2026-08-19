let ctx: AudioContext | null = null
let master: GainNode | null = null
let playing = false
let timer: number | null = null

function ensure(): AudioContext | null {
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  if (!ctx) {
    ctx = new AC()
    master = ctx.createGain()
    master.connect(ctx.destination)
  }
  return ctx
}

export async function unlockAudio(): Promise<void> {
  const audio = ensure()
  if (!audio) return
  if (audio.state === 'suspended') {
    try {
      await audio.resume()
    } catch {
      /* ignore */
    }
  }
}

export function stopSiren(): void {
  playing = false
  if (timer != null) {
    window.clearInterval(timer)
    timer = null
  }
}

export function playSiren(volume: number, durationMs = 4200): void {
  const audio = ensure()
  if (!audio || !master) return
  void audio.resume()
  master.gain.value = Math.max(0, Math.min(1, volume))
  playing = true

  const beep = (freq: number, at: number, len: number) => {
    if (!audio || !master) return
    const osc = audio.createOscillator()
    const g = audio.createGain()
    osc.type = 'sawtooth'
    osc.frequency.value = freq
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(0.22, at + 0.03)
    g.gain.exponentialRampToValueAtTime(0.0001, at + len)
    osc.connect(g)
    g.connect(master)
    osc.start(at)
    osc.stop(at + len + 0.02)
  }

  const pulse = () => {
    if (!playing || !ctx) return
    const t = ctx.currentTime
    beep(880, t, 0.22)
    beep(1174, t + 0.26, 0.22)
  }

  pulse()
  timer = window.setInterval(pulse, 560)
  window.setTimeout(stopSiren, durationMs)
}

export function playConfirmTone(volume: number): void {
  const audio = ensure()
  if (!audio || !master) return
  void audio.resume()
  master.gain.value = Math.max(0, Math.min(1, volume))
  const t = audio.currentTime
  const osc = audio.createOscillator()
  const g = audio.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(520, t)
  osc.frequency.exponentialRampToValueAtTime(220, t + 0.35)
  g.gain.setValueAtTime(0.18, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4)
  osc.connect(g)
  g.connect(master)
  osc.start(t)
  osc.stop(t + 0.42)
}
