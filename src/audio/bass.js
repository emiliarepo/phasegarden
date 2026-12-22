const tau = Math.PI * 2

// `tone` gives the settings drawn for this visit: edge, colour, ratio, snap, length and grit.
export function lowEnd(rate, pitch, tone) {
  let phase = 0,
    phase2 = 0,
    freq = 0,
    target = 0,
    glide = 0,
    kind = 0,
    amount = 0,
    set = tone(),
    weight = 0.56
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
  function strike(type, root, beat, index, strength, x, shift = 0, gap = 4, drop = false) {
    kind = type
    set = tone()
    let m = root + shift
    if (m < 25) m += 12
    if (m > 49) m -= 12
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
    const gate = [0.54, 0.34, 0.69, 0.34, 0.52, 0.32, 0.47, 0.29][index % 8]
    // Glide and Reese join up with the next note. The others keep their own length.
    const room = gap * 0.24
    const joined = Math.min(1.9, room)
    const duration = [gate, joined, joined, 0.46, 0.52][kind]
    const own = kind === 1 || kind === 2 ? 1 : set.length * (accent ? 1 : 0.83)
    remaining = beat * rate * (drop ? 1.31 : Math.min(duration * own, Math.max(0.2, room)))
    amount = 0.19 + x * 0.57 + (accent ? 0.18 : 0) + gate * 0.19
    velocity =
      strength *
      [0.33, 0.25, 0.297, 0.276 * [1.5, 1.15, 1.3][set.ratio - 1], 0.235][kind] *
      (shift ? 0.88 : 1) *
      (accent ? 1 : 0.86)
    attack = legato ? 0.28 : 1
    // A brighter tone leans less on its fundamental, which keeps every visit about as loud.
    weight = 0.63 - 0.08 * set.edge
    snap = legato ? 0.01 : (kind === 3 ? 0.6 : 0.3) * set.snap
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
    phase2 += freq * (kind === 2 ? 1.012 + 0.03 * set.colour : 0.992)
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
        (0.24 + 0.3 * set.colour + 0.29 * attack) * second +
        (0.13 + 0.58 * attack * amount) * sin(3 * p) +
        attack * amount * sin(5 * p) * 0.43
      cutoff = 136 + amount * (141 + attack * 754)
    } else if (kind === 1) {
      signal =
        sin(p + (attack * (1.8 + 1.8 * set.colour) + 0.22) * sin(set.ratio * p)) +
        0.44 * sin(phase2 * tau * 2)
      cutoff = 240 + 784 * amount * attack
    } else if (kind === 2) {
      const d = phase2 * tau
      signal =
        0.67 * fundamental +
        0.88 * (sin(2 * d) + second) +
        0.52 * (sin(3 * d) + sin(3 * p)) +
        (0.1 + 0.3 * set.grit) * sin(5 * p)
      cutoff = 290 + 374 * amount * (0.5 + 0.5 * sin(p - d))
    } else if (kind === 3) {
      signal =
        sin(2 * p + (0.23 + (2.2 + 2 * set.colour) * attack * amount) * sin([1, 3, 5][set.ratio - 1] * p)) +
        fundamental * 0.36
      cutoff = 381 + 1730 * attack
      damping = 0.69
    } else {
      // Between a saw and a square.
      const square = phase < 0.5 ? 1 : -1
      signal = 2.6 * ((1 - set.colour) * (1 - phase * 2) + 0.7 * set.colour * square)
      cutoff = 163 + 1433 * attack * amount
      damping = 0.58 - 0.26 * set.grit
    }
    const f = Math.min(0.51, cutoff * set.edge * tau * w)
    const input = signal / (0.5 - 0.14 * set.grit + Math.abs(signal))
    low += f * band
    band += f * (input - low - damping * band)
    const body = low + (kind === 4 ? 0.39 * band : 0)
    last += Math.min(1, 15900 * w) * (weight * fundamental + 0.79 * body - last)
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
