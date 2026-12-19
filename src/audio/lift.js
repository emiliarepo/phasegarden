export function buildup({ grain, play, samples, rate, pitch }) {
  let index = 0,
    mode = 0
  function begin(world, start) {
    index = 0
    mode = (world + Math.floor(start / 48)) % 3
  }
  function playTick(beat, age, lift, x, chord) {
    const n = index++
    const pan = Math.sin(n * 2.39 + 0.46) * 0.71
    const seconds = age / rate
    const spread = lift * lift
    if (!n) {
      play(samples.breath, 0.158, 1.42, 0.15, 0.59, 1.23, 0.17, 0.36, 2)
      play(samples.splash, 0.115, -0.43, -0.26, 0.35, 0.41, 0.17, 0.1, 2, 5200)
    }
    const division = lift < 0.44 ? 4 : lift < 0.73 ? 3 : 2
    if (n % division) return
    if (mode === 0 || (mode === 2 && n % 4 < 2)) {
      const offset = (seconds % 1.35) + beat * (0.62 + pan * 0.19)
      const rate = (1 + 0.008 * pan) * (n % 5 ? -1 : 0.5) * (1 + spread * 0.997)
      grain(offset, rate, 0.14 + 0.069 * x, 0.128 + 0.083 * lift, pan)
    }
    if (mode === 1 || mode === 2) {
      const i = chord[1 + ((n * 3) % 5)]
      const reverse = n % 5 === 0
      const speed = pitch(i - 49) * (reverse ? -1 : 1)
      play(
        samples.sigh0,
        0.077 + 0.096 * lift,
        speed,
        pan,
        0.51,
        0.16 - 0.085 * lift,
        0.007,
        0.047,
        2,
        reverse ? 10600 : 543,
      )
    }
    if (n % 3 === 0 || n % 8 === 2) {
      const k = n % 3 === 0 ? samples.foil : samples.kiss
      play(k, 0.14 * lift, 0.67 + spread * 1.04, -pan, 0.29, 0.075, 0.001, 0.016, 2)
    }
  }
  return { begin, playTick }
}
