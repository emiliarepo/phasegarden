export function makeFallback(canvas) {
  const target = document.createElement('canvas')
  canvas.replaceWith(target)
  target.id = 'world'
  const g = target.getContext('2d')
  const palettes = [
    ['#ff563e', '#356aff'],
    ['#04efbd', '#38ceff'],
    ['#ff4924', '#ff9811'],
    ['#ec5abc', '#9c7fff'],
    ['#ff4f00', '#ffe4ab'],
    ['#ff3eae', '#bebaff'],
    ['#ff8938', '#2af590'],
    ['#80e3fa', '#2181ff'],
  ]
  let w, h
  return {
    resize(W, H) {
      target.width = w = W
      target.height = h = H
    },
    paint(f, t, title, still) {
      const [a, b] = palettes[f.world],
        e = f.y,
        x = f.x,
        k = still ? 0 : f.motion
      let phone = w / h < 0.92
      g.fillStyle = '#060618'
      g.fillRect(0, 0, w, h)
      g.save()
      g.translate(w * (title && !phone ? 0.69 : 0.5), h * (title && phone ? 0.28 : 0.5))
      let scale = Math.min(h, w) * 0.46
      g.scale(scale, scale)
      let haze = g.createRadialGradient(0, 0, 0.016, 0, 0, 1.7)
      haze.addColorStop(0, a + '9e')
      haze.addColorStop(0.31, b + '55')
      haze.addColorStop(1, '#05061100')
      g.fillStyle = haze
      g.fillRect(-2, -2, 4, 4)
      g.globalCompositeOperation = 'lighter'
      for (let j = 0; j < 520; j++) {
        let angle = j * 2.4 + k * 0.043,
          r = (2.2 * (j % 117)) / 116
        g.fillStyle = j % 6 === 0 ? '#ffe89aaf' : '#ffffff41'
        g.beginPath()
        g.arc(Math.cos(angle) * r, Math.sin(angle) * r, 0.0015 + 0.002 * (j % 4), 0, Math.PI * 2)
        g.fill()
      }
      g.rotate(k * 0.124 + x * 1.1)
      for (let j = 0; j < 350; j++) {
        const s = j / 350,
          p = j % 7,
          turn = k * 0.71 + j * 0.018
        g.save()
        g.rotate(p * 0.898 + s * 0.42 + Math.sin(k * 0.21 + p) * 0.28)
        let r = (0.61 + e * 0.49 + 0.194 * Math.cos(turn) + 0.19 * f.flare - 0.32 * f.lift) * (1 - s * 0.47)
        g.beginPath()
        g.moveTo(0, 0)
        g.bezierCurveTo(0.47, -0.61 + s, r, -0.48, r, 0.02)
        g.bezierCurveTo(r, 0.41 + s * 0.27, 0.26 * Math.cos(turn), 0.07, 0, 0)
        g.lineWidth = 0.0023
        g.strokeStyle = (j % 3 === 0 ? b : a) + '59'
        g.stroke()
        g.restore()
      }
      g.restore()
    },
  }
}
