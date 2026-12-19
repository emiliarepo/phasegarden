import { worldMenu } from './ui/world-menu.js'
import { icon } from './ui/icons.js'
import { createGestures } from './ui/gestures.js'
import { makeEditor } from './ui/score.js'
import { makePlayer } from './player.js'
import { makeStage } from './stage/stage.js'
import { makeFallback } from './stage/fallback.js'
const $ = (id) => document.getElementById(id)
const body = document.body,
  menu = $('menu'),
  pad = $('stage')
const rooms = [
  'Orchid',
  'Undertow',
  'Helios',
  'Murmuration',
  'Slipstream',
  'Soft Circuit',
  'Switchyard',
  'Whiteout',
]
const styles = [
  'Deep pulse',
  'Half-time',
  'Warped electro',
  'Choral IDM',
  'Jungle',
  'Vocal two-step',
  'Acid electro',
  'Shoegaze',
]
document.querySelectorAll('[data-icon]').forEach((n) => (n.innerHTML = icon(n.dataset.icon)))
const choices = rooms.map((name, i) => {
  let b = document.createElement('button')
  b.setAttribute('aria-label', name + ' · ' + styles[i])
  b.setAttribute('aria-keyshortcuts', String(i + 1))
  b.innerHTML = '<span>' + name + '<small>' + styles[i] + '</small></span>'
  b.onclick = (event) => {
    worlds.close(event.detail === 0)
    if (event.detail) pad.focus({ preventScroll: true })
    choose(i)
  }
  $('selector').append(b)
  return b
})
const replayHint = 'Replay   ·   Touch to take over'
let mode = 'home',
  current = 0,
  frame,
  tour = false,
  muted = false
let still = matchMedia('(prefers-reduced-motion: reduce)').matches
let titleTime = 2.16,
  stage,
  clean = false,
  hintTimer = 0,
  loadingTimer = 0
let x = 0.32,
  y = 0.58,
  dragging = -1,
  tension = null,
  lastInput = 0,
  toastToken = 0,
  returnHelp = false
const keys = new Set()
const setMode = (v) => {
  worlds.close()
  mode = v
  body.dataset.mode = v
}
const stamp = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
function announce(msg, time = 1400) {
  clearTimeout(toastToken)
  $('toast').textContent = msg
  $('toast').classList.add('visible')
  toastToken = setTimeout(() => $('toast').classList.remove('visible'), time)
}
function updateScene(i) {
  current = i
  $('room').textContent = rooms[i]
  $('worldList').setAttribute('aria-label', rooms[i] + '. Choose world')
  worlds.tint(i)
  for (let n = 0; n < choices.length; n++) {
    choices[n].setAttribute('aria-pressed', String(n === i))
    choices[n].classList.remove('queued')
  }
}
const worlds = worldMenu(
  choices,
  () => current,
  () => still,
  () => editor.hideMix(),
)
function choose(i) {
  worlds.close()
  wake()
  if (mode === 'home') {
    updateScene(i)
    titleTime = 2.16
    redraw = true
  } else if (mode === 'live') {
    choices.forEach((b, j) => b.classList.toggle('queued', i === j && i !== current))
    player.send('world', i)
  }
}
$('nextScene').onclick = () => choose(((frame?.pending >= 0 ? frame.pending : current) + 1) % choices.length)
$('prevScene').onclick = () =>
  choose(((frame?.pending >= 0 ? frame.pending : current) + choices.length - 1) % choices.length)
