const cuts = [
  { name: 'Undertow', length: 24, tint: 0 },
  { name: 'Triplet', length: 36, tint: 1 },
  { name: 'Vacuum', length: 18, tint: 2 },
  { name: 'Ricochet', length: 30, tint: 3 },
  { name: 'Halve', length: 48, tint: 4 },
  { name: 'Stitch', length: 12, tint: 5 },
  { name: 'Orbit', length: 42, tint: 6 },
]

export function breakDeck(random) {
  const pool = []
  let last
  return () => {
    if (!pool.length) pool.push(...cuts)
    let i = Math.floor(random() * pool.length)
    if (pool[i] === last) i = (i + 1) % pool.length
    last = pool.splice(i, 1)[0]
    return last
  }
}

export function spliceTape({ play, beat, grain, tapeL, tapeR, rate, samples, mask }) {
  let anchor = 0
  return function fracture(cut, d, sample, B) {
    if (!d) anchor = sample
    const ticks = B / 12,
      progress = d / cut.length
    function tape(age, speed, length, amplitude, pan = 0) {
      const start = (anchor - Math.floor(age * B * rate)) & mask
      for (const side of [-1, 1])
        play(
          side < 0 ? tapeL : tapeR,
          amplitude,
          (speed * rate) / 32000,
          0.58 * side + pan,
          0.16,
          length * ticks + 0.01,
          0.004,
          0.017,
          2,
          start,
        )
    }
    switch (cut.name) {
      case 'Undertow':
        if (d % 6) return false
        tape(0.5 + d / 16, -1.47 + progress, 6, 0.388)
        if (!d) play(samples.suction, 0.195, 0.84, -0.34, 0.49, 0.35)
        break
      case 'Triplet':
        if (d % 4) return false
        if (d % 12 === 0) tape(2 - d / 24, 1, 4, 0.37)
        else
          beat(
            d % 12 === 4 ? 7 : 12,
            0.3 - progress * 0.08,
            ticks * 4,
            1.24 - progress * 0.56,
            d % 12 === 4 ? 0.42 : -0.42,
          )
        break
      case 'Vacuum':
        if (!d) play(samples.floor, 0.44, 0.53, 0, 0.18, 0.36)
        else if (d === 12) tape(0.06, -0.88, 6, 0.37)
        else return false
        break
      case 'Ricochet':
        if (![0, 6, 11, 15, 18, 20, 22, 25].includes(d)) return false
        beat(
          d % 2 ? 7 : 4,
          0.27 - 0.18 * progress,
          ticks * (6 - progress * 5),
          0.67 * 2 ** (progress * 1.72),
          Math.sin(2.2 * d) * 0.69,
          0.36,
        )
        if (d % 2 === 0) grain(B * (1 + d / 12), 1.59, 0.094, 0.126, 0.57 * Math.cos(d))
        break
      case 'Halve':
        if (d % 12) return false
        tape(2 - d / 24, 0.5, 12, 0.453)
        if (d === 24) play(samples.hands, 0.243, 0.64, 0.06, 0.6)
        break
      case 'Stitch':
        if (![0, 3, 5, 6, 9, 10].includes(d)) return false
        if (!d || d === 6) tape(1.25 - d / 12, 1.1, 3, 0.372)
        else beat(d === 5 ? 4 : 11, 0.24, 0.051, d === 9 ? -0.91 : 1.63, d % 2 ? 0.37 : -0.37, 0.11)
        break
      case 'Orbit':
        if (d % 7 !== 0) return false
        tape(1 + d / 14, d % 2 ? -0.75 : 1, 5, 0.283, d % 2 ? 0.4 : -0.4)
        play(samples.bubble, 0.171, 2 ** (((d / 7) % 3) * 0.5833), d % 2 ? -0.57 : 0.57, 0.64, 0.27)
        break
    }
    return true
  }
}
