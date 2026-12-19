export const tempos = [128, 120, 132, 128, 152, 132, 136, 116]
export const worldBars = 64
const contours = [
  [0.46, 0.57, 0.57, 0.67, 0.42, 0.18, 0.76, 0.72, 0.42],
  [0.33, 0.47, 0.56, 0.63, 0.36, 0.25, 0.68, 0.74, 0.36],
  [0.59, 0.59, 0.72, 0.78, 0.28, 0.41, 0.83, 0.76, 0.39],
  [0.3, 0.49, 0.58, 0.68, 0.34, 0.26, 0.63, 0.59, 0.27],
  [0.55, 0.74, 0.74, 0.85, 0.39, 0.56, 0.88, 0.79, 0.43],
  [0.51, 0.58, 0.62, 0.75, 0.22, 0.33, 0.79, 0.77, 0.39],
  [0.61, 0.65, 0.79, 0.82, 0.39, 0.52, 0.86, 0.81, 0.39],
  [0.31, 0.38, 0.42, 0.31, 0.16, 0.07, 0.39, 0.37, 0.09],
]
export function conductor(seed) {
  let touchedUntil = -1
  function intervene(tick) {
    touchedUntil = tick + 96
  }
  function steer({ tick, bar, n, world, pressed, hold }) {
    if (pressed || hold) intervene(tick)
    if (tick < touchedUntil) return
    const u = n / 48
    const pass = Math.floor(tick / (worldBars * 48))
    const part = bar % worldBars
    const position = (part + u) / 8
    const at = Math.floor(position)
    const v = position - at
    const route = contours[world]
    const y = route[at] + (route[at + 1] - route[at]) * v * v * (3 - 2 * v)
    const soloBar = 20 + 4 * (((seed >>> world) + pass) % 2)
    const rise =
      part === [47, 47, 43, -1, 47, 47, 43, -1][world] && n === [24, 12, 30, 6, 36, 21, 15, 0][world]
    const phase = (tick * Math.PI) / 960 + (seed % 73) * 0.19 + world
    const x =
      [0.437, 0.33, 0.54, 0.38, 0.48, 0.52, 0.47, 0.39][world] +
      0.124 * Math.sin(phase) +
      0.046 * Math.cos(phase * 2.39)
    return {
      x,
      y,
      rise,
      solo: [1, 3, 4, 5].includes(world) && part === soloBar && !n,
      fill: world !== 3 && world !== 7 && part === 31 && n === 36,
    }
  }
  return { intervene, steer }
}
