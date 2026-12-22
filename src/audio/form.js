import { dice, pick } from './chance.js'

// Lanes a scene lets through. Bits match the drum lanes, with 16 for the lead and 32 for a rest.
const all = 31
const rest = 32
// One letter is four bars. beat and tune are levels, veil muffles the drums, glow opens the instruments.
const scenes = {
  open: { lanes: 20, beat: 0.8, tune: 1.08, veil: 0, glow: 0.2 },
  groove: { lanes: all, beat: 0.9, tune: 0.94, veil: 0, glow: 0.3 },
  full: { lanes: all, beat: 1, tune: 1, veil: 0, glow: 0.6, weave: true },
  bare: { lanes: 15, beat: 1, tune: 0.9, veil: 0, glow: 0.4, beatLed: true },
  hang: { lanes: 30, beat: 0.82, tune: 1, veil: 0, glow: 0.4, weave: true },
  sink: { lanes: 16, beat: 0.6, tune: 0.92, veil: 1, glow: 0.05, weave: true, songLed: true },
  rise: { lanes: 23, beat: 0.72, tune: 0.95, veil: 1, glow: 0.5, weave: true, songLed: true, lifts: true },
  peak: { lanes: all, beat: 1.08, tune: 1.12, veil: 0, glow: 1, weave: true, high: true, songLed: true },
}
const letters = {
  o: scenes.open,
  g: scenes.groove,
  f: scenes.full,
  b: scenes.bare,
  h: scenes.hang,
  s: scenes.sink,
  r: scenes.rise,
  p: scenes.peak,
}
const read = (text) => text.replaceAll(' ', '').split('')
// Sixty-four bars. The performer's forms breathe sooner. The tour's leave bar 48 for its big return.
const led = [
  'oggf bfsr pfhg fbsr',
  'ogfh gfsr pbgf hgsr',
  'oggs rpfb gfhf gfsr',
  'ogbf hfgs rpgf bgsr',
  'oghf srpf bgfh fgsr',
].map(read)
const toured = ['oggf fbgf bhsr pffo', 'ohgf gfbf ghsr pfbo', 'oggb gfhf bgsr pgfo'].map(read)
// These two worlds drop straight out of the breakdown at bar 44.
const early = [2, 6]
// Who comes in first: the tune, the tune over hats, or the beat.
const entrances = [
  [20, 29],
  [16, 28],
  [7, 15],
  [20, 30],
]

export function form(seed) {
  let world = 0,
    roll,
    tour = false
  function begin(next, visit) {
    world = next
    roll = dice((seed ^ 0x3f0a) + Math.imul(visit + 1, 6353) + world * 15731)
  }
  function letter(bar) {
    const unit = (bar % 64) >> 2
    if (tour && unit === 11 && early.includes(world)) return 'p'
    const drawn = pick(tour ? toured : led, roll(1))[unit]
    // Later passes follow a rise, so they start at the top.
    return !unit && bar >= 64 ? 'p' : drawn
  }

  // The scene for a bar. Dragging far up or right skips the thin ones.
  function scene(bar, onTour, energy, x) {
    tour = onTour
    const name = letter(bar)
    if (!tour && (energy > 0.8 || x > 0.7) && 'ohsr'.includes(name)) return scenes.full
    return letters[name]
  }

  function lanes(now, bar, tick) {
    const next = letter(bar + 1)
    // A breath before the band returns.
    if (now.lifts && bar % 4 === 3 && tick >= 48 - pick([6, 12, 18], roll(bar, 62))) return rest
    if (now === scenes.open && bar < 4) return pick(entrances, roll(2))[bar >> 1]
    if (
      bar % 8 === 7 &&
      next !== 's' &&
      roll(bar, 61) < 0.35 &&
      tick >= 48 - pick([6, 12, 12], roll(bar, 62))
    )
      return pick([rest, 16, 2], roll(bar, 63))
    return now.lanes
  }

  // How muffled the drums are. A rise opens them over its four bars.
  const veil = (now, bar, tick) => (now.lifts ? 1 - ((bar % 4) * 48 + tick) / 192 : now.veil)

  // True on the bar where everything comes back.
  const returns = (now, before) => !!before && before.veil === 1 && now.veil === 0

  // The last backbeat before a breakdown rings on. Some other sections end the same way.
  const throws = (bar, slot) =>
    bar % 4 === 3 && slot > 9 && (letter(bar + 1) === 's' || (bar % 8 === 7 && roll(bar, 64) < 0.4))

  return { begin, scene, lanes, veil, returns, throws }
}