function wake() {
  lastInput = performance.now()
  body.classList.remove('idle')
}
function onframe(data) {
  if (mode === 'home') return
  if (!innerWidth || !innerHeight || document.hidden) away()
  if (!frame) {
    clearTimeout(loadingTimer)
    if ($('toast').textContent === 'Tuning…') $('toast').classList.remove('visible')
  }
  if (!player.replay && $('toast').textContent === replayHint) $('toast').classList.remove('visible')
  gestures.capture(data, frame, player.time)
  frame = data
  if (player.replay) tour = data.tour
  if (frame.world !== current) {
    updateScene(frame.world)
    if (!body.classList.contains('perform') && innerWidth < 1081 && !clean)
      announce(rooms[current] + ' · ' + styles[current], 1250)
  }
}
function error(e) {
  console.error(e)
  resetTouch()
  fresh()
  announce('Audio stopped. Tap Play to try again.', 5200)
}
const player = makePlayer(onframe, () => pause(false), error)
const gestures = createGestures()
const editor = makeEditor({ send: player.send, pilot: toggleAuto, wake, announce })
function toggleAuto() {
  tour = !tour
  $('tour').setAttribute('aria-pressed', String(tour))
  player.send('tour', tour)
  wake()
  body.classList.remove('hint')
  if (mode === 'live') announce(tour ? 'Autopilot · drag to steer' : 'Manual · stay here')
}
function setClean(v) {
  worlds.close()
  clean = v
  body.classList.toggle('clean', v)
  wake()
}
function start(replay = false) {
  if (menu.open) menu.close()
  wake()
  setMode('live')
  frame = null
  windowStart = 0
  fpsSamples = 0
  gestures.reset()
  redraw = true
  $('phrase').hidden = true
  body.classList.toggle('hint', !replay)
  $('toast').classList.remove('visible')
  clearTimeout(loadingTimer)
  loadingTimer = setTimeout(() => {
    if (!frame && mode === 'live') announce('Tuning…', 7500)
  }, 230)
  editor.reset()
  player.start(current, tour, replay)
  x = 0.32
  y = 0.58
  pad.focus({ preventScroll: true })
  if (replay) announce(replayHint, 2500)
  clearTimeout(hintTimer)
  hintTimer = setTimeout(() => body.classList.remove('hint'), 7600)
}
function resetTouch() {
  clearTimeout(holdTimer)
  $('contact').hidden = true
  if (dragging !== -1 || keys.size) player.send('off')
  keys.clear()
  dragging = -1
  body.classList.remove('drag')
  if (tension !== null) drop(false)
}
function pause(help = false) {
  worlds.close()
  if (mode === 'live') {
    resetTouch()
    player.stop()
    setMode('paused')
    windowStart = 0
    fpsSamples = 0
  }
  $('instructions').hidden = !help
  $('paused').hidden = help
  $('pausedTitle').textContent = player.ended
    ? 'Set complete'
    : player.replay
      ? 'Replay paused'
      : 'Set paused'
  $('resume').disabled = player.ended
  $('replay').disabled = player.duration < 0.17
  $('save').disabled = !canSave()
  $('elapsed').textContent = stamp(player.time) + '  /  ' + rooms[current]
  $('saveNote').textContent =
    player.duration > maxWavMinutes * 60
      ? 'WAV export is available for sets up to ' + maxWavMinutes + ' minutes.'
      : 'Your set stays here until you reload, close the page or start a new set.'
  $('tour').disabled = player.replay
  $('tour').setAttribute('aria-pressed', String(tour))
  if (!menu.open) menu.showModal()
  if (help) $('got').focus({ preventScroll: true })
  else if (!player.ended) $('resume').focus({ preventScroll: true })
}
function dismiss() {
  if (returnHelp) {
    returnHelp = false
    pause(false)
    return
  }
  if (mode === 'paused' && player.ended) {
    fresh()
    return
  }
  menu.close()
  if (mode === 'paused') {
    setMode('live')
    player.resume()
    wake()
    pad.focus({ preventScroll: true })
  }
}
function fresh() {
  menu.close()
  editor.hideMix()
  body.classList.remove('perform')
  setMode('home')
  setClean(false)
  updateScene(0)
  $('toast').classList.remove('visible')
  $('holdText').textContent = 'Hold to build'
  $('build').classList.remove('active')
  frame = null
  titleTime = 2.16
  redraw = true
  gestures.reset()
}
function mute() {
  muted = !muted
  player.mute(muted)
  $('mute').innerHTML = icon(muted ? 'muted' : 'volume')
  $('mute').setAttribute('aria-pressed', String(muted))
  $('mute').title = muted ? 'Unmute (M)' : 'Mute (M)'
  $('mute').setAttribute('aria-label', muted ? 'Unmute' : 'Mute')
}
function motion(v) {
  still = v
  body.classList.toggle('still', still)
  $('motion').setAttribute('aria-pressed', String(still))
  $('motion').title = still ? 'Full motion (L)' : 'Reduce motion (L)'
  $('motion').setAttribute('aria-label', still ? 'Full motion' : 'Reduce motion')
}
motion(still)
function build(key) {
  if (tension !== null || mode !== 'live') return
  tension = key
  player.send('build')
  wake()
  $('build').classList.add('active')
  $('holdText').textContent = 'Let go to drop'
  body.classList.remove('hint')
}
function drop(commit = true) {
  if (tension === null) return
  player.send(commit ? 'drop' : 'cancel')
  tension = null
  $('build').classList.remove('active')
  $('holdText').textContent = commit ? 'Drop' : 'Hold to build'
  wake()
}
function split() {
  if (mode !== 'live') return
  player.send('slice')
  wake()
  body.classList.remove('hint')
}
$('build').onpointerdown = (e) => {
  if (e.button !== 0) return
  $('build').setPointerCapture(e.pointerId)
  build(e.pointerId)
}
$('build').onpointerup = (e) => {
  if (e.pointerId === tension) drop()
}
$('build').onpointercancel = $('build').onlostpointercapture = (e) => {
  if (e.pointerId === tension) drop(false)
}
$('build').onkeydown = (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    if (!e.repeat) build(e.key)
  }
}
$('cut').onclick = split
$('start').onclick = () => {
  tour = false
  start()
}
$('listen').onclick = () => {
  tour = true
  start()
}
$('pause').onclick = () => pause()
$('mute').onclick = mute
$('help').onclick = () => pause(true)
$('motion').onclick = () => {
  motion(!still)
  redraw = true
  announce(still ? 'Reduced motion' : 'Full motion')
}
$('hide').onclick = () => {
  setClean(true)
  announce('Top right or H to show controls', 1700)
}
$('show').onclick = () => setClean(false)
$('learn').onclick = () => {
  returnHelp = true
  pause(true)
}
$('close').onclick = $('got').onclick = $('resume').onclick = dismiss
$('replay').onclick = () => start(true)
$('fresh').onclick = fresh
$('tour').onclick = toggleAuto
menu.oncancel = (e) => {
  e.preventDefault()
  dismiss()
}
const maxWavMinutes = 16
let saving = false
function canSave() {
  return !saving && player.duration >= 0.17 && player.duration <= maxWavMinutes * 60
}
$('save').onclick = async () => {
  saving = true
  const b = $('save')
  b.disabled = true
  b.textContent = 'Saving…'
  try {
    await player.save()
  } catch {
    $('saveNote').textContent = 'Could not save the WAV. Your set is still here. Try again.'
  } finally {
    b.innerHTML = icon('download') + 'Save audio'
    saving = false
    b.disabled = !canSave()
  }
}
const clamp = (v) => Math.max(0, Math.min(1, v))
let pointer, holdTimer, axis
const contact = $('contact')
function locate(e, on) {
  x = clamp(e.clientX / innerWidth)
  y = clamp(1 - e.clientY / innerHeight)
  contact.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)'
  player.send(on ? 'on' : 'move', x, y)
  wake()
}
pad.onpointerdown = (e) => {
  if (e.button !== 0 || dragging !== -1 || mode === 'paused') return
  if (mode === 'home') {
    tour = false
    start()
  }
  dragging = e.pointerId
  pad.setPointerCapture(dragging)
  pointer = [e.clientX, e.clientY]
  axis = null
  contact.hidden = false
  body.classList.add('drag')
  locate(e, true)
  holdTimer = setTimeout(() => build(e.pointerId), 340)
}
pad.onpointermove = (e) => {
  if (e.pointerId !== dragging) return
  const dx = Math.abs(e.clientX - pointer[0]),
    dy = Math.abs(e.clientY - pointer[1])
  if (!axis && Math.max(dx, dy) < 7) return
  clearTimeout(holdTimer)
  if (!axis) body.classList.remove('hint')
  axis = dx / innerWidth > dy / innerHeight ? 'Tone' : 'Energy'
  locate(e, false)
}
pad.onpointerup =
  pad.onpointercancel =
  pad.onlostpointercapture =
    (e) => {
      if (e.pointerId !== dragging) return
      clearTimeout(holdTimer)
      if (e.pointerId === tension) drop(e.type === 'pointerup')
      dragging = -1
      contact.hidden = true
      if (!keys.size) {
        player.send('off')
        body.classList.remove('drag')
      }
    }
