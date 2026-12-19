export const lanes = ['kick', 'rim', 'air', 'bass']

// Read each string left to right. Lowercase hits fall away as the energy drops.
function groove(name, swing, rows) {
  return {
    name,
    swing,
    parts: rows.map((row) =>
      row.split(' ').map((part) => {
        if (!/^[xX.]{16}$/.test(part)) throw Error('Expected sixteen steps in ' + name + ' / ' + part)
        let strong = 0,
          all = 0
        for (let i = 0; i < 16; i++) {
          if (part[i] === 'X') strong |= 1 << i
          if (part[i] !== '.') all |= 1 << i
        }
        return { strong, all }
      }),
    ),
  }
}

export const grooves = [
  groove('2-Step', 0.14, [
    'X.....x...X..x.. X.....x.X..x.... X..x......X...x.',
    '....X.......X... ....X......xX... ....X....x..X...',
    '..X..xX..xX...X. ..X...X.x.X..xX. .xX....x..X..X..',
    '..X....xX...x... ..X...x...X...x. ..X..x..X..x....',
  ]),
  groove('Half-time', 0.06, [
    'X.........X..x.. X....x.....X.... X......x..X..X..',
    '........X....... ......x.X....... ........X.....x.',
    '..X..xX...X..xX. ..X...X..xX..X.. ...X..X...X....x',
    '.X....x...X..... .X.....X.....x.. ..X......X..x...',
  ]),
  groove('Pulse', 0.16, [
    'X...X...X...X... X...X...X...X..x X...X.....X.....',
    '....X.......X... ....X..x....X... ....X......xX..x',
    '..X..xX..xX..xX. ..X...X.x.X..xX. .xX...X..xX...X.',
    '..X....X..X...x. ..X...x...X..X.. ..X...X....X..x.',
  ]),
  groove('Swing', 0.1, [
    'X......X..x..... X.....x..X....x. X..x...X..X..x..',
    '....X.......X... ....X......X.... ....X.......X..x',
    '.x.X..X..x...X.. ..X..x..X..x..X. .X..x...X..X..x.',
    '..X...x..X....x. ..X...x....X.... ..X..x....X..x..',
  ]),
  groove('Jungle', 0.04, [
    'X.x.......X....x X......x..X..x.. X..x..X....X..x.',
    '....X..x.x..X... ....X..x....X.x. ....X...x..X..x.',
    '..X..x..X..x..X. .xX...X.x..X...x ..X..x.X..x.X..x',
    '.X....x..X...x.. ..X..x.....X.... .X..x..X....x...',
  ]),
  groove('Shuffle', 0.27, [
    'X.....x...X..... X..x.....X....x. X.....X....x..X.',
    '....X.......X... ....X......xX... ....X.......X.x.',
    '..X..xX...X....x ...X..X..xX...X. ..X....x.X....X.',
    '..X...x.X....x.. .X....X...x...X. ..X..x..X..x....',
  ]),
  groove('Electro', 0.07, [
    'X..x..X.X..x.... X....x..X....X.. X..x..X...X..x..',
    '....X.......X... ....X....x..X... ....X......X..x.',
    '.xX...X..xX...X. ..X..x.X..X....x ..X...x..X..x..X',
    '.X..x.X..X...x.. ..X..X..x.X...x. ..X..x.X...X..x.',
  ]),
  groove('Minimal', 0.02, [
    'X............... X............x.. X......x........',
    '........X....... ........X....... ........X..x....',
    '......X.......X. ..x...X....X.... ..X.......X.....',
    '.X........X..... ..X.......X..... .X...........x..',
  ]),
  groove('Triplets', 0.31, [
    'X....X....X..x.. X....X....X....x X....x..X....X..',
    '...X....X....x.. ...X....X....x.. ...X....x...X...',
    '.x....X....X..x. .x....X....X..x. ..X...x..X.....x',
    '..X....X....X... ..X....X...x..X. .X....X....X....',
  ]),
  groove('Funk', 0.03, [
    'X..x..X...X..... X..x..X....X.... X.....X..x...X..',
    '....X..x....X... ....X..x....X... ....X......X...x',
    '.X..x..X..x..X.. ..X..x...X..x.X. .X..x..X..x..X..',
    '..X..x..X.....x. .X.....x.X...x.. ..X..x..X..x....',
  ]),
  groove('Alloy', 0.01, [
    'X....x.....X.... X.....X......x.. X.......X....x..',
    '....X......x.... .x..X...x....... ...X....x.......',
    '.X...X..x....X.. ..x..X...X..x... .X..x..X..X.....',
    '..X....x.X...... ...X....X..x.... ..X...X....x....',
  ]),
  groove('Melt', 0.19, [
    'X............... .....X.......... X.......x.......',
    '.....X.......... ...x............ ....X...........',
    '..X....x........ .X...x.......... ...X.....x......',
    '...X.....x...... ..X.....X....... ......X......x..',
  ]),
]

