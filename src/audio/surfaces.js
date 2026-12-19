export function surfaces(sound, noise, hz) {
  const { exp, tanh, sin, PI } = Math
  const turn = 2 * PI
  const wave = (cycles) => sin(turn * cycles)
  sound(
    'bloom',
    4.8,
    (t) => {
      const cycle = 277.18263 * t + 0.016 * wave(0.7 * t)
      const spread = 0.0031 * cycle + 0.029 * wave(0.43 * t)
      const brightness = 0.42 + 0.48 * exp(-2.7 * t) + 0.1 * wave(0.62 * t)
      let tone = 0
      for (let h = 1; h <= 12; h++) {
        const pair = wave(h * (cycle - spread)) + wave(h * (cycle + spread) + 0.17 * h)
        tone += ((pair + wave(h * cycle)) * brightness ** (h / 4)) / h
      }
      return tanh(tone * 0.51) * (1 - exp(-t * 26)) * exp(-t * 0.68)
    },
    0.24,
  )
  const ratios = [1, 1.503, 2.001, 2.997, 4.98, 6.93, 8.12, 12.09, 14.86, 20.25]
  for (let i = 0; i < 6; i++) {
    const pressure = i / 5
    let low = 0,
      ring = 0
    sound('fold' + i, 1.16, (t) => {
      const grain = noise()
      low += 0.24 * (grain - low)
      const hit = exp(-t * 79)
      const snap = exp(-t * (16 + pressure * 12))
      const q = 277.18263 * t + 0.067 * (1 - hit) + 0.008 * wave(4.6 * t)
      const centre = 2.1 + pressure * 7.3
      const shift = pressure * 0.094 * wave(q * 2.002) * snap
      let tone = 0
      for (const ratio of ratios) {
        const d = (ratio - centre) * 0.93
        tone +=
          wave(q * ratio + shift) *
          ((0.91 * snap) / (1 + d * d) + (ratio === 1 ? 0.92 : 0.27 / ratio)) *
          exp(-t * (4.4 + ratio * 1.98))
      }
      ring += (0.41 + 0.36 * pressure) * (tone - ring)
      return tanh(ring * 1.13 + (grain - low) * hit * 0.29 + low * snap * 0.127) * exp(-t * 2.2)
    })
  }
  for (let i = 0; i < 3; i++) {
    let smooth = 0
    sound(
      'stream' + i,
      3.91,
      (t) => {
        const drift = wave(0.39 * t + i * 0.2)
        const a = 277.18263 * t + 0.082 * drift + 0.04 * wave(0.92 * t)
        const air = noise()
        smooth += 0.09 * (air - smooth)
        const f = 1 + 0.0021 * i
        const inner = wave(a * (1.498 + i * 0.0006)) * 0.47 + wave(a * f) * 0.7 + wave(a * 0.997) * 0.32
        return (
          (inner +
            (0.32 + 0.26 * drift) * wave(1.997 * a + wave(a * 2.5) * 0.09) +
            0.15 * wave(a * 3.007) +
            0.15 * smooth) *
          (1 - exp(-t * 5)) *
          exp(-0.51 * t)
        )
      },
      0.53,
    )
  }
  for (let i = 0; i < 4; i++) {
    let a = 0,
      b = 0,
      out = 0,
      counter = 0,
      grit = 0
    const f = [0.56, 0.36, 0.91, 0.24][i]
    sound('tear' + i, 0.72, (t) => {
      const e = exp(-t * 9)
      const ratchet = wave((33 + i * 9) * t + 0.87 * wave(t * (4.8 + i)))
      const w = f * (0.58 + e * 0.31 + ratchet * 0.19)
      const n = noise()
      if (--counter <= 0) {
        grit = n
        counter = 1 + Math.floor((i + 1) * (1 + ratchet))
      }
      const drive = (0.54 * n + 0.46 * grit) * (0.21 + 0.74 * Math.max(0, ratchet))
      a += w * b
      b += w * (drive - a - (0.31 + ratchet * 0.19) * b)
      out += 0.71 * (a + 0.33 * n - out)
      const snap = wave(t * (128 + i * 43) + 0.86 * (1 - exp(-t * 53))) * exp(-t * 32)
      return tanh(out * 2.3 + snap) * exp(-(7 + i * 2) * t)
    })
  }
  for (let i = 0; i < 3; i++) {
    let hp = 0,
      lp = 0,
      feedback = 0
    const delay = new Float32Array([193, 271, 487][i])
    sound('crush' + i, 0.51, (t, n) => {
      const r = noise()
      hp += (r - hp) * (0.18 + 0.05 * i)
      lp += (r - hp - lp) * (0.61 - 0.105 * i)
      const k = n % delay.length
      const skin = wave(t * (187 - 24 * i) + 0.76 * (1 - exp(-t * 142))) + 0.29 * wave(t * 314 + 0.15)
      const drag = 0.37 * exp(-t * 26) + 0.25 * exp(-t * 191) + 0.13 * exp(-((t - 0.03) ** 2) * 2100)
      feedback += 0.64 * (lp * drag + delay[k] * 0.48 - feedback)
      delay[k] = feedback
      const crack = feedback * 3.1 + (r - hp) * 0.32 * exp(-t * (16 + 3 * i))
      return tanh(skin * 0.74 * exp(-t * (32 - i * 4)) + crack) * (0.61 + 0.39 * exp(-t * 19))
    })
  }
  for (let i = 0; i < 2; i++) {
    let prev = 0,
      lp = 0,
      ring = 0,
      band = 0
    sound('dust' + i, 0.34, (t) => {
      const air = noise()
      const hiss = air - prev
      prev = air
      lp += 0.46 * (air - lp)
      ring += 1.09 * band
      band += 1.09 * (air - ring - 0.21 * band)
      const grain = hiss * 0.27 + 0.13 * band + 0.57 * (air - lp)
      return (
        tanh(grain * 1.1) *
        (0.78 + 0.18 * wave(97 * t)) *
        (0.29 * exp(-t * 314) + 0.71 * exp(-t * (i ? 16 : 53)))
      )
    })
  }

  for (let i = 0; i < 3; i++) {
    const length = 3.72
    const cloud = new Float32Array(Math.ceil(hz * length))
    for (let n = 0; n < 128; n++) {
      const high = n % 7 === 0
      const pitch = high ? 2 : 1
      const speed = 277.18263 * pitch * (1 + noise() * 0.0034)
      const phase = noise(),
        drift = noise() * 0.029
      const start = Math.floor((n * hz * length) / 128)
      const duration = 0.147 + 0.29 * (1 + noise()) * 0.5
      const volume = (high ? 0.21 : 0.73) * (0.69 + 0.23 * noise())
      const cutoff = Math.min(cloud.length - start, hz * duration)
      for (let k = 0; k < cutoff; k++) {
        const s = k / hz,
          u = s / duration
        const window = wave(u * 0.5)
        const q = speed * s + phase + drift * wave(s * 4.76)
        const flare = wave(q * 2.002) * (0.29 + 0.15 * drift) + wave(q * 3.001) * 0.086
        cloud[start + k] += (wave(q) + flare) * window * window * volume
      }
    }
    let air = 0
    sound(
      'veil' + i,
      length,
      (t, n) => {
        const waver = wave(4.53 * t + i * 0.31) * 0.018 + wave(0.61 * t) * 0.046
        const cycle = t * 277.18263 + waver - (1 - exp(-t * 14)) * (i === 0 ? 0.025 : i === 1 ? 0.49 : -0.247)
        const bow = wave(cycle + 0.019 * wave(cycle * 2.01)) + 0.24 * wave(cycle * 2.001)
        const lift = 0.51 + 0.29 * wave(t * 0.53 + i * 0.33)
        air += 0.11 * (noise() - air)
        const breath = wave(cycle * 3.01) * air * 0.21 + air * 0.22
        const grain = cloud[n] * (0.4 + 0.3 * lift)
        return (grain + bow * (0.74 - 0.39 * lift) + breath) * (1 - exp(-t * 22)) * exp(-t * 0.33)
      },
      0.52,
    )
  }
}
