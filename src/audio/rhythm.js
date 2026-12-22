import { dice, pick } from './chance.js'

// How each style is played. rolls: how often hits split. cycles: lengths of the hat and bass rows.
// drag: how late the snare falls.
const straight = { rolls: 0.3, cycles: [16], drag: 0.03 }
const broken = { rolls: 0.7, cycles: [16, 16, 16, 12], drag: 0.08 }
const abstract = { rolls: 1, cycles: [13, 11, 14, 10], drag: 0.14 }
const manners = {
  '2-Step': broken,
  'Half-time': { ...broken, drag: 0.16 },
  Pulse: straight,
  Swing: { ...straight, rolls: 0.5 },
  Jungle: { ...broken, rolls: 1 },
  Shuffle: { ...straight, rolls: 0.5 },
  Electro: broken,
  Minimal: { ...straight, rolls: 0.45 },
  Triplets: straight,
  Funk: broken,
  Alloy: abstract,
  Melt: abstract,
}
// Eight bars, in pairs. A comes back often enough to be learnt.
const forms = ['AAAB', 'AAAB', 'ABAB']
const floors = [0.12, 0.22, 0.28, 0.09]
const metallic = (style) => style >= 10

const bits = (mask) => {
  let n = 0
  for (; mask; mask &= mask - 1) n++
  return n
}

// Plays one bar of drums and bass at a time from the written grooves.
export function drummer(seed, grooves) {
  const roll = dice(seed ^ 0x51ed27)
  const habits = grooves.map(({ name }) => manners[name])

  // The beat for a visit. The middle section moves to another one, then the first returns.
  function written(style, at) {
    const { beats } = grooves[style]
    const visit = at >> 6
    const main = Math.floor(beats.length * roll(style, visit, 13))
    const middle = at % 64 >= 32 && at % 64 < 48
    if (!middle) return main
    return (main + 1 + Math.floor((beats.length - 1) * roll(style, visit, 17))) % beats.length
  }
  const swing = (style, at) => grooves[style].beats[written(style, at)].swing

  function cycle(style, lane, section) {
    if (!lane || (lane === 1 && !metallic(style))) return 16
    return pick(habits[style].cycles, roll(style, lane, section >> 1, 901))
  }

  // Steps sorted by importance. Energy decides how far down the list the bar plays.
  function rank(style, lane, bar) {
    const pair = (bar % 8) >> 1
    const closing = pick(forms, roll(style, bar >> 5, 7)).charCodeAt(pair) > 65
    const length = cycle(style, lane, bar >> 4)
    const half = length < 16 ? 0 : bar % 2
    // Kick and snare were written together and stay together. Hats and bass may come from a sibling.
    const { beats } = grooves[style]
    const main = written(style, bar)
    const borrowed = roll(style, lane, bar >> 6, 19) < 0.35
    const from = lane > 1 && borrowed ? Math.floor(beats.length * roll(style, lane, bar >> 6, 23)) : main
    const own = beats[from].parts[lane][closing && half ? 2 : half]
    const scores = []
    for (let s = 0; s < length; s++) {
      const bit = 1 << s
      if (!(own.all & bit)) continue
      const strong = !!(own.strong & bit)
      const anchor = strong && (lane === 1 || (!lane && (!s || style === 2))) && !metallic(style)
      const score = (anchor ? 3 : strong ? 1 : 0) + 0.8 * roll(style, lane, s, 11)
      scores.push({ s, score, anchor, strong })
    }
    scores.sort((a, b) => b.score - a.score || a.s - b.s)
    return { scores, length, own }
  }

  function bar(style, lane, at, energy, x, detail) {
    const { scores, length, own } = rank(style, lane, at)
    const levels = new Float32Array(16)
    const chaos = detail * Math.max(0, x * 1.25 - 0.35)
    const place4 = (at >> 3) * 4 + (at % 4)
    let mask = 0
    if (energy >= floors[lane]) {
      const written = (bits(own.all) * length) / 16
      const amount = Math.min(0.72 + 0.4 * detail, 0.36 + energy * 0.8)
      const least = scores.filter((step) => step.anchor && step.s < length).length
      let count = Math.max(1, least, Math.round(written * amount))
      if (energy < 0.29) count = 1
      for (let i = 0; i < Math.min(count, scores.length); i++) {
        const { s, anchor, strong } = scores[i]
        const wander = !anchor && roll(place4, lane, s, 23) < chaos * 0.42
        const to = wander ? s + (roll(place4, lane, s, 29) < 0.5 ? -1 : 1) : s
        const place = to < 0 || to >= length || mask & (1 << to) ? s : to
        if (mask & (1 << place)) continue
        mask |= 1 << place
        levels[place] =
          (anchor ? 1 : strong ? 0.92 : lane === 1 ? 0.36 : 0.52) -
          (anchor ? 0 : 0.14 * roll(style, lane, s, 31))
      }
    }
    return { mask, levels, length }
  }

  // Splits a hit. A split belongs to one place in a four-bar phrase and comes back there,
  // so it is heard as part of the beat. Only the last bar of eight gets the long bounce.
  function split(style, lane, at, slot, energy, x, detail) {
    if (lane === 0 || lane === 3 || energy < 0.4) return null
    const place = (at >> 3) * 4 + (at % 4)
    const closing = at % 8 === 7 && slot > 9
    if (at % 4 !== 3 && detail < 0.5) return null
    const odds = habits[style].rolls * (0.05 + 0.3 * x * x) * (closing ? 2.4 : 1) * (0.4 + 0.8 * detail)
    if (roll(place, lane, slot, 41) > odds) return null
    const shape = roll(place, lane, slot, 43)
    const fade = roll(place, lane, slot, 53) < 0.5 ? [0.3, 0.9] : [0.8, 0.2]
    if (closing && x > 0.45 && shape < 0.5)
      return { count: 6 + Math.floor(5 * x), span: 4, bend: 0.55, pitch: [1, 1], fade: [0.9, 0.2] }
    if (x > 0.7 && shape > 0.8) return { count: 12, span: 2, bend: 1, pitch: [1, 1.5], fade }
    return shape < 0.5
      ? { count: 2, span: 1, bend: 1, pitch: [1, 1], fade }
      : { count: 3 + (shape > 0.75), span: 2, bend: 1, pitch: [1, 1], fade }
  }

  // In sixteenths. A dragged snare pulls the bass and hats back with it until the next kick.
  function lateness(style, lane, at, slot, x) {
    if (!lane) return 0
    const { drag } = habits[style]
    const habit = roll(style, lane, 67) * drag + 0.03 * roll(style, lane, slot, 71)
    if (lane !== 1) return habit * 0.7
    return roll((at >> 3) * 4 + (at % 4), slot, 73) < drag * 1.6 * x * x ? 0.3 : habit
  }

  // Quiet strokes between the hits, on the same instruments, two or three to a cycle.
  function litter(style, tick, energy, x, detail) {
    const length = 3 * pick([12, 14, 16, 20], roll(style, 79))
    const at = tick % length
    if (detail < 0.5 || energy < 0.45) return null
    for (let i = 0; i < 2 + (x > 0.6); i++)
      if (at === Math.floor(length * roll(style, i, 83)))
        return {
          sound: roll(style, i, 89),
          level: 0.6 + 0.4 * roll(style, i, 97),
          pan: 0.8 * roll(style, i, 101) - 0.4,
        }
    return null
  }

  return { bar, split, lateness, litter, swing, written }
}
