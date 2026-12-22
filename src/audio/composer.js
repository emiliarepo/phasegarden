import { dice, pick, weighted } from './chance.js'
import { chords, changes, notes } from './harmony.js'
import { hooks } from './hooks.js'
import { interval, lines } from './lines.js'

// One thing leads at a time. Weights are for melody, beat and space in each world.
// A plan covers eight bars in pairs: a states the hook, b closes it, a dash leaves room.
const stances = [
  { lead: 1, detail: 0.3, colours: 0, plans: ['aaab', 'a-ab', 'abab'] },
  { lead: 0.8, detail: 1, colours: 0, plans: ['a---', 'a-b-'] },
  { lead: 0.9, detail: 0.1, colours: 1, plans: ['a-a-', 'a-b-'] },
]
const leanings = [
  [4, 1, 2],
  [3, 2, 2],
  [2, 4, 1],
  [3, 1, 3],
  [2, 4, 1],
  [4, 2, 1],
  [2, 4, 1],
  [2, 0, 4],
]
// A steady figure over the upper notes of the chord. A dot is a rest.
const weaves = [
  '0.2.1.3.0.2.1.3.',
  '3.2.1.0.3.2.1.0.',
  '0..1..2..3..2.1.',
  '2..0..3..1..2.3.',
  '0.1.2.3.4.3.2.1.',
  '1.3.2...1.3.0...',
]
const soft = [1, 3, 7]
const surfaces = [
  'orchid',
  'undertow',
  'helios',
  'murmuration',
  'slipstream',
  'circuit',
  'switchyard',
  'whiteout',
]

// How hard the hook's held notes rub against the loop. Used to match one to the other.
export function friction(hook, loop) {
  let sum = 0
  loop.forEach((id, i) => {
    const [root, ...tones] = chords[id].map((n) => n % 12)
    for (const { m, long } of i === 3 ? hook.b : hook.a) {
      if (m % 12 === root || tones.includes(m % 12)) continue
      const harsh = tones.some((n) => [1, 11].includes((m - n + 24) % 12)) || (m - root) % 12 === 1
      if (harsh) sum += long ? 1 : 0.3
    }
  })
  return sum
}

// How much of one tune's rhythm the other shares.
function likeness(one, other) {
  const steps = new Set(one.a.map(({ s }) => s))
  return other.a.filter(({ s }) => steps.has(s)).length / Math.max(one.a.length, other.a.length)
}

