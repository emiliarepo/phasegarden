const tau = Math.PI * 2
const intervals = [
  [0, 0, 0, 7, 0, 12, 0, 0],
  [0, 12, 0, 7, 0, 0, -5, 0],
  [0, 7, 0, 0, 0, 0, 12, 0],
  [0, 0, 12, 0, 7, 0, 0, -5],
  [0, 12, 0, 7, 0, 12, 0, 0],
]

export function lowEnd(rate, pitch) {
  let phase = 0,
    phase2 = 0,
    freq = 0,
    target = 0,
    glide = 0,
    kind = 0,
    amount = 0
  let attack = 0,
    snap = 0,
    level = 0,
    velocity = 0,
    remaining = 0,
    hold = 0,
    duck = 1,
    floorGain = 1,
    restore = 0
  let low = 0,
    band = 0,
    last = 0
  const w = 1 / rate
  const { sin, floor } = Math
  function strike(type, root, beat, index, strength, x, drop = false) {
    kind = type
    const shift = drop || index % 16 < 4 || kind === 0 ? 0 : intervals[kind][(index + floor(index / 16)) % 8]
    let m = root + shift
    if (m < 25) m += 12
    if (m > 42) m -= 12
    const legato = level > 0.012 && (kind === 1 || kind === 2 || (kind === 4 && index % 3))
    glide = (legato ? [90, 8, 24, 91, 17][kind] : 440) * w
    target = 440 * pitch(m - 69) * w
    if (level < 0.0007) {
      phase = 0
      phase2 = 0.19
      freq = target
      low = band = last = 0
    }
    const accent = index % 4 === 2 || index % 4 === 0
    const gate = [0.404, 0.244, 0.513, 0.38, 0.32, 0.541, 0.353, 0.25][(index + floor(index / 16)) % 8]
    const duration = [gate, 1.39, 1.31, 0.51, 0.61][kind]
    remaining = beat * rate * (drop ? 1.31 : duration * (accent ? 1 : 0.83))
    amount = 0.19 + x * 0.57 + (accent ? 0.18 : 0) + gate * 0.19
    velocity = strength * [0.372, 0.331, 0.367, 0.362, 0.284][kind] * (shift ? 0.83 : 1) * (accent ? 1 : 0.86)
    attack = legato ? 0.28 : 1
    snap = legato ? 0.01 : kind === 3 ? 0.73 : 0.33
  }
  function kick(beat, force) {
    hold = rate * beat * (kind === 2 ? 0.12 : 0.085)
    floorGain = 1 - 0.86 * force
    restore = w / [0.13, 0.21, 0.23, 0.087, 0.108][kind] / beat
  }
  function render() {
    duck += hold > 0 ? (floorGain - duck) * w * 790 : (1 - duck) * restore
    if (hold > 0) hold--
    level += ((--remaining > 0 ? velocity : 0) - level) * (remaining > 0 ? 323 : 54) * w
    if (level < 0.00001 && remaining < 0) return 0
    snap -= snap * 89 * w
    attack -= attack * (kind === 1 ? 4.8 : 13) * w
    freq += glide * (target - freq)
    phase += freq * (1 + snap)
    phase2 += freq * (kind === 2 ? 1.031 : 0.992)
    phase -= floor(phase)
    phase2 -= floor(phase2)
    const p = phase * tau
    const fundamental = sin(p)
    const second = sin(2 * p)
    let signal,
      cutoff = 343,
      damping = 1.16
    if (kind === 0) {
      signal =
        fundamental +
        (0.38 + 0.29 * attack) * second +
        (0.13 + 0.58 * attack * amount) * sin(3 * p) +
        attack * amount * sin(5 * p) * 0.43
      cutoff = 136 + amount * (141 + attack * 754)
    } else if (kind === 1) {
      signal = sin(p + (attack * 2.7 + 0.22) * sin(2 * p)) + 0.44 * sin(phase2 * tau * 2)
      cutoff = 240 + 784 * amount * attack
    } else if (kind === 2) {
      const d = phase2 * tau
      signal =
        0.67 * fundamental +
        0.88 * (sin(2 * d) + second) +
        0.52 * (sin(3 * d) + sin(3 * p)) +
        0.23 * sin(5 * p)
      cutoff = 290 + 374 * amount * (0.5 + 0.5 * sin(p - d))
    } else if (kind === 3) {
      signal = sin(2 * p + (0.23 + 3.28 * attack * amount) * sin(3 * p)) + fundamental * 0.36
      cutoff = 381 + 1730 * attack
      damping = 0.69
    } else {
      signal = (phase * 2 - 1) * -2.6
      cutoff = 163 + 1433 * attack * amount
      damping = 0.47
    }
    const f = Math.min(0.51, cutoff * tau * w)
    const input = signal / (0.44 + Math.abs(signal))
    low += f * band
    band += f * (input - low - damping * band)
    const body = low + (kind === 4 ? 0.39 * band : 0)
    last += Math.min(1, 15900 * w) * (0.69 * fundamental + 0.76 * body - last)
    return level * last * duck
  }
  return {
    strike,
    kick,
    render,
    stop() {
      remaining = 0
    },
    get level() {
      return level * duck
    },
  }
}
