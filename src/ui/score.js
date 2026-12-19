import { sourceViewer } from './notation.js'
import { choices } from '../audio/parts.js'
import { strand } from './signal.js'
import { stepEditor } from './steps.js'
import { icon } from './icons.js'

const ids = ['A', 'B', 'C']
const labels = ['Mix', 'Code', 'Orbit']
const get = (id) => document.getElementById(id)
function button(text, label, action) {
  const node = document.createElement('button')
  node.textContent = text
  node.title = label
  node.setAttribute('aria-label', label)
  node.onclick = action
  return node
}
function compareSwitcher(change) {
  const panel = document.createElement('div')
  panel.id = 'compare'
  const badge = document.createElement('span')
  const url = new URL(location.href)
  let index = Math.max(0, ids.indexOf(url.searchParams.get('variant')))
  function move(delta) {
    index = (index + delta + ids.length) % ids.length
    badge.textContent = ids[index] + ' · ' + labels[index]
    url.searchParams.set('variant', ids[index])
    history.replaceState(null, '', url)
    change(ids[index])
  }
  panel.append(
    button('←', 'Previous layout', () => move(-1)),
    badge,
    button('→', 'Next layout', () => move(1)),
  )
  document.body.append(panel)
  document.body.classList.add('comparing')
  document.addEventListener('keydown', (e) => {
    if (
      e.defaultPrevented ||
      e.metaKey ||
      e.altKey ||
      e.ctrlKey ||
      get('menu').open ||
      e.target.closest('input,textarea,select,[contenteditable],.cell')
    )
      return
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      if (!e.repeat) move(e.key === 'ArrowLeft' ? -1 : 1)
    }
  })
  move(0)
  return move
}

const parts = ['Beat', 'Bass', 'Melody']
const trackKeys = ['G', 'B', 'V']
function pressed(el, value) {
  if (el.getAttribute('aria-pressed') !== String(value)) el.setAttribute('aria-pressed', String(value))
}
function label(el, value) {
  if (el.textContent !== value) el.textContent = value
}
function speaker(node, id, mute) {
  if (node.dataset.off === String(mute)) return
  node.dataset.off = mute
  node.innerHTML = icon(mute ? 'muted' : 'volume')
  node.title = (mute ? 'Unmute ' : 'Mute ') + parts[id].toLowerCase()
  node.setAttribute('aria-label', node.title)
  pressed(node, mute)
}

