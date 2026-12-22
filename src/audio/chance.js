// Random access dice. The same keys give the same number, whatever was asked before,
// so an edited row or a replay from another point cannot disturb the rest of the set.
export function dice(seed) {
  return (a, b = 0, c = 0, d = 0) => {
    let h = seed | 0
    for (const key of [a, b, c, d]) {
      h = Math.imul(h ^ (key + 0x7f4a7c15), 0x9e3779b1)
      h ^= h >>> 15
    }
    h = Math.imul(h ^ (h >>> 13), 0x85ebca6b)
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296
  }
}

export const pick = (list, roll) => list[Math.floor(roll * list.length)]

export function weighted(weights, roll) {
  let left = roll * weights.reduce((sum, w) => sum + w, 0)
  const index = weights.findIndex((w) => (left -= w) < 0)
  return index < 0 ? weights.length - 1 : index
}
