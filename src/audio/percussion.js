const rootPitch = [0.99, 0.92, 1.139, 0.96, 1.08, 1.016, 1.025, 0.905]
const backbeats = [
  ['crush0', 1.18, 'hands', 1.04],
  ['skin', 0.82, 'hands', 0.83],
  null,
  ['crush1', 0.91, 'dust1', 0.78],
  ['snap', 1.13, 'crush0', 1.13],
  ['crush1', 1.12, 'kiss', 0.76],
  ['snap', 0.94, 'latch', 0.78],
  ['dust1', 0.58, 'foot', 0.74],
]
const hats = ['foil', 'dust1', 'foil', 'splash', 'sand', 'dust0', 'sand', 'splash']
const pitched = ['fold1', 'wire', 'suction', 'vapor', 'zip', 'rubber', 'splash', 'fold5']
export function percussion({ samples, play, rand, pitch }) {
  function rush(index, velocity, speed, pan) {
    const start = Math.floor(((index + (speed < 0 ? 0.96 : 0)) * 32000 * 60) / 164 / 4)
    play(samples.rush, velocity, speed, pan, 0.08, 0.096 / Math.abs(speed), 0.001, 0.009, 0, start)
  }
  function kick(world, strength, step) {
    const accent = step % 4 === 0 ? 1 : 0.81
    play(samples.thud, 0.551 * strength * accent, rootPitch[world], 0, 0.013, 0.32, 0.00062, 0.038)
    if (world === 4) rush(step === 0 ? 0 : 10, strength * 0.16, 1.03, -0.08)
    else play(samples.foot, (world === 2 ? 0.21 : 0.18) * strength, 0.96 + 0.21 * accent, 0, 0.055, 0.076)
  }
  function rim(world, strength, step, x, index) {
    const ghost = step % 4 > 0
    const a = ghost ? 0.5 : 1
    if (world === 2) {
      const bar = Math.floor(index / 16)
      const open = step === 12
      const pan = 0.12 * Math.sin(index * 0.53)
      play(
        samples.crush1,
        (ghost ? 0.074 : 0.204) * strength,
        0.91 + x * 0.16,
        pan,
        0.13,
        ghost ? 0.052 : 0.104,
      )
      if (ghost) rush(step, 0.112 * strength, 0.84 + x * 0.21, -pan)
      else
        play(
          samples.hands,
          (open ? 0.153 : 0.098) * strength,
          0.87 + 0.02 * (bar % 3),
          -pan,
          0.26,
          open ? 0.18 : 0.09,
        )
      return
    }
    const [main, speed, layer, rate] = backbeats[world]
    if (world === 6 && index % 32 === 12) {
      play(samples.hands, 0.175 * strength, 0.97 + x * 0.29, 0.17, 0.22, 0.134)
      play(samples.crush0, 0.141 * strength, 1.31, -0.26, 0.15, 0.051)
      return
    }
    if (world === 4) {
      const rate = step === 12 ? 1.028 : 0.897
      rush(ghost ? 7 : step > 8 ? 12 : 4, 0.265 * strength, rate + x * 0.11, 0.09)
      play(samples.dust1, 0.162 * a * strength, rate + 0.03, -0.21, 0.17, 0.13)
    } else
      play(
        samples[main],
        (world === 7 ? 0.154 : 0.32) * a * strength,
        speed * (ghost ? 1.22 : 1),
        -0.052,
        0.082 + world * 0.019,
      )
    play(
      samples[layer],
      (world === 4 ? 0.206 : 0.132) * a * strength,
      rate + 0.05 * rand(),
      0.13,
      0.221,
      0.28,
    )
  }
  function air(world, strength, index, x, chord) {
    const side = 0.61 * Math.sin(index * 1.86)
    const accent = index % 4 === 2
    const a = strength * (accent ? 0.174 : 0.104)
    if (world === 2) {
      const open = accent && (index % 16 === 14 || (index % 16 === 6 && x > 0.54))
      const length = open ? 0.122 + 0.049 * x : 0.041 + 0.034 * x
      play(
        samples[open ? 'dust1' : 'dust0'],
        a * (accent ? 1.04 : 0.52),
        0.86 + 0.21 * x + 0.065 * rand(),
        side * 0.44,
        0.114,
        length,
        0.001,
        0.031,
      )
      return
    }
    if (world === 6) {
      const offset = (index % 13) * 177
      const hard = index % 7 === 1
      play(
        samples[hard ? 'latch' : 'dust0'],
        a * (hard ? 1.39 : 1.04),
        0.69 + x * 0.35,
        side,
        0.22,
        hard ? 0.098 : 0.051,
        0.0007,
        0.009,
        0,
        hard ? offset : 0,
      )
    } else if (world === 4) {
      if (index % 5 < 2) {
        play(samples.foil, a * 0.78, 1.08 + side * 0.19, side, 0.18, 0.067, 0.002, 0.009)
        return
      }
      rush(
        [7, 13, 9, 23, 21, 15, 28][index % 7],
        a * 0.82,
        index % 5 === 3 && x > 0.5 ? -1.24 : 1.04 + 0.42 * x,
        side,
      )
    } else if (x > 0.65 && index % 5 === 1) {
      const speed = pitch(chord[3 + (index % 3)] - 58)
      play(samples[pitched[world]], a * 1.15, speed, side, 0.36, 0.102 + 0.11 * x, 0.001, 0.026)
    } else {
      const k = world === 7 ? 0.85 : world === 3 ? 0.92 : 1
      play(samples[hats[world]], a, k * (0.8 + 0.41 * x + 0.22 * rand()), side, 0.174, accent ? 0.132 : 0.068)
    }
  }
  function detail(style, bar, n, energy, x) {
    if (energy < 0.55 || style === 7 || style === 11 || n < 24) return
    if (style === 4 && n % 6 === 0 && (bar + n / 6) % 3) {
      const late = (n / 6 + bar) % 4 === 3
      play(
        samples[late ? 'dust1' : 'dust0'],
        (late ? 0.189 : 0.108) * energy,
        0.92 + x * 0.18,
        late ? 0.22 : -0.23,
        0.1,
        0.132,
      )
    }
    if (style === 4 && bar % 2 && energy > 0.62) {
      const phrase = [
        [5, 13, 17, 28, 31, 34, 41, 46],
        [4, 10, 14, 22, 25, 26, 32, 38, 43, 44],
      ][bar % 4 === 3 ? 1 : 0]
      const tap = phrase.indexOf(n)
      if (tap < 0) return
      const slice = [13, 7, 11, 4, 19, 7, 21][(tap + bar) % 7]
      const speed = (tap % 4 === 2 ? -1 : 1) * (0.94 + 0.16 * (tap % 5))
      rush(slice, (tap % 3 === 0 ? 0.192 : 0.124) * energy, speed, 0.39 * Math.sin(n * 1.1))
      return
    }
    if (style === 2) {
      const slot = (48 * bar + n) % 30
      if (slot === 3 || slot === 13 || slot === 24) {
        const airy = slot === 13
        const pan = 0.56 * Math.sin(0.71 * bar)
        play(
          samples[airy ? 'dust1' : 'dust0'],
          (0.065 + 0.04 * x) * energy,
          0.69 + x * 0.39,
          pan,
          0.41,
          airy ? 0.11 : 0.056,
          0.003,
          0.016,
        )
      }
      const slice = [27, 33, 39, 41, 45].indexOf(n)
      if (slice >= 0 && (energy > 0.7 || slice === 1 || slice === 4)) {
        const part = [7, 13, 23, 9, 15][slice]
        const speed = slice === 2 ? -0.94 : 0.78 + slice * 0.083
        rush(part, (slice % 2 ? 0.136 : 0.092) * energy, speed, slice % 2 ? -0.28 : 0.31)
      }
      return
    }
    const phase = bar % 4
    const off = style === 8 || style === 10
    const ticks = off
      ? [4, 16, 32, 40]
      : [
          [8, 22, 32, 41],
          [4, 16, 29, 44],
          [7, 17, 26, 34],
          [4, 22, 28, 40, 44],
        ][phase]
    const i = ticks.indexOf(n)
    if (i === -1 || (energy < 0.68 && i % 2)) return
    const pan = 0.58 * Math.sin((bar * 3 + n) * 1.71)
    const v = (energy + 0.03) * (x > 0.67 ? 0.82 : 1)
    if ((phase === 3 && n >= 28) || (style === 4 && i % 2)) {
      rush(n % 8 ? 7 : 13, v * 0.157, n === 44 ? -0.91 : 0.72 + n * 0.013, pan)
    } else {
      play(
        i % 2 ? samples.foil : samples.kiss,
        v * (i % 2 ? 0.152 : 0.113),
        0.64 + rand() * 0.71,
        pan,
        0.19,
        0.028 + 0.07 * x,
        0.002,
        0.014,
      )
    }
  }
  function metal(index, energy, x, melting) {
    const pan = 0.6 * Math.sin(index * 2.39)
    const type = (index + Math.floor(index / 7)) % 4
    if (type === 1 && !melting) {
      play(samples.tear2, 0.141 * energy, 0.58 + x * 0.49, pan, 0.34, 0.093, 0.006, 0.022)
    } else {
      const rate = (melting ? 0.38 : 0.72) + 0.41 * x + 0.26 * rand()
      const reverse = index % 7 === 0
      play(
        samples['staple' + type],
        0.172 * energy,
        reverse ? -rate : rate,
        pan,
        melting ? 0.52 : 0.24,
        0.069 + rand() * 0.13,
        0.002,
        0.012,
        0,
        reverse ? 4108 : 0,
      )
    }
  }
  return { kick, rim, air, detail, metal }
}
