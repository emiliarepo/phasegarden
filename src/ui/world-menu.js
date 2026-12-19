const colors = ['#ffb18e', '#74e7ff', '#ffbf6a', '#ceafff', '#ff95ae', '#97ffc7', '#ffa478', '#bae4ff']
const count = 56
const clamp = (x) => Math.min(1, Math.max(0, x))

function surface(canvas) {
  const ctx = canvas.getContext('2d')
  const wave = new Float32Array(count + 1),
    speed = wave.slice()
  let w,
    h,
    neck,
    x,
    y,
    glow = 0,
    accent,
    base,
    edge
  function resize(color) {
    base = color
    const scale = Math.min(2, devicePixelRatio)
    w = canvas.parentElement.clientWidth
    h = canvas.parentElement.clientHeight
    neck = document.getElementById('worldList').offsetWidth * 0.5
    canvas.width = (w + 48) * scale
    canvas.height = (h + 48) * scale
    ctx.setTransform(scale, 0, 0, scale, 24 * scale, 24 * scale)
    edge = ctx.createLinearGradient(0, 0, w, h)
    edge.addColorStop(0, base + 'dd')
    edge.addColorStop(0.44, '#ffffff3d')
    edge.addColorStop(0.74, '#b7e9ffad')
    edge.addColorStop(1, base + '55')
  }
  function disturb(u, v, color, strength) {
    x = u
    y = v
    accent = color
    glow = 1
    for (let i = 1; i < count; i++) speed[i] += strength * Math.exp(-(((i / count - u / w) * 12) ** 2))
  }
  function step() {
    for (let i = 1; i < count; i++) {
      speed[i] = 0.93 * speed[i] + 0.37 * (wave[i - 1] + wave[i + 1] - 2 * wave[i]) - 0.023 * wave[i]
    }
    for (let i = 1; i < count; i++) wave[i] += speed[i]
    glow *= 0.957
  }
  function draw(progress, still) {
    ctx.clearRect(-24, -24, w + 48, h + 48)
    if (progress <= 0) return 0
    const p = progress * progress * (3 - 2 * progress)
    const pour = p === 1 ? 0 : Math.sin(Math.PI * p)
    const height = 10 + p * (h - 10)
    const radius = Math.min(25, height * 0.41)
    const spread = 1 - (1 - p) ** 4
    const left = (neck - 22) * (1 - spread)
    const right = w - (w - neck - 22) * (1 - spread)
    function lip(offset, weight) {
      for (let i = 0; i <= count; i++) {
        const f = i / count
        const belly = Math.sin(f * Math.PI)
        const y =
          height +
          offset +
          belly *
            weight *
            ((still ? 0 : wave[i]) * p * (1 - p) +
              pour * (21 + 16 * Math.sin(f * 9 - p * 7) + 9 * Math.cos(f * 17 + p * 6)))
        ctx.lineTo(right - radius - f * (right - left - 2 * radius), y)
      }
    }
    ctx.save()
    ctx.globalAlpha = clamp(progress * 3.4)
    ctx.beginPath()
    ctx.moveTo(left + radius, 0)
    ctx.lineTo(right - radius, 0)
    ctx.quadraticCurveTo(right, 0, right, radius)
    ctx.lineTo(right, height - radius)
    ctx.quadraticCurveTo(right, height, right - radius, height)
    lip(0, 1)
    ctx.quadraticCurveTo(left, height, left, height - radius)
    ctx.lineTo(left, radius)
    ctx.quadraticCurveTo(left, 0, left + radius, 0)
    const water = ctx.createLinearGradient(0, 0, 0, height)
    water.addColorStop(0, '#1b2133f8')
    water.addColorStop(0.58, '#101427fa')
    water.addColorStop(1 - 0.12 * pour - 0.015, '#0c1022fa')
    water.addColorStop(1, p < 1 ? base + 'db' : '#0c1022fa')
    ctx.fillStyle = water
    ctx.fill()
    ctx.strokeStyle = edge
    ctx.stroke()
    ctx.save()
    ctx.clip()
    if (glow > 0.01 && !still) {
      const size = 95 + 55 * (1 - glow)
      const shine = ctx.createRadialGradient(x, y, 0, x, y, size)
      shine.addColorStop(0, accent + '53')
      shine.addColorStop(1, accent + '00')
      ctx.globalAlpha *= glow
      ctx.fillStyle = shine
      ctx.fillRect(0, 0, w, h)
      ctx.beginPath()
      ctx.ellipse(x, y, 10 + 174 * (1 - glow), 6 + 98 * (1 - glow), 0, 0, Math.PI * 2)
      ctx.strokeStyle = accent + '8c'
      ctx.stroke()
    }
    ctx.globalAlpha = pour
    for (let i = 1; i <= 2; i++) {
      ctx.beginPath()
      ctx.moveTo(right - radius, height - i * 2)
      lip(-i * 2, 1 - 0.28 * i)
      ctx.strokeStyle = i === 1 ? '#e4faff44' : base + '24'
      ctx.stroke()
    }
    ctx.restore()
    if (pour > 0.08)
      for (let i = 0; i < 6; i++) {
        const px = neck + (i - 2.5) * w * 0.15 * spread
        const py = height + pour * (41 + 18 * Math.sin(i * 10 + 4 * p))
        ctx.beginPath()
        ctx.ellipse(px, py, pour * (2 + (i % 3)), pour * (5 + (i % 3)), 0.2 * Math.cos(i), 0, Math.PI * 2)
        ctx.fillStyle = base + 'b3'
        ctx.fill()
        ctx.strokeStyle = '#f0fbff99'
        ctx.stroke()
      }
    ctx.restore()
    return p
  }
  return { resize, disturb, step, draw }
}

