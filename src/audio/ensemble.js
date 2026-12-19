import { melodies } from './parts.js'

export function createEnsemble({ samples, play, pitch, tuning, grain, cue, parts }) {
  let chord, bar, beat, x, gain, tick, energy
  const recent = []
  const side = (i) => Math.sin(i * 2.39 + 0.2) * 0.58
  const speed = (m, base = 61) => pitch(m - base + tuning(m))
  function key(name, m, vol, duration, pan = 0, wet = 0.46, start = 0.003, base = 61, reverse = 0) {
    const sample = samples[name]
    const len = duration * beat
    const ratio = speed(m, base)
    const from = Math.min(sample.length - 2, Math.floor(reverse * 32000))
    play(
      sample,
      vol * gain,
      reverse ? -ratio : ratio,
      pan,
      wet,
      len,
      start,
      Math.min(0.13, len * 0.39),
      1,
      from,
    )
  }
  function velvet(i, level, len, attack = 0.007) {
    key('velvet' + (i % 2), chord[i], level, len, side(i), 0.46, attack, 49)
  }
  function drift(i, level, len, pan) {
    key('veil1', chord[i], level, len, pan, 0.83, 0.094)
    key('veil2', chord[i] + 0.031, level * 0.61, len * 0.94, -pan, 0.78, 0.26)
  }
  const line = [68, 66, 61, 64, 59, 61]
  const second = [61, 59, 57, 56, 52, 54]
  function strand(phase, step, answer) {
    const k = Math.floor(phase / step)
    const n = k % line.length
    const note = (answer ? second : line)[n]
    const long = n === 0 || n === 3
    const vol = answer ? 0.183 : long ? 0.264 : 0.216

    const pan = (answer ? -0.53 : 0.21) + 0.2 * side(k)
    key(answer ? 'veil2' : 'veil0', note, vol, long ? 2.45 : 1.28, pan, 0.71, answer ? 0.083 : 0.024)
    if (long) key('felt', note, 0.069 + 0.058 * x, 0.4, pan, 0.51, 0.006)
  }
  function choir(i, len, pan) {
    drift(i, 0.136, len, pan)
    key('choir', chord[i], 0.047, len, pan, 0.83, 0.23, 49)
  }
  function haze(i, len, pan) {
    drift(i, 0.175, len, pan)
    key('stream1', chord[i] + 12, 0.065, len, -pan, 0.84, 0.31)
  }
  function synth(i, open, duration) {
    key(
      open ? 'open' : 'acid',
      chord[i] - 12,
      open ? 0.194 : 0.162,
      duration,
      side(i) * 0.49,
      0.22,
      0.003,
      37,
    )
  }
  const phrases = {
    suspend(m) {
      key('stream0', m, 0.164, 8.6, -0.52, 0.68, 0.17)
      key('stream1', m + 7, 0.118, 7.9, 0.64, 0.76, 0.35)
    },
    halo(m) {
      key('stream2', m, 0.163, 5.2, 0.58, 0.63, 0.24)
      key('stream0', m - 5.01, 0.127, 5.42, -0.67, 0.69, 0.34)
    },
    thread(t, step) {
      strand(t, step, false)
    },
    shadow(t, step) {
      strand(t, step, true)
    },
    current(i) {
      drift(i, 0.185, 4.7, -0.46)
    },
    wind(i) {
      drift(i, 0.246, 6.1, 0.52)
      key('stream1', chord[1], 0.189, 6.4, -0.48, 0.8, 0.21)
    },
    corona(i) {
      drift(i, 0.217, 5.4, -0.51)
      key('stream0', chord[5], 0.182, 4.64, 0.42, 0.71, 0.18)
    },
    reed(m) {
      key('fold3', m, 0.098, 0.8, -0.25, 0.42, 0.003)
    },
    wake(m) {
      key('fold5', m, 0.153, 0.96, 0.29, 0.55, 0.009)
    },
    fold(m, v) {
      const arc = 0.5 - 0.5 * Math.cos((tick * Math.PI) / 206)
      const depth = Math.min(5, Math.round(2.5 * x + 1.8 * arc + 1.7 * energy + v - 1.6))
      key(
        'fold' + Math.max(0, depth),
        m,
        0.157 * v,
        0.27 + arc * 0.31,
        side(bar + v * 5) * 0.51,
        0.34 + arc * 0.27,
        0.001,
      )
    },
    pluck(m) {
      const k = Math.floor(tick / 10)
      key('fold1', m - (bar % 8 > 4 && k % 2 ? 12 : 0), k % 3 ? 0.166 : 0.21, 0.91, side(k), 0.58)
    },
    orbit(m) {
      key('fold4', m + 0.143, 0.107, 0.42, 0.63, 0.74, 0.031, 61, 0.145)
    },
    tide(i) {
      key('veil2', chord[i] + 12, 0.193, 1.94, -0.52, 0.54, 0.029)
    },
    cloud() {
      choir(2, 3.8, 0.51)
      choir(5, 3.8, -0.49)
    },
    press(i, length) {
      const ratio = 0.756 + 0.41 * x + 0.194 * side(tick)
      play(
        samples['tear' + i],
        gain * 0.147,
        ratio,
        0.66 * side(bar + i),
        0.135,
        length * beat,
        0.001,
        0.019,
        1,
      )
    },
    chip(i) {
      phrases.press(i, 0.16)
    },
    snap(i) {
      phrases.press(i, 0.205)
    },
    drag(i) {
      const offset = 2460 + Math.floor(x * 3168)
      play(
        samples['tear' + i],
        gain * 0.18,
        -0.45 - 0.29 * x,
        -side(bar),
        0.31,
        0.42,
        0.045,
        0.009,
        1,
        offset,
      )
    },
    shard() {
      key('wire', chord[1], 0.153, 0.26, 0.43, 0.34, 0.024, 49, 0.31)
    },
    scuff(speed) {
      grain(beat * (0.62 + x), -speed, 0.213, 0.161 * gain, 0.52, 1)
    },
    chorus(len) {
      choir(2, len, -0.53)
      choir(4, len, 0.71)
      velvet(1, 0.093, len)
    },
    swell(i) {
      key('stream2', chord[i] + 12, 0.184, 1.98, 0.26, 0.73, 0.095)
    },
    inhale() {
      key('mouth2', chord[5] + 12, 0.177, 1.52, 0.39, 0.62, 0.053, 61, 0.63)
    },
    split(i) {
      for (const n of [i, 5]) key('mouth1', chord[n] + 12, 0.112, 0.41, side(n + 1), 0.69)
    },
    exhale(i) {
      key('sigh1', chord[i], 0.101, 1.24, -0.35, 0.64, 0.034)
    },
    stab(i) {
      for (const n of [1, i, 5]) velvet(n, 0.133, 0.37)
    },
    smear(i) {
      key('mouth0', chord[i] + 12, 0.205, 0.72, -0.26, 0.46, 0.045, 61, 0.35)
    },
    vowel(m) {
      key('sigh1', m, 0.191, bar % 2 ? 0.66 : 0.21, 0.17, 0.32)
    },
    bite(m) {
      key('sigh0', m + 0.11, 0.165, 0.23, -0.27, 0.21)
    },
    suck(m) {
      key('sigh2', m, 0.164, 0.66, 0.29, 0.45, 0.032, 61, 0.31)
    },
    accent(i) {
      synth(i, true, 0.43)
    },
    squelch(i) {
      synth(i, x > 0.56, 0.18)
    },
    mute(i) {
      synth(i, false, 0.21)
    },
    ring(i) {
      key('fold4', chord[i], 0.186, 0.39, -0.27, 0.49)
    },
    laser() {
      key('lead6', chord[3], 0.167, 0.73, 0.31, 0.43, 0.029, 61, 0.43)
    },
    flight(m, turn) {
      const pan = side(turn + 1) * 0.43
      key('veil2', m, 0.24, turn === 1 ? 0.73 : 2.25, pan, 0.72, 0.017)
      key('string', m, 0.122, 1.5, 0.12, 0.59, 0.003)
    },
    double(m) {
      key('felt', m, 0.173, 0.62, 0.54, 0.33)
    },
    skip(m) {
      key('fold4', m, 0.149, 0.44, -0.36, 0.64, 0.004)
    },
    splice(m) {
      key('sigh2', m, 0.136, 1.31, 0.23, 0.51, 0.037, 61, 0.41)
    },
    tail(i) {
      key('string', chord[i] + 12, 0.184, 1.48, 0.19, 0.62)
    },
    frost(m) {
      key('fold3', m + 0.07, 0.157, 0.51, -0.56, 0.59, 0.018)
    },
    updraft() {
      key('lead7', 73, 0.159, 0.76, 0.45, 0.47, 0.11, 61, 0.62)
    },
    drift() {
      haze(1, 7.8, 0.52)
      haze(5, 8.2, -0.71)
      choir(3, 5.6, 0.7)
    },
    bow(i) {
      key('stream2', chord[i], 0.166, 3.27, 0.48, 0.76, 0.13)
    },
    rewind(i) {
      key('veil0', chord[i], 0.17, 2.38, 0.17, 0.76, 0.18, 61, 1.29)
    },
    fall(i) {
      key('veil2', chord[i] + 12, 0.16, 2.42, -0.36, 0.69, 0.12)
    },
    blur() {
      grain(beat * 1.27, -0.502, 0.71, 0.173 * gain, 0.67, 1)
    },
  }
  const band = {}
  for (const [name, playPhrase] of Object.entries(phrases)) {
    band[name] = (...args) => {
      if (energy < 0.2 && tick % 6 && !['rewind', 'swell', 'bow'].includes(name)) return
      playPhrase(...args)
      if (!parts.muted[2]) {
        recent.push({ name, tick })
        cue.spark = 0.86
      }
    }
  }
  function perform(context, preview, duck, manual) {
    ;({ chord, bar, x, tick, energy } = context)
    beat = context.B
    while (recent.length && (tick < recent[0].tick || tick - recent[0].tick >= 3)) recent.shift()
    gain = duck * (0.84 + energy * 0.21)
    const song = melodies[parts.active[2]].play
    if (manual) {
      energy = 1
      gain = 1.09
      band[manual[0]](...manual[1])
    } else song(preview ? 0 : context.n, preview ? 0 : bar, band)
  }
  function solo(m, amp, pan, len, manual) {
    const type = parts.active[2]
    const instrument = melodies[type]
    const rate = speed(m)
    const bus = manual ? 2 : 3
    if (type === 3 || type === 6) play(samples.felt, amp * 0.164, rate, pan, 0.51, len, 0.002, 0.048, bus)
    play(
      samples[type === 0 ? 'fold' + Math.round(2 + 3 * (x ?? 0.32)) : instrument.key],
      amp * instrument.level,
      rate,
      pan,
      manual ? 0.58 : 0.34,
      len,
      0.003,
      Math.min(0.12, len * 0.35),
      bus,
    )
  }
  return {
    perform,
    solo,
    event(t) {
      return recent.filter((call) => t >= call.tick && t - call.tick < 3).map((call) => call.name)
    },
  }
}