export function makeEditor({ send, pilot, wake, announce }) {
  const body = document.body
  const panel = get('score')
  const bench = get('workbench')
  const editor = get('editor')
  const views = Array.from(get('views').children)
  const code = sourceViewer(get('source'), command)
  const targets = [null, null, null]
  let last,
    focus = -1,
    view = 0
  function command(...args) {
    wake()
    body.classList.remove('hint')
    send(...args)
  }
  function changeView(next) {
    view = ids.indexOf(next)
    body.dataset.view = next
    views.forEach((v, i) => pressed(v, i === view))
    if (editor.hidden) fold()
    close()
    wake()
    if (view === 1 && body.dataset.mode === 'live' && innerWidth < 721) announce('Tap a call to play it')
  }
  const move = COMPARE ? compareSwitcher(changeView) : (delta) => changeView(ids[(view + delta + 3) % 3])
  views.forEach((el, i) => (el.onclick = () => move(i - view)))
  if (!COMPARE) changeView('A')
  function choose(i, j) {
    targets[i] = j
    command('part', i, j)
  }
  function cycle(i, direction) {
    if (!last) return
    const n = choices[i].length
    const current = targets[i] !== null && targets[i] >= 0 ? targets[i] : last.parts.active[i]
    choose(i, (current + direction + n) % n)
  }
  function remix() {
    if (!last) return
    close()
    const patches = [
      [2, 0, 0],
      [1, 1, 1],
      [10, 0, 2],
      [5, 1, 4],
      [4, 2, 7],
      [7, 0, 6],
      [9, 4, 5],
      [11, 2, 3],
      [8, 3, 1],
      [0, 2, 4],
      [3, 0, 3],
      [6, 3, 2],
    ]
    const options = patches.filter((p) => p.every((id, i) => id !== last.parts.active[i]))
    const mix = options[Math.floor(Math.random() * options.length)]
    targets.fill(null)
    command('remix', mix)
    if (editor.hidden) fold()
  }
  function recall() {
    if (!last?.previous) return
    targets.fill(null)
    command('recall')
  }
  function setMix(value) {
    close()
    wake()
    body.classList.toggle('quick', value)
    get('done').textContent = value ? '‹ Mix' : 'Done'
    get('mixText').textContent = value ? 'Close' : 'Mix'
    get('mix').setAttribute('aria-expanded', String(value))
    get('mix').setAttribute('aria-label', value ? 'Close mix' : 'Mix sounds')
  }
  function hideMix() {
    if (!body.classList.contains('quick')) return false
    setMix(false)
    return true
  }
  function stage(active) {
    hideMix()
    close()
    wake()
    if (!COMPARE) body.classList.toggle('perform', active)
    if (!active) body.classList.remove('hint')
    if (active) get('stage').focus({ preventScroll: true })
  }
  function fold() {
    if (!COMPARE) {
      if (!body.classList.contains('perform')) return stage(true)
      if (!hideMix()) {
        changeView('A')
        setMix(true)
      }
      return
    }
    close()
    editor.hidden = !editor.hidden
    body.classList.toggle('folded', editor.hidden)
    get('fold').textContent = editor.hidden ? '+' : '−'
    get('fold').setAttribute('aria-expanded', String(!editor.hidden))
    wake()
  }
  function close() {
    const open = focus >= 0
    focus = -1
    bench.hidden = true
    panel.classList.remove('picking')
    if (open && panel.contains(document.activeElement)) get('stage').focus({ preventScroll: true })
    return open
  }
  const tabs = [...parts, 'Steps'].map((part, i) => button(part, part, () => open(i)))
  get('tabs').append(...tabs)
  const steps = stepEditor(get('steps'), button, command)
  const options = choices.map((list, i) =>
    [-1, ...list.keys()].map((j) => {
      const name = j < 0 ? 'Follow' : list[j]
      const el = button(name, j < 0 ? 'Follow the world' : name, () => choose(i, j))
      el.dataset.choice = j
      return el
    }),
  )
  function open(part) {
    if (editor.hidden) fold()
    focus = part
    panel.classList.add('picking')
    bench.hidden = false
    bench.dataset.part = part
    tabs.forEach((t, i) => pressed(t, i === part))
    get('options').hidden = get('levelBar').hidden = part === 3
    get('steps').hidden = part !== 3
    get('options').replaceChildren(...(options[part] || []))
    get('hear').removeAttribute('data-off')

    body.classList.remove('hint')
    if (last) showChoices(last)
    tabs[part].focus({ preventScroll: true })
  }
  function showChoices(f) {
    if (focus === 3) {
      steps(f.pattern)
      return
    }
    const { picked, gain, muted, active } = f.parts
    const index = targets[focus] ?? picked[focus]
    const value = Math.round(gain[focus] * 100)
    for (const [j, node] of options[focus].entries()) {
      pressed(node, index === j - 1)
      node.classList.toggle('playing', j - 1 === active[focus] && index === -1)
    }
    if (document.activeElement !== get('level')) get('level').value = value
    label(get('amount'), value + '%')
    speaker(get('hear'), focus, muted[focus])
  }
  get('hear').onclick = () => command('mute', focus)
  get('level').oninput = (e) => command('level', focus, Number(e.target.value) / 100)
  get('remix').onclick = remix
  get('back').onclick = recall
  get('done').onclick = close
  get('reset').onclick = () => {
    targets.fill(null)
    command('reset')
    announce('Following the world', 1050)
  }
  get('beats').onclick = () => open(3)
  get('pilot').onclick = pilot
  get('fold').onclick = fold
  if (!COMPARE) {
    const done = get('fold')
    done.textContent = 'Stage'
    done.removeAttribute('aria-expanded')
    done.removeAttribute('aria-controls')
    done.title = 'Back to the stage (S)'
    done.setAttribute('aria-label', 'Back to the stage')
    get('mix').onclick = fold
    get('more').onclick = () => stage(false)
    get('auto').onclick = pilot
  }
  get('stage').addEventListener('pointerdown', () => hideMix() || close())
  const tempo = get('setTempo')
  tempo.add(new Option('World tempo', '0'))
  for (const bpm of [96, 108, 116, 120, 128, 132, 136, 140, 146, 152, 158, 168, 176])
    tempo.add(new Option(bpm + ' bpm', String(bpm)))
  tempo.onchange = () => {
    command('tempo', +tempo.value)
    announce(tempo.value === '0' ? 'Following world tempo' : 'Gliding to ' + tempo.value + ' bpm')
    tempo.blur()
  }
  const strips = parts.map((part, i) => {
    const lane = document.createElement('div')
    lane.className = 'strip'
    lane.dataset.part = i
    const mute = button('', 'Mute ' + part.toLowerCase(), () => command('mute', i))
    mute.className = 'speaker'
    const tile = button('', 'Choose ' + part.toLowerCase(), () => open(i))
    tile.className = 'tile'
    tile.innerHTML =
      '<canvas aria-hidden="true"></canvas><span class="over">' +
      part +
      icon('lock') +
      '</span><span class="sound"></span>'
    const paint = strand(tile.querySelector('canvas'), i)
    const name = tile.querySelector('.sound')
    const step = (d) => {
      const b = button('', (d === 1 ? 'Next ' : 'Previous ') + part.toLowerCase(), () => cycle(i, d))
      b.innerHTML = icon(d === 1 ? 'next' : 'prev')
      b.className = d === 1 ? 'forward' : 'backward'
      if (d === 1) b.title += ' (' + trackKeys[i] + ')'
      return b
    }
    let origin = null
    tile.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return
      tile.setPointerCapture(e.pointerId)
      origin = e.clientX
    }
    tile.onpointercancel = () => {
      origin = null
    }
    tile.onpointerup = (e) => {
      if (!e.isPrimary || origin === null) return
      const dx = e.clientX - origin
      origin = null
      if (Math.abs(dx) < 32) return
      const ignore = (event) => event.stopImmediatePropagation()
      tile.addEventListener('click', ignore, { once: true, capture: true })
      setTimeout(() => tile.removeEventListener('click', ignore, true), 80)
      cycle(i, dx < 0 ? 1 : -1)
    }
    lane.append(mute, tile, step(-1), step(1))
    get('mixer').append(lane)
    return (f, still) => {
      const { active, picked, muted } = f.parts
      const value = targets[i] ?? active[i]
      const text = choices[i][value < 0 ? active[i] : value]
      if (name.textContent !== text) {
        name.textContent = text
        tile.setAttribute('aria-label', part + ' · ' + text + ' · Choose ' + part.toLowerCase())
      }
      speaker(mute, i, muted[i])
      lane.classList.toggle('off', muted[i])
      lane.classList.toggle('fixed', (targets[i] ?? picked[i]) >= 0)
      lane.classList.toggle('pending', targets[i] !== null)
      if (!view && (!still || last?.tick !== f.tick)) paint(f, still)
    }
  })
  function reset() {
    stage(true)
    last = null
    targets.fill(null)
    close()
    if (editor.hidden) fold()
  }
  function refresh(f, still) {
    const p = f.parts
    for (let i = 0; i < 3; i++)
      if (p.picked[i] === targets[i] && (targets[i] < 0 || p.active[i] === targets[i])) targets[i] = null
    const text = Math.round(f.bpm) + ' bpm' + (f.tempoOverride ? ' •' : '')
    label(get('tempo'), text)
    pressed(get('pilot'), f.tour)
    pressed(get('tour'), f.tour)
    get('pilot').classList.toggle('underhand', f.tour && !f.steer)
    if (tempo.value !== String(f.tempoOverride) && document.activeElement !== tempo)
      tempo.value = String(f.tempoOverride)
    pressed(get('auto'), f.tour)
    if (!editor.hidden && (!body.classList.contains('perform') || body.classList.contains('quick'))) {
      get('back').disabled = !f.previous
      if (focus >= 0) showChoices(f)
      else {
        for (const strip of strips) strip(f, still)
        if (view === 1) code(f)
      }
    }
    last = f
  }
  function offset() {
    if (
      body.classList.contains('perform') ||
      editor.hidden ||
      body.classList.contains('clean') ||
      innerWidth < 626 ||
      innerWidth < innerHeight * 0.92
    )
      return 0
    return focus >= 0 ? 0.31 : view === 0 ? 0.232 : view === 1 ? 0.347 : 0
  }
  return {
    refresh,
    reset,
    cycle,
    fold,
    hideMix,
    offset,
    close,
    remix,
    recall,
    steps: () => {
      if (body.classList.contains('perform')) stage(false)
      if (focus === 3) close()
      else open(3)
    },
    view: () => {
      if (body.classList.contains('perform')) stage(false)
      move(1)
    },
    orbit: () => view === 2 && !body.classList.contains('perform'),
  }
}