export function worldMenu(items, selected, still, onOpen) {
  const button = document.getElementById('worldList')
  const panel = document.getElementById('scenes')
  const liquid = surface(document.getElementById('pool'))
  const list = panel.querySelector('#selector')
  let open = false,
    progress = 0,
    frame = 0,
    last = 0,
    remaining = 0,
    settle = 0
  function request() {
    if (!frame) frame = requestAnimationFrame(paint)
  }
  function paint(now) {
    frame = 0
    const dt = Math.max(0, Math.min(50, now - last))
    last = now
    remaining += dt
    while (remaining >= 1000 / 60) {
      liquid.step()
      remaining -= 1000 / 60
    }
    progress = still() ? Number(open) : clamp(progress + dt / (open ? 435 : -275))
    const p = liquid.draw(progress, still())
    const reveal = clamp(1.53 * p - 0.53)
    if (p === 1) list.style.clipPath = 'none'
    else list.style.clipPath = 'inset(0 0 ' + (100 - p * 100) + '% 0 round 20px)'
    list.style.opacity = String(clamp(p * 3.3 - 1.21))
    list.style.transform = 'translateY(' + -17 * (1 - p) + 'px) scale(' + (0.975 + 0.025 * reveal) + ')'
    if (!open && !p) {
      panel.hidden = true
      return
    }
    if (!still() && (p !== Number(open) || now < settle)) request()
  }
  function interact(x, y, color, strength) {
    if (still()) return
    liquid.disturb(x, y, color, strength)
    settle = performance.now() + 1650
    request()
  }
  function resize() {
    if (!panel.hidden) {
      liquid.resize(colors[selected()])
      request()
    }
  }
  function toggle(value, focus = false) {
    if (value === open) return
    open = value
    document.body.classList.toggle('browsing', open)
    button.setAttribute('aria-expanded', String(open))
    panel.inert = !open
    if (open) {
      onOpen()
      panel.hidden = false
      resize()
      interact(button.offsetWidth * 0.65, 24, colors[selected()], 4)
      if (focus) items[selected()].focus({ preventScroll: true })
      else button.focus({ preventScroll: true })
    } else if (focus) button.focus({ preventScroll: true })
    last = performance.now()
    request()
  }
  const close = (focus = false) => toggle(false, focus)
  items.forEach((item, i) => {
    const image = document.createElement('img')
    image.alt = ''
    image.src = WORLD_STILLS[i]
    item.append(image)
    item.style.setProperty('--color', colors[i])
    function ripple() {
      if (progress < 0.7) return
      interact(
        item.offsetLeft + item.offsetWidth * 0.5,
        item.offsetTop + item.offsetHeight * 0.5,
        colors[i],
        2.65,
      )
    }
    item.onpointerenter = item.onfocus = ripple
  })
  button.onclick = (e) => toggle(!open, e.detail === 0)
  window.addEventListener('resize', resize)
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!open || button.contains(e.target) || panel.contains(e.target)) return
      close()
      if (e.target.id === 'stage') e.stopPropagation()
    },
    true,
  )
  document.addEventListener('focusin', (e) => {
    if (open && !panel.contains(e.target) && button !== e.target) close()
  })
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      if (!open) {
        if (e.target === button && e.key === 'ArrowDown') {
          e.preventDefault()
          toggle(true, true)
        }
        return
      }
      const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: 2, ArrowUp: -2 }[e.key]
      if (e.key === 'Escape') close(true)
      else if (offset) {
        const i = items.indexOf(e.target)
        items[i < 0 ? selected() : (i + offset + items.length) % items.length].focus({ preventScroll: true })
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (!e.repeat) (panel.contains(e.target) ? e.target : button).click()
      } else {
        if (['s', 'c', 'e'].includes(e.key.toLowerCase())) close()
        return
      }
      e.preventDefault()
    },
    true,
  )
  return {
    close,
    tint(i) {
      document.getElementById('emblem').src = WORLD_STILLS[i]
      button.parentElement.style.setProperty('--color', colors[i])
      resize()
    },
  }
}
