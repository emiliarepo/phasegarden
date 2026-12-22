const pitched = {
  twoStep: 'fold1',
  undertow: 'wire',
  murmuration: 'vapor',
  circuit: 'rubber',
  whiteout: 'fold5',
}
export function percussion({ samples, play, rand, pitch, tuning }) {
  function rush(index, velocity, speed, pan) {
    const start = Math.floor(((index + (speed < 0 ? 0.96 : 0)) * 32000 * 60) / 164 / 4)
    play(samples.rush, velocity, speed, pan, 0.08, 0.096 / Math.abs(speed), 0.001, 0.009, 0, start)
  }
  function kick(name, strength, step) {
    const accent = step % 4 === 0 ? 1 : 0.81
    const len = name === 'undertow' || name === 'whiteout' ? 0.42 : 0.25
    const { thump, weight, click, hat } = tuning()
    const amp = strength * accent
    play(samples[name + 'Kick'], 0.5 * amp, pitch(0) * thump, 0, 0.013, len * weight, 0.00062, 0.044)
    // A little of the visit's hat on the attack, pitched right down.
    if (click > 0.3) play(samples[hat + 'Hat'], 0.13 * click * amp, 0.42, 0, 0.03, 0.022, 0.0005, 0.014)
    if (name === 'slipstream') rush(step === 0 ? 0 : 10, strength * 0.16, 1.03, -0.08)
  }
  // `room` throws the wires into the reverb.
  function rim(name, strength, step, x, index, room = 1) {
    const ghost = step % 4 !== 0
    if (name === 'twoStep') {
      play(samples.crush0, strength * (ghost ? 0.16 : 0.32), 1.18, -0.05, 0.08)
      play(samples.hands, 0.132 * strength, 1.04, 0.13, Math.min(1.3, 0.22 * room), 0.28)
      return
    }
    const open = step === 12 || name === 'undertow' || name === 'whiteout'
    const pan = 0.12 * Math.sin(index * 0.53)
    const velocity = strength * (ghost ? 0.46 : 1)
    const brush = name === 'whiteout'
    const body = brush ? 0.085 : name === 'slipstream' ? 0.141 : 0.207
    const tail = ghost ? 0.05 : open ? 0.3 : 0.15
    const { head, wires, wire, tail: length } = tuning()
    play(samples[name + 'Head'], body * velocity, (ghost ? 1.13 : 1) * head, pan, 0.09, tail, 0.001, 0.027)
    play(
      samples[wires + 'Wires'],
      velocity * (ghost ? 0.082 : brush ? 0.087 : 0.153 + 0.09 * x),
      (0.91 + 0.17 * x + 0.036 * pan) * wire,
      -pan,
      Math.min(1.3, (brush ? 0.54 : 0.21) * room),
      tail * length,
      0.001,
      0.03,
    )
    if (name === 'slipstream') rush(ghost ? 7 : step > 8 ? 12 : 4, 0.19 * strength, 0.91 + x * 0.11, 0.09)
    if (name === 'orchid' && ghost) rush(step, 0.112 * strength, 0.84 + x * 0.21, -pan)
  }
  function air(name, strength, index, x, chord) {
    const side = 0.61 * Math.sin(index * 1.86)
    const accent = index % 4 === 2
    const a = strength * (accent ? 0.158 : 0.091)
    const { hat: surface, air: brightness } = tuning()
    const hat = name === 'twoStep' ? samples.foil : samples[surface + 'Hat']
    if (name === 'orchid') {
      const open = accent && (index % 16 === 14 || (index % 16 === 6 && x > 0.54))
      const length = open ? 0.122 + 0.049 * x : 0.041 + 0.034 * x
      play(
        hat,
        a * (accent ? 1.04 : 0.52),
        (0.86 + 0.21 * x + 0.065 * rand()) * brightness,
        side * 0.44,
        0.114,
        length,
        0.001,
        0.031,
      )
      return
    }
    if (name === 'helios' || name === 'switchyard') {
      const offset = (index % 13) * 177
      const hard = name === 'helios' ? index % 7 === 1 : index % 8 === 5
      play(
        hard ? samples.latch : hat,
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
    } else if (name === 'slipstream') {
      if (index % 5 < 2) {
        play(hat, a * 0.78, 1.08 + side * 0.19, side, 0.18, 0.067, 0.002, 0.009)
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
      play(samples[pitched[name]], a * 1.15, speed, side, 0.36, 0.102 + 0.11 * x, 0.001, 0.026)
    } else {
      const k = name === 'whiteout' ? 0.85 : name === 'murmuration' ? 0.92 : 1
      play(hat, a, k * (0.8 + 0.41 * x + 0.12 * rand()) * brightness, side, 0.174, accent ? 0.132 : 0.068)
    }
  }
  // A hit that breaks into several. Pitch and level travel over the length of the split.
  function split(name, row, { count, span, bend, pitch: [from, to], fade }, strength, x, step, later) {
    const time = (i) => span * step * (1 - (1 - i / count) ** (1 / bend))
    const pan = 0.45 * rand() - 0.22
    for (let i = 1; i < count; i++) {
      const u = i / count
      const speed = from * (to / from) ** u
      const level = strength * (fade[0] + (fade[1] - fade[0]) * u)
      const length = Math.min(0.13, (time(i + 1) - time(i)) * 1.3 + 0.008)
      later(time(i), () => {
        if (row === 2) {
          const hat = name === 'twoStep' ? samples.foil : samples[tuning().hat + 'Hat']
          play(hat, 0.15 * level, speed * (0.92 + 0.3 * x), pan + u * 0.5, 0.16, length, 0.0007, 0.008)
        } else if (name === 'twoStep') {
          play(samples.crush0, 0.21 * level, 1.18 * speed, pan, 0.12, length, 0.0007, 0.008)
        } else {
          play(
            samples[name + 'Head'],
            0.13 * level,
            1.1 * speed * tuning().head,
            -pan,
            0.1,
            length,
            0.0007,
            0.008,
          )
          play(
            samples[tuning().wires + 'Wires'],
            0.15 * level,
            speed * tuning().wire,
            pan,
            0.2,
            length,
            0.0007,
            0.008,
          )
        }
      })
    }
  }
  function litter(name, { sound, level, pan }, energy, x) {
    const a = level * energy
    if (sound < 0.35) rush([7, 13, 9, 23][Math.floor(sound * 11)], a * 0.1, 0.9 + 0.2 * x, pan)
    else if (name === 'twoStep') play(samples.foil, a * 0.07, 0.9, pan, 0.16, 0.05, 0.001, 0.014)
    else if (sound < 0.7) play(samples[name + 'Hat'], a * 0.08, 0.86 + 0.2 * x, pan, 0.16, 0.05, 0.001, 0.014)
    else play(samples[name + 'Wires'], a * 0.055, 1.05, pan, 0.18, 0.05, 0.0007, 0.02)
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
  return { kick, rim, air, split, litter, metal }
}
