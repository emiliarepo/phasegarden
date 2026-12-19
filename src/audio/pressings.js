export function pressings(sound, noise, hz) {
  const tau = Math.PI * 2
  const sin = (phase) => Math.sin(phase * tau)
  const { exp, tanh } = Math

  for (let side = 0; side < 2; side++) {
    const flutter = side ? 1 : -1
    let phase = 0,
      round = 0,
      air = 0
    const cabinet = new Float32Array(523 + side * 124)
    sound(
      'velvet' + side,
      2.92,
      (t, i) => {
        const touch = exp(-t * 13.5)
        const wow = 0.0028 * sin(0.91 * t + side * 0.4) + 0.0014 * sin(t * 5.3)
        phase += (138.5913 / hz) * (1 + flutter * 0.0026 + wow + 0.057 * exp(-t * 87))
        const brush = noise() * exp(-133 * t)
        const body = sin(phase + (0.078 + 0.21 * touch) * sin(2 * phase + 0.043 * sin(phase * 3.02)))
        const teeth = 0.31 * sin(phase * 2.004) + 0.19 * sin(phase * 2.993) + 0.13 * sin(phase * 4.008)
        const val = tanh(body + teeth + 0.72 * brush + 0.35 * sin(phase * 1.004 + 0.16))
        round += (0.093 + 0.37 * touch) * (val - round)
        const key = i % cabinet.length
        const room = round + 0.29 * cabinet[key]
        cabinet[key] = room
        air += 0.022 * (room - air)
        return (room - 0.62 * air) * (0.8 + 0.2 * sin(0.74 * t + side * 0.14)) * exp(-1.3 * t)
      },
      0.38,
    )
  }

  for (const [k, first, last, start] of [
    [0, [320, 2250, 3200], [800, 1160, 2700], -0.1],
    [1, [720, 1140, 2470], [335, 730, 2440], 0.135],
    [2, [320, 740, 2840], [460, 2130, 2890], -0.23],
  ]) {
    const mem = Array.from({ length: 3 }, () => ({ a: 0, b: 0, c: 0 }))
    let cycle = 0,
      prev = 0,
      breath = 0
    sound(
      'sigh' + k,
      1.71,
      (t, i) => {
        const sweep = 0.5 - 0.5 * Math.cos(Math.min(1, t * (2.1 + k)) * Math.PI)
        cycle += (277.18263 / hz) * (1 + start * exp(-18 * t) + 0.0051 * sin(5.33 * t) + 0.003 * noise())
        const opening = cycle % 1
        const glottis = opening < 0.73 ? sin(opening / 1.46) ** 2 : 0
        breath += 0.57 * (noise() - breath)
        const air = (0.024 + 0.16 * exp(-37 * t)) * (0.35 + glottis) * breath
        const source = glottis - prev + air
        prev = glottis
        let out = 0
        for (let j = 0; j < 3; j++) {
          const m = mem[j]
          const radius = 0.989 - j * 0.004
          if (!(i % 16)) {
            const center = first[j] + sweep * (last[j] - first[j])
            m.c = 2 * radius * Math.cos((tau * center) / hz)
          }
          const band = source + m.c * m.a - radius * radius * m.b
          out += (band - m.b) * (j === 0 ? 1 : j === 1 ? 0.51 : 0.26)
          m.b = m.a
          m.a = band
        }
        return tanh(out * 0.49 + 0.52 * sin(cycle)) * (1 - exp(-t * 109)) * exp(-t * 1.65)
      },
      0.21,
    )
  }

  const loop = new Float32Array(117)
  let bridge = 0,
    tap = 0,
    contact = 0
  sound(
    'string',
    1.94,
    (t, i) => {
      const read = i % loop.length
      const a = loop[read]
      const b = loop[(read + 1) % loop.length]
      const c = loop[(read + 2) % loop.length]
      const displacement = 0.96 - 0.31 * exp(-t * 49)
      const tension = b * displacement + c * (1 - displacement)
      const finger = noise() * exp(-t * 251)
      const angle = Math.min(1, 277.18 * t)
      const excitation = finger * 0.49 + (angle < 1 ? sin(angle) * (1 + 0.38 * sin(2 * angle)) : 0)
      bridge += 0.71 * (tension - bridge)
      loop[read] = 0.994 * (0.62 * bridge + 0.38 * tension) + excitation
      const pickup = a - loop[(read + 47) % loop.length]
      tap += 0.25 * (pickup - tap)
      contact += 0.087 * (tap - contact)
      return (0.63 * tap + 0.51 * (pickup - contact) + 0.26 * sin(277.18 * t)) * exp(-1.61 * t)
    },
    0.18,
  )

  for (let k = 0; k < 4; k++) {
    const comb = new Float32Array(43 + 7 * k)
    let noiseFloor = 0,
      motion = 0,
      count = 0,
      phase = 0,
      body = 0
    sound('staple' + k, 0.378, (t, i) => {
      motion += (147 + 393 * exp(-48 * t) + 145 * sin(9 * t + k)) / hz
      if (motion >= 1) {
        motion -= 1
        count = 0
      }
      const gate = exp(-0.027 * count++)
      phase += (790 + 240 * k + 3490 * exp(-105 * t) + 410 * gate) / hz
      const contact = (0.37 * noise() + 0.28 * sin(phase + 0.73 * sin(phase * 1.41))) * gate
      noiseFloor += 0.41 * (contact - noiseFloor)
      const finger = tanh(1.63 * noiseFloor + 0.87 * comb[i % comb.length])
      comb[i % comb.length] = finger
      body += 0.17 * (finger - body)
      return (finger - 0.8 * body) * exp(-t * (11 + k))
    })
  }
  let r = 0,
    grain = 0
  sound('foil', 0.22, (t) => {
    const y = noise() + 0.48 * sin(t * 8652 + 0.76 * sin(t * 1238))
    r += 0.68 * (y - r)
    grain += 0.41 * (r - grain)
    const envelope = exp(-t * 82) + 0.58 * exp(-5731 * (t - 0.042) ** 2) + 0.28 * exp(-t * 21)
    return (r - grain) * envelope
  })
}