const turn = [0, 0, 0, 1, 0, 0, 0, 2]
const bridge = [1, 7, 10, 7, 8, 3, 11, 7]
const alternate = [1, 11, 6, 3, 1, 0, 6, 7]
const rotate = (mask, n) => ((mask << n) | (mask >>> (16 - n))) & 65535

export const opening = [2, 1, 6, 3, 4, 5, 9, 7]
export function arrangement(world, bar, seed, visit = 0) {
  if (bar < 32 || bar >= 40) return opening[world]
  return ((seed >>> world) + Math.floor(visit / 8)) % 2 ? bridge[world] : alternate[world]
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
  let selected = -1,
    active = 0,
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
  function schedule({ world, bar, slot, x, energy, auto, visit }) {
    step = slot
    active = selected >= 0 ? selected : auto ? arrangement(world, bar, seed, visit) : opening[world]
    const style = grooves[active]
    const bend = x > 0.76 ? 2 : x > 0.48 ? 1 : 0
    const phrase = Math.floor(bar / 4)
    for (let i = 0; i < 4; i++) {
      if (pins[i] !== null) {
        rows[i] = pins[i]
        continue
      }
      lengths[i] =
        active === 10
          ? [16, 11, 13, 16][i]
          : active === 11
            ? [16, 7, 11, 16][i]
            : active === 8 && i === 2
              ? 13
              : 16
      reverse[i] =
        (active === 10 && i === 1) ||
        (active === 8 && i === 2) ||
        (active !== 2 && auto && i === 2 && bar % 16 === 15)
          ? 2
          : 0
      const index = (turn[bar % 8] + (i === 0 ? 0 : Math.floor(phrase / 4) + bend)) % 3
      const part = style.parts[i][index]
      let mask =
        energy < [0.12, 0.22, 0.28, 0.09][i]
          ? 0
          : energy < [0.49, 0.72, 0.61, 0.52][i]
            ? part.strong
            : part.all
      if (i === 2 && energy < 0.54 && active !== 4 && active !== 7) mask &= 0xcccc
      if (energy < 0.29 && i === 0) mask &= 1
      if (energy < 0.24 && i === 3) mask &= -mask
      if (i === 2 && active !== 2 && bend === 2) mask = rotate(mask, ((phrase % 5) + bend) % 5)
      if (i === 0 && bend === 2 && active !== 2 && mask & 0xff00) {
        const last = 1 << (31 - Math.clz32(mask))
        mask = (mask ^ last) | (last >> 1)
      }
      if (active === 2 && bar % 16 === 15) mask &= i === 3 ? 0xfff : 0x7f
      if (active === 2 && bar % 8 === 4 && i === 1) mask = 0
      rows[i] = mask
    }
    hits = 0
    for (let i = 0; i < 4; i++) {
      const length = lengths[i]
      head[i] = pins[i] === null ? bar * 16 + slot : head[i] + 1
      const time = head[i] - shifts[i]
      const pos = (time + length) % length
      const backward = reverse[i] === 1 || (reverse[i] === 2 && Math.floor(time / length) % 4 === 0)
      cursors[i] = backward ? length - 1 - pos : pos
      if (gain[i] && rows[i] & (1 << cursors[i])) hits |= 1 << i
    }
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
    gain(row) {
      return gain[row]
    },
    get style() {
      return grooves[active]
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
