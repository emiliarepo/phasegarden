import { grooves } from './beats.js'
import { silk, ripple, rust, choir, cutup, coil, haze, ghost } from './programs.js'

export const melodies = [
  { name: 'Silk', play: silk, role: 'struck' },
  { name: 'Ripple', play: ripple, role: 'struck' },
  { name: 'Rust', play: rust, role: 'struck' },
  { name: 'Choir', play: choir, role: 'sustained' },
  { name: 'Cut-up', play: cutup, role: 'struck' },
  { name: 'Coil', play: coil, role: 'struck' },
  { name: 'Haze', play: haze, role: 'sustained' },
  { name: 'Ghost', play: ghost, role: 'sustained' },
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
