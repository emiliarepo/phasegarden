export function voicePool(rate, kicks, ringLength) {
  let count = 0
  const out = { left: 0, right: 0, wetL: 0, wetR: 0 }
  const voices = Array.from({ length: 96 }, () => ({
    buf: null,
    n: 0,
    dx: 1,
    left: 0,
    right: 0,
    wet: 0,
    age: 0,
    life: 0,
    a: 1,
    r: 1,
    bus: 0,
  }))
  function play(
    buf,
    amp,
    speed = 1,
    pan = 0,
    wet = 0.1,
    len = 100,
    attack = 0.00065,
    release = 0.007,
    bus = 0,
    offset = 0,
  ) {
    if (amp < 0.0004 || count === voices.length) return
    if (kicks.has(buf)) {
      for (let j = 0; j < count; j++) {
        const v = voices[j]
        if (kicks.has(v.buf)) {
          v.life = Math.min(v.life, v.age + rate * 0.012)
          v.r = 1 / (rate * 0.012)
        }
      }
    }
    if (count > 63) {
      if (amp < 0.081 || (len > 1.3 && amp < 0.138)) return
      len = Math.min(len, 0.31)
    }
    const v = voices[count++]
    v.buf = buf
    v.n = offset
    v.dx = (speed * 32000) / rate
    v.left = amp * Math.sqrt(1 - pan)
    v.right = amp * Math.sqrt(1 + pan)
    v.wet = wet
    v.bus = bus
    v.age = 0
    v.life =
      buf.length === ringLength
        ? len * rate
        : Math.min(len * rate, (speed > 0 ? buf.length - 1.001 - offset : offset) / Math.abs(v.dx))
    v.a = 1 / Math.max(6, attack * rate)
    v.r = 1 / Math.max(12, release * rate)
  }

  function thin() {
    if (count > 53) {
      for (let j = 0; j < count; j++) {
        const v = voices[j]
        if (v.bus === 1 && v.age > rate * 0.25) v.life = Math.min(v.life, v.age + 1 / v.r)
      }
    }
  }
  function mix(drum, backing, pump, lift, levels) {
    let beat = 0,
      music = 0
    let left = 0,
      right = 0,
      wetL = 0,
      wetR = 0
    for (let j = count - 1; j >= 0; j--) {
      const v = voices[j],
        k = v.n | 0,
        u = v.buf
      let z = u[k] + (v.n - k) * ((k + 1 === ringLength ? u[0] : u[k + 1]) - u[k])
      const amp = Math.min(1, v.age * v.a, (v.life - v.age) * v.r)
      z *=
        amp *
        (v.bus === 0
          ? drum
          : v.bus === 1
            ? backing
            : v.bus === 3
              ? (0.63 + 0.37 * pump) * (1 - lift * 0.91)
              : 1)
      const rhythmic = v.bus === 0
      if (rhythmic) z *= levels[0]
      if (v.bus === 1 || v.bus === 3) z *= levels[2]
      let L = z * v.left,
        R = z * v.right
      if (rhythmic) beat += L + R
      else music += L + R
      left += L
      right += R
      wetL += L * v.wet
      wetR += R * v.wet
      v.n += v.dx
      if (v.n < 0) v.n += ringLength
      if (v.n >= ringLength) v.n -= ringLength
      if (++v.age >= v.life) {
        count--
        voices[j] = voices[count]
        voices[count] = v
      }
    }

    out.beat = beat * 0.5
    out.music = music * 0.5
    out.left = left
    out.right = right
    out.wetL = wetL
    out.wetR = wetR
    return out
  }
  return {
    play,
    thin,
    mix,
    get count() {
      return count
    },
  }
}