export function composer(seed) {
  let world = 0,
    song = 0,
    roll,
    parts = [],
    kit,
    tone,
    learnt = null,
    until = 0
  const line = {
    lead: 0,
    long: false,
    weak: false,
    level: 1,
    reply: 0,
    tone: 61,
    bed: 0,
    colour: 0,
    span: 0,
    high: false,
    weave: 0,
  }

  function begin(next, visit) {
    world = next
    roll = dice(seed + Math.imul(visit + 1, 7919) + world * 104729)
    learnt = null
    until = 0
    // Slow, washy surfaces only suit the slow worlds.
    const materials = surfaces.filter((_, i) => soft.includes(world) || !soft.includes(i))
    kit = {
      hat: pick(materials, roll(91)),
      wires: pick(materials, roll(92)),
      head: 0.86 + 0.34 * roll(93),
      wire: 0.82 + 0.4 * roll(94),
      air: 0.8 + 0.42 * roll(95),
      tail: 0.5 + 0.6 * roll(96),
      thump: 0.92 + 0.18 * roll(97),
      weight: 0.8 + 0.5 * roll(98),
      click: roll(99),
    }
    tone = {
      edge: 0.6 + 1.2 * roll(101),
      colour: roll(102),
      ratio: pick([1, 2, 3], roll(103)),
      snap: 0.5 + 1.2 * roll(104),
      length: 0.9 + 0.5 * roll(105),
      grit: roll(106),
    }
    choose()
  }
  // Two tunes, each with its own chords. The second fills the middle of the form,
  // so the first has something to come back from.
  function choose() {
    tunes()
    const [main, middle] = parts
    main.loop = suited(main.hook, changes[world], roll(12))
    // The middle starts from a different bass note where it can, so the change is felt.
    const root = (loop) => chords[loop[0]][0]
    const others = changes[world].filter((loop) => loop !== main.loop)
    const fresh = others.filter((loop) => root(loop) !== root(main.loop))
    middle.loop = suited(middle.hook, fresh.length ? fresh : others, roll(13))
  }
  // Any loop that sits well under a hook, or the best there is.
  function suited(hook, loops, chance) {
    const rubs = loops.map((loop) => friction(hook, loop))
    const limit = Math.max(1.3, Math.min(...rubs) + 0.7)
    return pick(
      loops.filter((_, i) => rubs[i] <= limit),
      chance,
    )
  }
  function tunes() {
    const first = pick(hooks[song], roll(song, 11))
    // The second tune comes from the half that moves least like the first.
    const others = hooks[song]
      .filter((hook) => hook !== first)
      .sort((a, b) => likeness(first, a) - likeness(first, b))
    const second = pick(others.slice(0, Math.ceil(others.length / 2)), roll(song, 15))
    parts = [first, second].map((hook, i) => ({ hook, loop: parts[i]?.loop }))
  }
  const part = (bar) => parts[Number(bar % 64 >= 32 && bar % 64 < 48)]

  // The performer's last phrase stands in for the hook for sixteen bars, set to eighths.
  function adopt(phrase, bar = 0) {
    until = bar + 16
    const played = new Map(phrase.map(({ s, index }) => [2 * Math.round(s / 2), notes[index]]))
    const line = [...played].filter(([s]) => s < 32)
    const a = line.map(([s, m], i) => {
      const gap = (line[i + 1]?.[0] ?? 32) - s
      return { s, m, gap, long: gap > 3 }
    })
    learnt = { a, b: a }
  }

  // The performer can always bring the beat forward by dragging right.
  function focus(bar, x, scene) {
    const block = bar >> 3
    if (x > 0.7 || scene?.beatLed) return stances[1]
    if (scene?.songLed) return stances[0]
    if (!block) return stances[0]
    const odds = leanings[world].slice()
    if (x < 0.25) odds[1] = 0
    return stances[weighted(odds, roll(block, 81))]
  }

  // The figure plays in the fuller sections, unless the hook already runs in steady notes.
  const weaving = (scene) => scene.weave && song !== 1 && song !== 5

  const chord = (bar) => chords[part(bar).loop[(bar >> 1) % 4]]

  function sing(bar, step, energy, { plans, lead }, scene) {
    const block = bar >> 3
    const phrase = pick(block ? plans : [plans[0]], roll(block, 21))[(bar % 8) >> 1]
    const at = (bar % 2) * 16 + step
    const source = (bar < until && learnt) || part(bar).hook
    if (phrase === '-') {
      // The opening of the hook comes back from further away.
      const echo = source.a.slice(0, 3).find((n) => n.s === at)
      if (echo && energy > 0.3 && plans !== stances[1].plans && !weaving(scene)) line.reply = echo.m
      return
    }
    const note = source[phrase].find((n) => n.s === at)
    if (!note || energy < 0.1) return
    line.lead = note.m
    line.long = note.long
    line.span = note.gap / 4
    // The octave joins at the top of the form, so the hook grows as it returns.
    line.high = !!scene.high
    line.weak = !note.long && at % 2 === 1
    line.level = lead * (at % 16 === 0 ? 1.06 : note.long ? 1 : 0.86)
  }

  // What the lead programs read on each tick.
  function listen(name, bar, tick, energy, stance = stances[0], scene = {}) {
    if (name !== song) {
      song = name
      tunes()
    }
    line.lead = line.reply = line.bed = line.colour = line.weave = line.span = 0
    line.high = false
    line.long = line.weak = false
    line.level = 1
    if (tick % 3 === 0) sing(bar, tick / 3, energy, stance, scene)
    if (weaving(scene) && tick % 3 === 0 && energy > 0.32 && stance !== stances[1]) {
      const place = pick(weaves, roll(song, 45))[tick / 3]
      const note = chord(bar)[1 + Number(place)]
      if (place !== '.') line.weave = note < 57 ? note + 12 : note
    }
    const top = chord(bar)[5]
    line.tone = top > 66 ? top - 12 : top
    if (!tick && bar % 2 === 0) line.bed = 8
    // A colour keeps its place for sixteen bars, clear of the first beat.
    for (let c = 0; c < stance.colours; c++) {
      const era = bar >> 4
      if ((bar % 4) * 48 + tick !== 48 * (c * 2 + 1) + 12 * (1 + Math.floor(3 * roll(era, c, 41)))) continue
      if (energy > 0.2) line.colour = 1 + ((Math.floor(6 * roll(era, 43)) + c) % 6)
    }
    return line
  }

  // The bass note for a step, in semitones above the chord's root.
  function bass(kind, bar, step, alone) {
    const set = lines[kind][alone ? 'alone' : 'under']
    const middle = part(bar) === parts[1]
    const first = Math.floor(set.length * roll(kind, 51))
    const written =
      set[(first + (middle ? 1 + Math.floor((set.length - 1) * roll(kind, 52)) : 0)) % set.length]
    return interval(written[bar % 2][step], chord(bar), chord(bar + 2)[0])
  }

  return {
    begin,
    adopt,
    chord,
    listen,
    focus,
    bass,
    get kit() {
      return kit
    },
    // How this visit's bass is built.
    get tone() {
      return tone
    },
    get key() {
      return Math.floor(roll(71) * 5) - 2
    },
    tempo(base) {
      return base + Math.floor(roll(72) * 7) - 3
    },
    // The first bar of the hook, for the solo after a build. `index` is the nearest playable note.
    get theme() {
      const nearest = (m) =>
        notes.reduce((best, n, i) => (Math.abs(n - m) < Math.abs(notes[best] - m) ? i : best), 0)
      return (learnt || parts[0].hook).a
        .filter(({ s }) => s < 14)
        .slice(0, 6)
        .map(({ s, m }) => ({ s, m, index: Math.min(19, Math.max(8, nearest(m))) }))
    },
  }
}
