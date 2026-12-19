import { grooves } from './pattern.js'
import { silk, ripple, rust, choir, cutup, coil, haze, ghost } from './programs.js'

export const melodies = [
  { name: 'Silk', play: silk, key: 'tine', level: 0.236 },
  { name: 'Ripple', play: ripple, key: 'pool', level: 0.258 },
  { name: 'Rust', play: rust, key: 'alloyBell', level: 0.242 },
  { name: 'Choir', play: choir, key: 'reedChoir', level: 0.282 },
  { name: 'Cut-up', play: cutup, key: 'talk', level: 0.177 },
  { name: 'Coil', play: coil, key: 'relay', level: 0.211 },
  { name: 'Haze', play: haze, key: 'rime', level: 0.253 },
  { name: 'Ghost', play: ghost, key: 'kite', level: 0.211 },
]
export const hooks = melodies.map((m) => m.play)
export const choices = [
  grooves.map((g) => g.name),
  ['Sub', 'Glide', 'Reese', 'Rubber', 'Acid'],
  melodies.map((m) => m.name),
]
const low = [0, 1, 3, 0, 2, 1, 4, 2]
const lead = [0, 1, 2, 3, 7, 4, 5, 6]

export function parts() {
  const muted = [false, false, false]
  const gain = [1, 1, 1]
  const picked = [-1, -1, -1]
  const active = [0, 0, 0]
  const levels = [1, 1, 1]
  let audition = 0
  function select(index, value) {
    picked[index] = value
    if (value >= 0) {
      muted[index] = false
      audition |= 1 << index
    } else audition &= ~(1 << index)
  }
  function reset() {
    picked.fill(-1)
    muted.fill(false)
    gain.fill(1)
    audition = 0
  }
  function advance(world, groove) {
    active[0] = groove
    active[1] = picked[1] < 0 ? low[world] : picked[1]
    active[2] = picked[2] < 0 ? lead[world] : picked[2]
    const preview = audition
    audition = 0
    return preview
  }
  function smooth(speed) {
    for (let i = 0; i < 3; i++) levels[i] += ((muted[i] ? 0 : gain[i]) - levels[i]) * speed
  }
  function display() {
    return { picked: picked.slice(), muted: muted.slice(), active: active.slice(), gain: gain.slice() }
  }
  return { active, picked, select, reset, muted, gain, levels, advance, smooth, display }
}
