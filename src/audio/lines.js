// Bass lines, written by hand. Each follows one chord for two bars, step by step.
// The beat decides which steps sound, so marks run long enough to catch a hit.
// . root   3 third   5 fifth   7 seventh   8 octave   b step below   > leads into the next chord
const read = (rows) =>
  rows.map((row) => {
    if (!/^[.3578b>]{16} [.3578b>]{16}$/.test(row)) throw Error('Expected two bars in ' + row)
    return row.split(' ')
  })

// For each bass voice: lines that sit under a tune, and lines that carry a section alone.
export const lines = [
  // Sub
  {
    under: read([
      '................ ............>>>>',
      '............5555 ........5555>>>>',
      '................ ......88....5555',
      '........5555.... ........bbbb>>>>',
      '......33....5555 ..........55>>>>',
      '............bbbb ........3333>>>>',
    ]),
    alone: read([
      '......888.55.... ......888.55>>>>',
      '....55..88..55.. ....55..33..>>>>',
      '..88....55..88.. ..88....55..>>>>',
    ]),
  },
  // Glide
  {
    under: read([
      '............8888 ..........88>>>>',
      '......55........ ......55....>>>>',
      '..........8888.. ........5555>>>>',
      '......bb....55.. ......bb....>>>>',
      '........3333.... ........3333>>>>',
      '......8888...... ..........55bbbb',
    ]),
    alone: read([
      '......88..55..88 ......88..55>>>>',
      '...888....555... ...888....33>>>>',
      '......55..88..55 ......33..55..88',
    ]),
  },
  // Reese
  {
    under: read([
      '................ ........5555>>>>',
      '..........bbbb.. ..........55>>>>',
      '........5555.... ........5555bbbb',
      '......55....bb.. ......55....>>>>',
      '............3333 ........55..>>>>',
      '......33......55 ......33....>>>>',
    ]),
    alone: read([
      '......88...55... ......33...5>>>>',
      '...55...88...55. ...55...33..>>>>',
      '......55..bb.... ......88..55>>>>',
    ]),
  },
  // Rubber
  {
    under: read([
      '......88......88 ......88....>>>>',
      '..........88.... ..........88..55',
      '...888....555... ...888....55>>>>',
      '......55..88.... ......55..88>>>>',
      '..88......88..55 ..88......88>>>>',
      '......33....88.. ......33....>>>>',
    ]),
    alone: read([
      '..88..55..88..55 ..88..33..55>>>>',
      '...88.55...88.55 ...88.55...8>>>>',
      '......88..77..55 ......88..55>>>>',
    ]),
  },
  // Acid
  {
    under: read([
      '......88..33.... ......88..55>>>>',
      '..88......77..55 ..88......55..33',
      '...88...33....88 ...88...55..>>>>',
      '......33..55.... ......33..77..88',
      '..33....88....bb ..33....88..>>>>',
      '......bb..33..55 ......bb..88>>>>',
    ]),
    alone: read([
      '..88..77..55..33 ..88..55..33>>>>',
      '...33.88...55.77 ...33.88...5>>>>',
      '.8..3..8..5..8.. .8..3..8..7.>>>>',
    ]),
  },
]

const scale = [1, 2, 4, 6, 8, 9, 11]
const inKey = (m) => scale.includes(((m % 12) + 12) % 12)

// Semitones above the root for one mark. A note that would rub against the chord gives way to the octave.
export function interval(mark, [root, ...upper], next) {
  const tones = upper.map((m) => m % 12)
  const has = (n) => tones.includes((root + n) % 12)
  const rubs = (n) => !has(n) && (has(n + 1) || has(n + 11))
  if (mark === '3') return [3, 4].find(has) ?? interval('5', [root, ...upper], next)
  if (mark === '5') return (inKey(root + 7) || has(7)) && !rubs(7) ? 7 : 12
  if (mark === '7') return [10, 11].find(has) ?? 12
  if (mark === '8') return 12
  const below = inKey(root - 1) ? -1 : -2
  if (mark === 'b') return rubs(below + 12) ? 0 : below
  if (mark !== '>') return 0
  if (next === root) return interval('5', [root, ...upper], next)
  // One step of the key short of the next root, from the side the line is on.
  const side = next > root ? -1 : 1
  return next - root + side * (inKey(next + side) ? 1 : 2)
}
