export function makeMaterials(sound, noise, rate) {
  const tau = Math.PI * 2
  for (let shape = 0; shape < 3; shape++) {
    const modes = [1, 1.52, 2.14, 3.83, 6.12, 8.24].map((ratio, id) => ({
      angle: 0,
      frequency: (97 + 41 * shape) * ratio,
      loss: (4 + id * 3) / (shape + 1),
      gain: (id === 0 ? 0.34 : 0.86) / (1 + id * 0.43),
    }))
    let memory = 0
    sound(
      'plate' + shape,
      1.64,
      (t) => {
        const relax = Math.exp(-21 * t)
        const strike = Math.exp(-99 * t) + 0.47 * Math.exp(-1330 * (t - 0.073) ** 2)
        const strain = 0.73 * relax + 0.16 * Math.sin(18 * t) * Math.exp(-5 * t)
        let y = 0
        for (const m of modes) {
          m.angle += (tau * m.frequency * (1 + strain + memory * 0.038)) / rate
          y += m.gain * Math.sin(m.angle) * Math.exp(-m.loss * t)
        }
        memory = 0.69 * memory + 0.31 * Math.tanh(y + 0.57 * noise() * strike)
        return memory * (0.42 + 0.45 * Math.sin(11 * t + 0.65) ** 4) + 0.17 * noise() * strike
      },
      0.16,
    )
  }
}
