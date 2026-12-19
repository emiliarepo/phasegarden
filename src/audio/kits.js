// Main grooves, then the four variations available in Mix.
export const kits = [
  'twoStep',
  'undertow',
  'orchid',
  'murmuration',
  'slipstream',
  'circuit',
  'helios',
  'whiteout',
  'murmuration',
  'switchyard',
  'helios',
  'whiteout',
]

export function drumHeads(sound, noise, resonator) {
  const { exp, tanh } = Math
  const wave = (cycles) => Math.sin(2 * Math.PI * cycles)

  function kick(name, root, bend, settle, decay, strike) {
    sound(
      name + 'Kick',
      0.53,
      (t) => {
        const phase = root * t + bend * (1 - exp(-settle * t))
        const head = wave(phase) + 0.18 * wave(2 * phase + 0.04)
        return tanh(1.48 * head * exp(-decay * t) + strike(t, phase))
      },
      0.08,
    )
  }
  kick('orchid', 46.25, 1.56, 61, 8.7, (t, p) => (0.53 * wave(3.01 * p) + 0.23 * wave(7 * p)) * exp(-90 * t))
  kick(
    'undertow',
    36.71,
    2.45,
    28,
    6.3,
    (t, p) => 0.39 * wave(p * 1.5) * exp(-24 * t) + 0.37 * noise() * exp(-130 * t),
  )
  kick('helios', 51.91, 0.88, 123, 13, (t, p) => 0.63 * wave(4 * p + 0.33 * wave(917 * t)) * exp(-108 * t))
  kick(
    'murmuration',
    41.2,
    1.13,
    46,
    9.2,
    (t, p) => 0.46 * wave(2.98 * p + 0.08 * wave(174 * t)) * exp(-51 * t),
  )
  kick('slipstream', 55, 1.32, 89, 15, (t, p) => (0.58 * wave(2.45 * p) + 0.59 * noise()) * exp(-103 * t))
  kick(
    'circuit',
    43.65,
    1.32,
    78,
    11,
    (t, p) => 0.36 * wave(2 * p) * exp(-39 * t) + 0.61 * wave(1320 * t) * exp(-302 * t),
  )
  kick(
    'switchyard',
    46.25,
    0.72,
    179,
    10.7,
    (t, p) => 0.42 * tanh(3 * wave(3 * p)) * exp(-57 * t) + 0.29 * noise() * exp(-352 * t),
  )
  kick(
    'whiteout',
    41.2,
    1.75,
    23,
    6.8,
    (t, p) => 0.22 * wave(p * 2.004) * exp(-13 * t) + 0.16 * noise() * exp(-41 * t),
  )

  // The head and wires are separate so a ghost hit can leave the wires almost still.
  function snare(name, root, decay, mode, color, tail, excite) {
    const shell = resonator(color, 0.91)
    const wire = resonator(color * 1.73, 0.83)
    sound(name + 'Head', 0.35, (t) => {
      const p = root * t + 0.48 * (1 - exp(-t * 143))
      return tanh(1.35 * (wave(p) + 0.48 * wave(mode * p) * exp(-t * 19)) * exp(-decay * t))
    })
    sound(
      name + 'Wires',
      0.58,
      (t) => {
        const n = noise()
        const band = 0.39 * shell(n) + 0.27 * wire(n) + 0.17 * n
        return tanh(1.8 * band * excite(t)) * exp(-tail * t)
      },
      0.08,
    )
  }
  const flap = (t, start, rate) => (t < start ? 0 : exp(-(t - start) * rate))
  // Staggered palms against a low rim.
  snare(
    'orchid',
    186,
    36,
    1.56,
    1260,
    12,
    (t) => 0.33 + exp(-t * 215) + flap(t, 0.011, 228) + flap(t, 0.024, 110),
  )
  // A hollow floor drum followed by a late splash.
  snare('undertow', 138.59, 18, 1.49, 840, 7, (t) => 0.34 + 0.54 * exp(-t * 68) + flap(t, 0.047, 22))
  snare('helios', 246.94, 31, 2.71, 3210, 22, (t) => 0.46 + 0.47 * wave(693 * t) + flap(t, 0.016, 163))
  snare('murmuration', 207.65, 29, 1.5, 1680, 10, (t) => 0.29 + 0.87 * (1 - exp(-t * 118)) * exp(-t * 32))
  // A tightly gated double stroke that still reads at jungle tempo.
  snare('slipstream', 218, 38, 1.82, 2440, 19, (t) => 0.48 + 0.74 * exp(-t * 91) + flap(t, 0.008, 135))
  snare(
    'circuit',
    196,
    44,
    2.14,
    1890,
    16,
    (t) => 0.24 + exp(-t * 122) + flap(t, 0.019, 78) + flap(t, 0.033, 182),
  )
  snare(
    'switchyard',
    233.08,
    48,
    3.17,
    3740,
    26,
    (t) => 0.44 + 0.55 * Math.sign(wave(1740 * t)) + flap(t, 0.013, 90),
  )
  snare('whiteout', 164.81, 19, 2.002, 1120, 6, (t) => (1 - exp(-t * 37)) * (0.73 + 0.21 * wave(t * 16)))

  function hat(name, color, decay, motion) {
    const sizzle = resonator(color, 0.84)
    let last = 0
    sound(name + 'Hat', 0.32, (t) => {
      const n = noise()
      const hiss = n - last
      last = n
      return tanh((0.31 * hiss + 0.53 * sizzle(n)) * motion(t)) * exp(-decay * t)
    })
  }
  hat('orchid', 7100, 19, (t) => 0.75 + 0.25 * wave(106 * t))
  hat('undertow', 3850, 16, (t) => 0.43 + flap(t, 0.038, 53))
  hat('helios', 5690, 54, (t) => wave(1831 * t) * wave(3229 * t))
  hat('murmuration', 5280, 17, (t) => (1 - exp(-t * 98)) * (0.78 + 0.22 * wave(51 * t)))
  hat('slipstream', 6430, 44, (t) => 0.54 + flap(t, 0.012, 137))
  hat('circuit', 6800, 36, (t) => 0.58 + 0.39 * wave(170 * t + 0.6 * wave(93 * t)))
  hat('switchyard', 4740, 41, (t) => Math.sign(wave(2670 * t) + wave(3931 * t)))
  hat('whiteout', 4180, 12, (t) => (1 - exp(-t * 54)) * (0.56 + 0.41 * wave(37 * t)))
}
