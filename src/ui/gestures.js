export function createGestures() {
  const $ = (id) => document.getElementById(id)
  let trace = [],
    prev = null
  const seeds = [],
    stars = [],
    ribbon = $('ribbon').getContext('2d')
  function capture(f, prior, t) {
    if (f.pressed && !prior?.pressed) trace = []
    const slot = f.lastSlot,
      tick = f.tick
    if (
      slot >= 0 &&
      (!prior || slot !== prior.lastSlot || f.originX !== prior.originX || f.originY !== prior.originY)
    ) {
      const due = (slot + 32) * 3
      if (seeds.at(-1)?.due === due) seeds.pop()
      seeds.push({ slot, due, x: f.originX, y: f.originY })
    }
    while (seeds.length && seeds[0].due <= tick) seeds.shift()
    if (f.reply > (prior?.reply || 0) + 0.07) stars.push({ at: t, x: f.answerX, y: f.answerY })
    while (stars.length && t - stars[0].at > 0.68) stars.shift()
  }
  function feedback(f, tension, replay, clean) {
    const held = tension !== null || (replay && f.holding) || f.autoRise
    const waiting = f.release,
      landed = f.flare > 0.22,
      cut = f.cutQueued || f.cut > 0
    const label = held
      ? replay || f.autoRise
        ? 'Building'
        : 'Let go to drop'
      : waiting || landed
        ? 'Drop'
        : 'Hold to build'
    const build = $('build'),
      slice = $('cut')
    if ($('holdText').textContent !== label) $('holdText').textContent = label
    const cutLabel = f.cutQueued ? 'Queued' : f.cutName || 'Break'
    if ($('cutText').textContent !== cutLabel) $('cutText').textContent = cutLabel
    build.classList.toggle('active', held || waiting || landed)
    build.classList.toggle('fall', !held && (waiting || landed))
    slice.classList.toggle('active', cut)
    if (held || waiting || landed) build.style.setProperty('--fill', held ? f.lift : waiting ? 1 : f.flare)
    if (cut) slice.style.setProperty('--fill', f.cut || 1)
    const answer = f.reply > 0.063
    const riff = f.bars > 0 && (held || waiting || !seeds.length || f.lastSlot <= f.firstSlot)
    const hidden = !seeds.length && !answer && !riff
    if ($('phrase').hidden !== hidden) $('phrase').hidden = hidden
    if (hidden || clean) return
    const beats = seeds.length ? Math.min(8, Math.ceil((seeds[0].due - f.tick) / 12)) : 0
    const words = riff
      ? (f.firstSlot < 0 ? 'Lead' : 'Your riff') + ' · ' + f.bars + (f.bars === 1 ? ' bar' : ' bars')
      : answer
        ? 'Reply'
        : 'Reply in ' + beats + (beats === 1 ? ' beat' : ' beats')
    if ($('replyText').textContent !== words) $('replyText').textContent = words
    ribbon.clearRect(0, 0, 264, 28)
    if (riff) {
      const step = Math.min(48, 244 / f.size)
      ribbon.lineWidth = 1.6
      ribbon.strokeStyle = '#ffcb9c9c'
      ribbon.beginPath()
      for (let i = 0; i < f.size; i++) {
        const high = (f.figure >>> (4 * i)) & 15
        ribbon.lineTo(13 + i * step, 23 - 1.6 * high)
      }
      ribbon.stroke()
      for (let i = 0; i < f.size; i++) {
        const high = (f.figure >>> (4 * i)) & 15
        const playing = f.lit === i
        ribbon.fillStyle = playing ? '#fffbd9' : '#ffb18e'
        ribbon.beginPath()
        ribbon.arc(13 + i * step, 23 - 1.6 * high, playing ? 6 : 3.5, 0, Math.PI * 2)
        ribbon.fill()
      }
      return
    }
    ribbon.fillStyle = '#fffbec44'
    ribbon.fillRect(6, 13, 244, 2)
    for (let i = 0; i < 8; i++) ribbon.fillRect(6 + i * 30, 10, 2, 8)
    for (const seed of seeds) {
      const x = 246 - 2.5 * Math.min(96, seed.due - f.tick)
      ribbon.fillStyle = '#ffb18e'
      ribbon.beginPath()
      ribbon.arc(x, 14, 5, 0, Math.PI * 2)
      ribbon.fill()
    }
    star(ribbon, 250, 14, answer ? 13 : 9, answer ? '#fffbd9' : '#ffb18e')
  }
  function star(c, x, y, len, color) {
    c.fillStyle = color
    c.beginPath()
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? len : len * 0.23
      c.lineTo(x + r * Math.cos((i * Math.PI) / 4), y + r * Math.sin((i * Math.PI) / 4))
    }
    c.fill()
  }
  function followsLead(seed, f) {
    const pt = Math.round(seed.x * 2047) + Math.round(seed.y * 2047) * 2048
    for (let i = 0; i < f.size; i++) if (f.positions[i] === pt) return true
    return false
  }
  function constellation(c, w, h, t, frame, still) {
    c.globalCompositeOperation = 'source-over'
    c.lineWidth = 1.2
    let prev
    for (const seed of seeds) {
      if (frame.presence > 0.45 && seed.slot <= frame.firstSlot && followsLead(seed, frame)) continue
      const x = seed.x * w,
        y = (1 - seed.y) * h
      if (prev && seed.due - prev.due < 10) {
        c.globalAlpha = 0.28
        c.strokeStyle = '#ffe2c4'
        c.beginPath()
        c.moveTo(prev.x, prev.y)
        c.lineTo(x, y)
        c.stroke()
      }
      prev = { x, y, due: seed.due }
      c.globalAlpha = 0.89
      c.fillStyle = '#ffddb7'
      c.strokeStyle = '#2c142dbb'
      c.beginPath()
      c.arc(x, y, 3.3, 0, Math.PI * 2)
      c.fill()
      c.stroke()
    }
    for (const point of stars) {
      const x = point.x * w,
        y = (1 - point.y) * h
      const a = 1 - (t - point.at) / 0.68
      c.globalAlpha = a
      const color = '#ffdab2'
      if (!still) {
        c.strokeStyle = color
        c.beginPath()
        c.arc(x, y, 13 + (1 - a) * 45, 0, Math.PI * 2)
        c.stroke()
        c.shadowColor = color
        c.shadowBlur = 10
      }
      star(c, x, y, still ? 10 : 7 + 15 * a, '#fffbea')
      c.shadowBlur = 0
      c.strokeStyle = '#42263f8a'
      c.stroke()
    }
  }
  function inkFrame(c, w, h, f, t, still) {
    const x = f.fingerX * w,
      y = (1 - f.fingerY) * h
    if (prev && prev[0] > t) trace = []
    prev = [t, x, y]
    if (f.pressed && (!trace.length || t - trace[trace.length - 1][0] > 0.008)) trace.push(prev)
    while (trace.length && t - trace[0][0] > 0.78) trace.shift()
    if (still) trace = []
    c.clearRect(0, 0, w, h)
    c.save()
    c.globalCompositeOperation = 'lighter'
    for (let n = 1; n < trace.length; n++) {
      const [ts, a, b] = trace[n],
        [l, u, v] = trace[n - 1]
      if (ts - l > 0.12) continue
      let amount = (1 - (t - ts) / 0.78) ** 2
      for (let i = 0; i < 3; i++) {
        c.globalAlpha = amount * (i === 0 ? 0.97 : 0.41)
        c.strokeStyle = ['#fff7dd', '#ffb9aa', '#70e7ff'][i]
        c.lineWidth = i === 0 ? 2 : 1.2
        const xoff = i * Math.sin(7 * l) * 8,
          yoff = i * Math.cos(8 * ts) * 8
        c.beginPath()
        c.moveTo(u + xoff, v + yoff)
        c.lineTo(a + xoff, b + yoff)
        c.stroke()
      }
      c.fillStyle = '#ffdac0'
      c.globalAlpha = amount * 0.94
      c.beginPath()
      c.arc(
        a + 22 * Math.sin(51 * ts) * (1 - amount),
        b + (1 - amount) * 33 * Math.cos(65 * ts),
        1.83,
        0,
        Math.PI * 2,
      )
      c.fill()
    }
    if (f.pressed || trace.length) {
      const strength = f.pressed ? 1 : 1 - (t - trace[trace.length - 1][0]) / 0.78
      c.globalAlpha = strength
      c.strokeStyle = '#ffead8'
      c.lineWidth = 1.5
      c.beginPath()
      c.arc(x, y, 17 + f.spark * 7, 0, Math.PI * 2)
      c.stroke()
      c.fillStyle = '#fffef9'
      c.beginPath()
      c.arc(x, y, 4.6, 0, Math.PI * 2)
      c.fill()
      c.globalAlpha = strength * 0.2
      const light = c.createRadialGradient(x, y, 3, x, y, 72)
      light.addColorStop(0, '#ffb197')
      light.addColorStop(1, '#ff957100')
      c.fillStyle = light
      c.fillRect(x - 72, y - 72, 144, 144)
    }
    if (f.touch > 0.035 && !still) {
      const u = f.touchX * w,
        v = (1 - f.touchY) * h
      c.strokeStyle = '#ffdfb8'
      c.fillStyle = '#ffead8'
      c.lineWidth = 1.6
      c.globalAlpha = f.touch ** 0.57
      c.beginPath()
      c.arc(u, v, 8 + (0.98 - f.touch) * 0.078 * Math.min(w, h), 0, Math.PI * 2)
      c.stroke()
      c.beginPath()
      c.arc(u, v, 5 * f.touch, 0, Math.PI * 2)
      c.fill()
    }
    constellation(c, w, h, t, f, still)
    c.restore()
  }

  function paint(ctx, px, py, frame, t, still, redraw) {
    const emitting = frame.pressed || trace.length || stars.length || seeds.length || frame.touch > 0.035
    if (emitting || redraw || prev) inkFrame(ctx, px, py, frame, t, still)
    if (!emitting) prev = null
  }
  function reset() {
    trace = []
    prev = null
    seeds.length = stars.length = 0
  }
  return {
    capture,
    feedback,
    paint,
    reset,
    resize() {
      trace = []
    },
  }
}
