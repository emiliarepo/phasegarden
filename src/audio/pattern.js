import { dice } from './chance.js'
import { drummer } from './rhythm.js'
import { grooves } from './beats.js'

export const lanes = ['kick', 'rim', 'air', 'bass']

const bridge = [1, 7, 10, 7, 8, 3, 11, 7]
const alternate = [1, 11, 6, 3, 1, 0, 6, 7]

export const opening = [2, 1, 6, 3, 4, 5, 9, 7]
export function arrangement(world, bar, seed, visit = 0) {
  if (bar < 32 || bar >= 40) return opening[world]
  return dice(seed)(world, visit, 5) < 0.5 ? bridge[world] : alternate[world]
}

export function sequencer(seed) {
  const rows = [0, 0, 0, 0],
    pins = [null, null, null, null]
  const lengths = [16, 16, 16, 16],
    cursors = [0, 0, 0, 0]
  const head = [-1, -1, -1, -1],
    shifts = [0, 0, 0, 0],
    reverse = [0, 0, 0, 0],
    gain = [1, 1, 1, 1]
  const player = drummer(seed, grooves)
  const levels = [null, null, null, null]
  let selected = -1,
    active = 0,
    now = null,
    pull = 0,
    step = 0,
    hits = 0
  function reset(row) {
    if (row === undefined) {
      selected = -1
      for (let i = 0; i < 4; i++) reset(i)
      return
    }
    pins[row] = null
    lengths[row] = 16
    reverse[row] = shifts[row] = 0
    gain[row] = 1
  }
  function edit(row, slot) {
    if (slot >= lengths[row]) lengths[row] = 16
    pins[row] = rows[row] ^ (1 << slot)
    rows[row] = pins[row]
  }
  function transform(row, op) {
    const len = lengths[row]
    if (op === 'length') {
      const sizes = [16, 13, 11, 8, 7, 5, 3]
      lengths[row] = sizes[(sizes.indexOf(len) + 1) % sizes.length]
      shifts[row] %= lengths[row]
    }
    if (op === 'rotate') shifts[row] = (shifts[row] + 1) % len
    if (op === 'reverse') reverse[row] = (reverse[row] + 1) % 3
    if (op === 'gain') gain[row] = gain[row] === 1 ? 0.6 : gain[row] === 0.6 ? 0.3 : gain[row] === 0.3 ? 0 : 1
    if (op === 'clear') rows[row] = 0
    pins[row] = rows[row]
  }
  function schedule({ world, bar, slot, x, energy, auto, visit = 0, detail = 1 }) {
    step = slot
    active = selected >= 0 ? selected : auto ? arrangement(world, bar, seed, visit) : opening[world]
    const at = bar + 64 * visit
    now = { at, slot, x, energy, detail }
    for (let i = 0; i < 4; i++) {
      if (pins[i] !== null) {
        rows[i] = pins[i]
        continue
      }
      const drawn = player.bar(active, i, at, energy, x, detail)
      rows[i] = drawn.mask
      levels[i] = drawn.levels
      lengths[i] = drawn.length
      reverse[i] = (active === 10 && i === 1) || (active === 8 && i === 2) ? 2 : 0
    }
    hits = 0
    for (let i = 0; i < 4; i++) {
      const length = lengths[i]
      head[i] = pins[i] === null ? (bar % 8) * 16 + slot : head[i] + 1
      const time = head[i] - shifts[i]
      const pos = (time + length) % length
      const backward = reverse[i] === 1 || (reverse[i] === 2 && Math.floor(time / length) % 4 === 0)
      cursors[i] = backward ? length - 1 - pos : pos
      if (gain[i] && rows[i] & (1 << cursors[i])) hits |= 1 << i
    }
    if (hits & 1) pull = 0
    return hits
  }
  return {
    schedule,
    edit,
    reset,
    transform,
    get active() {
      return active
    },
    select(index) {
      selected = index
    },
    pin(row) {
      if (pins[row] === null) pins[row] = rows[row]
      else reset(row)
    },
    // What the current step asks of a row: its level, its split and how late it falls.
    stroke(row) {
      if (pins[row] !== null || !(hits & (1 << row))) return { level: gain[row], late: 0, split: null }
      const { at, slot, x, energy, detail } = now
      const late = player.lateness(active, row, at, slot, x)
      if (row === 1 && late > 0.3) pull = 0.22
      return {
        level: gain[row] * levels[row][cursors[row]],
        late: row ? Math.max(late, pull) : 0,
        split: player.split(active, row, at, slot, energy, x, detail),
      }
    },
    // Steps until a row plays again.
    gap(row) {
      const length = lengths[row]
      for (let i = 1; i < length; i++) if (rows[row] & (1 << ((cursors[row] + i) % length))) return i
      return length
    },
    litter(tick) {
      return player.litter(active, tick, now.energy, now.x, now.detail)
    },
    get swing() {
      return player.swing(active, now.at)
    },

    get locked() {
      return pins.some((row) => row !== null)
    },
    isPinned(row) {
      return pins[row] !== null
    },
    display(sounded) {
      return {
        rows: rows.slice(),
        shifts: shifts.slice(),
        gain: gain.slice(),
        reverse: reverse.slice(),
        lengths: lengths.slice(),
        cursors: cursors.slice(),
        pins: pins.map((n) => n !== null),
        selected,
        active,
        step,
        hits: sounded,
      }
    },
  }
}
