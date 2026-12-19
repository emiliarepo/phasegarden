const shades = ['#ffad81', '#81e5ff', '#e1b4ff']
export function strand(node, lane) {
  const c = node.getContext('2d')
  node.width = 480
  node.height = 164
  const shape = new Float32Array(128)
  const color = shades[lane]
  const max = [1.96, 2.52, 3.54][lane]
  const alpha = c.createLinearGradient(0, 0, 480, 0)
  alpha.addColorStop(0, color + '00')
  alpha.addColorStop(0.28, color)
  alpha.addColorStop(0.79, color)
  alpha.addColorStop(1, color + '00')
  return (f, still) => {
    const { waves, index } = f.meters
    let level = 0
    const time = still ? 0 : f.motion
    for (let i = 0; i < 128; i++) {
      const value = waves[lane * 128 + ((index + i) % 128)]
      level += (Math.min(1, Math.sqrt(max * value)) - level) * 0.43
      shape[i] = level
    }
    for (let i = 126; i >= 0; i--) shape[i] += 0.55 * (shape[i + 1] - shape[i])
    c.clearRect(0, 0, 480, 164)
    c.strokeStyle = alpha
    c.globalCompositeOperation = 'lighter'
    for (let j = 0; j <= 16; j++) {
      const v = (j - 8) / 8
      c.beginPath()
      for (let i = 0; i < 128; i++) {
        const s = i / 127
        const rise = Math.sin(s * Math.PI) ** 0.65
        const a = i * 0.089 + time * (0.78 + lane * 0.31) + lane * 2.39
        const lobe = 0.25 * Math.sin(a * 1.9 + v) + 0.75 * Math.sin(a + v * 1.84)
        const y =
          82 + rise * (10 * Math.cos(a * 0.39 - time) + lobe * (12 + 60 * shape[i]) + v * 9 * shape[i])
        c.lineTo(s * 480, y)
      }
      c.lineWidth = j % 8 === 0 ? 2.45 : 1.55
      c.globalAlpha = j % 8 === 0 ? 0.69 : 0.31
      c.stroke()
    }
  }
}