function cue(f) {
  const hint =
    tension !== null
      ? 'Release to drop'
      : f.release
        ? 'Drop queued'
        : f.flare > 0.16
          ? 'Drop'
          : dragging !== -1 && axis
            ? axis + ' ' + Math.round((axis === 'Energy' ? f.y : f.x) * 100) + '%'
            : ''
  if ($('cue').textContent !== hint) $('cue').textContent = hint
}
document.addEventListener('pointerup', player.unlock, { passive: true })
document.addEventListener('pointermove', wake, { passive: true })
let keyFocus = false
document.addEventListener(
  'pointerdown',
  () => {
    keyFocus = false
    wake()
  },
  { passive: true },
)
document.addEventListener('keydown', (e) => {
  if (
    e.metaKey ||
    e.ctrlKey ||
    e.altKey ||
    e.defaultPrevented ||
    e.target.closest('select') ||
    (e.target.matches('input[type=range]') && e.key.startsWith('Arrow'))
  )
    return
  const k = e.key.toLowerCase()
  if (menu.open) {
    if (k === 'p' && !e.repeat) dismiss()
    if (k === 'm' && !e.repeat) mute()
    return
  }
  if (e.target.closest('button') && (k === 'enter' || k === ' ')) {
    if (keyFocus || e.target.id === 'worldList') return
    pad.focus({ preventScroll: true })
  }
  if (k === 'tab') keyFocus = true
  wake()
  if (k.startsWith('arrow') && mode === 'live') {
    e.preventDefault()
    if (!keys.size) {
      x = frame?.x ?? x
      y = frame?.y ?? y
      player.send('on', x, y)
      body.classList.add('drag')
      body.classList.remove('hint')
    }
    if (!keys.has(k)) {
      x = clamp(x + 0.036 * ((k === 'arrowright') - (k === 'arrowleft')))
      y = clamp(y + 0.036 * ((k === 'arrowup') - (k === 'arrowdown')))
      player.send('xy', x, y)
    }
    keys.add(k)
    return
  }
  if (e.repeat) return
  if (k === 'm') mute()
  if (k === 'l') $('motion').click()
  if (k === '?') pause(true)
  if (/^[1-8]$/.test(k)) choose(+k - 1)
  if (mode === 'home' && ['enter', ' ', 'a'].includes(k)) {
    e.preventDefault()
    tour = k === 'a'
    start()
    return
  }
  if (mode !== 'live') return
  if (k === 'escape' && (editor.close() || editor.hideMix())) return
  if (k === 'escape' && !COMPARE && !body.classList.contains('perform')) return editor.fold()
  if (k === 'p' || k === 'escape') pause()
  if (k === 'h') setClean(!clean)
  if (k === ' ') {
    e.preventDefault()
    build(e.key)
  }
  if (k === 'f') split()
  if (k === 'a') toggleAuto()
  if (k === 's') editor.fold()
  if (k === 'r') {
    editor.remix()
    if (body.classList.contains('perform')) announce('Remix · Z to undo')
  }
  if (k === 'z') editor.recall()
  if (k === 'c') editor.view()
  if (k === 'e') editor.steps()
  if (['g', 'b', 'v'].includes(k)) editor.cycle(['g', 'b', 'v'].indexOf(k), e.shiftKey ? -1 : 1)
  if (k === 'enter') {
    player.send('on', x, y)
    if (!keys.size && dragging === -1) player.send('off')
  }
})
document.addEventListener('keyup', (e) => {
  if (e.key === tension) drop()
  if (keys.delete(e.key.toLowerCase()) && !keys.size && dragging === -1) {
    player.send('off')
    body.classList.remove('drag')
  }
})
function away() {
  worlds.close()
  if (mode === 'live') pause()
}
if (window.top !== window && 'IntersectionObserver' in window) {
  const view = new IntersectionObserver((entries) => {
    if (!entries.at(-1).isIntersecting) away()
    else redraw = true
  })
  view.observe(pad)
}
window.addEventListener('blur', away)
window.addEventListener('pagehide', away)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) away()
  else redraw = true
})
updateScene(0)
const ink = $('ink'),
  ctx = ink.getContext('2d')
