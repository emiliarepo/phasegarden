// All voices start at C#4 so the same pitch calculation works for phrases and taps.
export function instruments(sound, noise, hz, resonator) {
  const { exp, tanh } = Math
  const wave = (cycles) => Math.sin(2 * Math.PI * cycles)
  const f = 277.18263

  // Orchid. The tine bends on impact, leaving a warmer, slightly beating pair.
  sound('tine', 2.4, (t) => {
    const p = f * t + 0.028 * (1 - exp(-t * 48))
    const bite = 0.19 * exp(-t * 12) * wave(3.008 * p)
    const pickup = wave(p + bite) + 0.46 * wave(p * 1.003 + bite * 0.64)
    return tanh(pickup + 0.23 * wave(2 * p) * exp(-t * 4)) * exp(-t * 2.7)
  })

  // Undertow. A short noise burst circulates through a damped string.
  const length = Math.floor(hz / f - 0.5)
  const string = new Float32Array(length)
  const fraction = hz / f - length - 0.5
  let last = 0,
    prev = 0
  sound(
    'pool',
    2.1,
    (t, i) => {
      const k = i % length
      const a = string[k]
      const b = (a + last) * 0.5
      last = a
      const loop = b + fraction * (prev - b)
      prev = b
      string[k] = loop * 0.994 + (i < length ? noise() * 0.32 + wave(f * t) : 0)
      return 0.72 * string[k] + 0.28 * wave(f * t + 0.23 * exp(-t * 18)) * exp(-t * 4)
    },
    0.24,
  )

  // Helios. Two close metal modes beat against a fast, inharmonic strike.
  sound('alloyBell', 1.65, (t) => {
    const p = f * t
    const ring = wave(p) + 0.52 * wave(1.007 * p) + 0.43 * wave(2.71 * p) * exp(-t * 6)
    return (ring + 0.48 * wave(5.43 * p + 0.16 * wave(7 * p)) * exp(-t * 31)) * exp(-t * 3.1)
  })

  // Murmuration. Two formants open out of an airy reed attack.
  const throat = resonator(817, 0.986)
  const nose = resonator(1370, 0.978)
  sound(
    'reedChoir',
    2.6,
    (t) => {
      const p = f * t + 0.012 * wave(4.9 * t) - 0.11 * (1 - exp(-t * 38))
      const air = noise()
      const reed = tanh(2.6 * wave(p) + 0.58 * wave(2 * p)) + 0.062 * air
      const vowel = throat(reed) * 0.037 + nose(reed) * 0.023
      return (
        (wave(p) * 0.47 + vowel * (1 - exp(-t * 11)) + air * 0.13 * exp(-t * 17)) *
        (1 - exp(-t * 96)) *
        exp(-t * 0.98)
      )
    },
    0.3,
  )

  // Slipstream. A bowed fifth fades into a pair of fluttering octave harmonics.
  sound(
    'kite',
    2.25,
    (t) => {
      const p = f * t + 0.018 * wave(t * 5.2) + 0.012 * wave(t * 7.7)
      const bow = wave(p) + 0.48 * wave(1.499 * p) * exp(-t * 6)
      const high = wave(2.006 * p) + wave(1.994 * p)
      return (bow + high * (0.14 + 0.18 * (1 - exp(-t * 6)))) * (1 - exp(-t * 94)) * exp(-t * 1.52)
    },
    0.28,
  )

  // Soft Circuit. Move the resonant peak from the fifth harmonic down to the second.
  sound('talk', 1.16, (t) => {
    const p = f * t + 0.073 * exp(-t * 49)
    const open = exp(-t * 14)
    const mouth = (1 - open) * wave(p * 2) + open * wave(p * 5)
    return tanh(wave(p) * 0.68 + mouth * 0.87 + 0.22 * wave(p * 3.01)) * exp(-t * 5.4)
  })

  // Switchyard. A pulse with a narrowing duty cycle excites a falling resonance.
  let low = 0,
    band = 0
  sound('relay', 1.05, (t) => {
    const p = f * t
    const sweep = exp(-t * 12)
    const pulse = tanh(4 * (wave(p) + 0.65 * (1 - sweep)))
    const cutoff = 2 * Math.sin((Math.PI * (442 + 2470 * sweep)) / hz)
    low += cutoff * band
    band += cutoff * (pulse - low - 0.31 * band)
    return tanh(low * 0.67 + band * 0.48 + 0.31 * wave(p)) * exp(-t * 6.8)
  })

  // Whiteout. A clear first partial gives way to slow, detuned swells.
  sound(
    'rime',
    3.6,
    (t) => {
      const p = f * t
      const frost = wave(2.002 * p + 0.12 * wave(0.7 * t)) + wave(1.998 * p)
      const halo = frost * 0.31 + wave(3.005 * p) * 0.21 + wave(4.99 * p) * 0.096
      return (0.72 * wave(p) + halo * (1 - exp(-t * 5)) + noise() * 0.05 * exp(-t * 22)) * exp(-t * 0.94)
    },
    0.38,
  )

  // Gloss. Seven saws spread around C#3, two octaves of air above them, one sound for each side.
  for (let side = 0; side < 2; side++) {
    const root = f / 2 / hz
    const detune = [-0.0108, -0.0061, -0.0024, 0, 0.0027, 0.0066, 0.0112]
    const phases = detune.map((_, i) => (0.37 * i * (side + 1.7)) % 1)
    let low = 0,
      dark = 0
    sound(
      'gloss' + side,
      2.8,
      (t) => {
        let stack = 0
        for (let i = 0; i < 7; i++) {
          const step = root * (1 + detune[i] * (side ? -1.07 : 1)) * (i % 3 === 2 ? 2 : 1)
          let p = phases[i] + step
          if (p >= 1) p -= 1
          phases[i] = p
          // Round off the jump so the saw stays clean when it is played high.
          const edge = p < step ? 1 - (1 - p / step) ** 2 : p > 1 - step ? 1 - (1 - (1 - p) / step) ** 2 : 1
          stack += (2 * p - 1) * edge * (i === 3 ? 1.3 : 0.8)
        }
        const open = 0.16 + 0.62 * exp(-t * 3.4)
        low += open * (stack - low)
        dark += 0.024 * (low - dark)
        return tanh(0.42 * (low - dark)) * (1 - exp(-t * 260)) * exp(-t * 0.9)
      },
      0.4,
    )
  }
}