let px = 0,
  py = 0,
  dpr = 1,
  quality = 1,
  redraw = true,
  then = 0,
  windowStart = 0,
  fpsSamples = 0
let lastBeat = -1,
  lastSecond = -1
function size() {
  if (!innerWidth || !innerHeight) {
    away()
    return
  }
  gestures.resize()
  px = innerWidth
  py = innerHeight
  dpr = Math.min(devicePixelRatio, 2)
  const scale = Math.min(dpr, Math.sqrt(2350000 / (px * py))) * quality
  stage.resize(Math.round(px * scale), Math.round(py * scale))
  ink.width = Math.round(px * dpr)
  ink.height = Math.round(py * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  redraw = true
}
function render(now) {
  requestAnimationFrame(render)
  if (document.hidden || !innerWidth || !innerHeight) return
  const home = mode === 'home'
  if (!redraw && (mode === 'paused' || menu.open || (still && home))) return
  const dt = now - then
  if (!redraw && dt < (still ? 40 : home ? 32 : 15.5)) return
  const delta = Math.min(0.09, Math.max(0, dt / 1000))
  then = now
  if (mode === 'live' && keys.size) {
    const d = delta * 0.57
    x = clamp(x + d * (keys.has('arrowright') - keys.has('arrowleft')))
    y = clamp(y + d * (keys.has('arrowup') - keys.has('arrowdown')))
    player.send('xy', x, y)
  }
  if (!home && !frame) return
  if (home) {
    titleTime += delta * 0.34
    const f = {
      x: 0.344,
      y: 0.618,
      world: current,
      spark: 0.2,
      motion: titleTime,
      level: 0.145,
      impact: 0,
      snare: 0,
      dust: 0,
      lift: 0,
      flare: 0,
      shift: 0,
      cut: 0,
    }
    stage.paint(f, titleTime, true, still)
    if (redraw) ctx.clearRect(0, 0, px, py)
  } else {
    const t = player.time
    if (
      !body.matches('.browsing,.quick') &&
      now - lastInput > 4600 &&
      tension === null &&
      dragging === -1 &&
      !keys.size
    )
      body.classList.add('idle')
    const n = Math.floor(frame.tick / 12) % 4
    if (n !== lastBeat) {
      document.querySelectorAll('.dots i').forEach((el, i) => el.classList.toggle('lit', i === n))
      lastBeat = n
    }
    if (Math.floor(t) !== lastSecond) {
      document.querySelector('time').textContent = stamp(t)
      lastSecond = Math.floor(t)
    }
    cue(frame)
    gestures.feedback(frame, tension, player.replay, clean)
    if (!clean) editor.refresh(frame, still)
    const caption = player.replay ? 'Replay' : 'Live'
    if ($('meterText').textContent !== caption) $('meterText').textContent = caption
    stage.paint(frame, t, false, still, 1, editor.offset(), editor.orbit())
    gestures.paint(ctx, px, py, frame, t, still, redraw)
    if (!still && mode === 'live') {
      if (!windowStart) windowStart = now
      if (now - windowStart > 1800) {
        if (fpsSamples > 0 && fpsSamples < (now - windowStart) * 0.026 && quality > 0.59) {
          quality *= 0.8
          size()
        }
        fpsSamples = 0
        windowStart = now
      }
      fpsSamples++
    }
  }
  redraw = false
}
function boot() {
  try {
    stage = makeStage($('world'))
  } catch (e) {
    console.error(e)
  }
  if (!stage) stage = makeFallback($('world'))
  size()
}
boot()
addEventListener('resize', size)
$('world').addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  away()
})
$('world').addEventListener('webglcontextrestored', boot)
requestAnimationFrame(render)
