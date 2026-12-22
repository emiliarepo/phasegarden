import { melodies } from './parts.js'

export function createEnsemble({ samples, play, pitch, tuning, grain, cue, parts, shop }) {
  let chord, bar, beat, gain, tick, energy
  let x = 0.32
  let level = 1,
    span = 0,
    high = false,
    glow = 0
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
      0.78 * vol * gain * level,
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
  const other = (role) => (role === 'struck' ? 'sustained' : 'struck')
  const own = () => melodies[parts.active[2]].role
  // Plays this visit's instrument. Brightness and level lean towards its bright version.
  function made(role, amp, ratio, pan, wet, len, attack, bus) {
    const { dark, bright } = shop.now[role]
    const mix = Math.min(1, Math.max(0, 1.05 * x + 0.3 * glow - 0.04))
    const release = Math.min(0.16, len * 0.35)
    play(dark, amp * (1 - 0.75 * mix), ratio, pan, wet, len, attack, release, bus)
    if (mix > 0.08) play(bright, amp * mix * 0.8, ratio, pan, wet, len, attack, release, bus)
  }
  function sung(role, m, vol, beats, pan, wet = 0.42) {
    const attack = role === 'struck' ? 0.002 : 0.012
    // A lead note lasts until the next one, so the line stays connected.
    const len = Math.max(beats, Math.min(4, span * 1.06)) * beat
    made(role, vol * gain * level, speed(m), pan, wet, len, attack, 1)
    if (high) made(other(role), vol * gain * 0.24, 2 * speed(m), -2 * pan, 0.6, len, 0.01, 1)
  }
  function velvet(i, level, len, attack = 0.007) {
    key('velvet' + (i % 2), chord[i], level, len, side(i), 0.46, attack, 49)
  }
  function drift(i, level, len, pan) {
    key('veil1', chord[i], level, len, pan, 0.83, 0.094)
    key('veil2', chord[i] + 0.031, level * 0.61, len * 0.94, -pan, 0.78, 0.26)
  }
  function choir(i, len, pan) {
    drift(i, 0.136, len, pan)
    key('choir', chord[i], 0.091, len, pan, 0.83, 0.23, 49)
  }
  function haze(i, len, pan) {
    drift(i, 0.175, len, pan)
    key('stream1', chord[i] + 12, 0.065, len, -pan, 0.84, 0.31)
  }
  function synth(m, open, duration) {
    key(open ? 'open' : 'acid', m, open ? 0.151 : 0.124, duration, 0.12, 0.2, 0.003, 37)
  }
  const phrases = {
    // The chord, crossfading into the next one.
    hold(beats) {
      const len = beats * beat + 0.9
      for (const [i, pan] of [
        [2, -0.55],
        [3, 0.2],
        [4, 0.6],
        [5, -0.2],
      ]) {
        const vol = (i === 5 ? 0.036 : 0.052) * gain * (0.8 + 0.4 * glow)
        play(shop.now.bed.dark, vol, speed(chord[i]), pan, 0.5, len, 0.5, 0.9, 1)
      }
    },
    weave(m) {
      made(
        'struck',
        0.105 * gain * (0.75 + 0.5 * glow),
        speed(m),
        side(tick / 3) * 0.9,
        0.68,
        0.7 * beat,
        0.002,
        1,
      )
    },
    bloom(top, beats) {
      key('bloom', chord[2], 0.123, beats, -0.56, 0.47, 0.025)
      key('bloom', chord[top] + 0.05, 0.137, beats * 0.88, 0.51, 0.57, 0.048)
    },
    bell(m, beats) {
      sung(own(), m, 0.24, beats, 0.12, 0.5)
    },
    suspend(i) {
      key('stream0', chord[i], 0.112, 6.8, -0.52, 0.6, 0.17)
      key('stream1', chord[5], 0.094, 6.5, 0.64, 0.67, 0.35)
      velvet(3, 0.112, 2.4)
      velvet(4, 0.086, 1.8)
    },
    // A wide stack of saws. It opens with the performer's brightness.
    gloss(i, beats) {
      for (const n of [1, i, 5]) {
        key('gloss' + (n % 2), chord[n], 0.085 + 0.05 * x, beats, side(n), 0.38, 0.006, 49)
      }
      key('gloss1', chord[i] + 12, 0.028 + 0.07 * x * x, beats * 0.7, -side(i), 0.5, 0.004, 49)
    },
    breathe(m) {
      sung('struck', m, 0.12, 1.4, side(m) * 0.7, 0.74)
    },
    halo(m) {
      key('stream2', m, 0.121, 3.2, 0.58, 0.63, 0.24)
      key('stream0', m - 5.01, 0.096, 3.42, -0.67, 0.69, 0.34)
    },
    thread(m, long) {
      sung('struck', m, 0.27, long ? 1.7 : 0.8, -0.08)
      if (long) key('veil0', m, 0.1, 1.64, 0.19, 0.52, 0.02)
    },
    shadow(m) {
      sung(other(own()), m, 0.12, 1.5, -0.4, 0.72)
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
    pluck(m, k) {
      sung('struck', m, k % 3 ? 0.27 : 0.33, 0.91, side(k) * 0.6, 0.55)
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
        gain * 0.102,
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
        gain * 0.123,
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
      key('reedChoir', chord[i] + 12, 0.184, 1.98, 0.26, 0.73, 0.095)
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
      sung('sustained', m, 0.31, 1.1, 0.1, 0.34)
    },
    bite(m) {
      sung('struck', m, 0.31, 0.6, -0.1, 0.26)
    },
    suck(m) {
      key('sigh2', m, 0.164, 0.66, 0.29, 0.45, 0.032, 61, 0.31)
    },
    accent(m) {
      synth(m, true, 0.6)
      sung('struck', m, 0.13, 0.7, -0.14, 0.3)
    },
    squelch(m) {
      synth(m, x > 0.56, 0.3)
      sung('struck', m, 0.09, 0.3, -0.14, 0.2)
    },
    mute(m) {
      synth(m, false, 0.18)
    },
    ring(i) {
      key('fold4', chord[i], 0.186, 0.39, -0.27, 0.49)
    },
    laser() {
      key('lead6', chord[3], 0.167, 0.73, 0.31, 0.43, 0.029, 61, 0.43)
    },
    flight(m, turn) {
      const pan = side(turn + 1) * 0.43
      sung('sustained', m, 0.27, 2.1, pan * 0.5, 0.62)
      key('veil2', m, 0.09, 2.25, -pan, 0.76, 0.03)
    },
    double(m) {
      sung('struck', m, 0.13, 0.9, 0.4, 0.7)
    },
    skip(m) {
      sung('sustained', m, 0.24, 0.7, -0.1, 0.55)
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
      key('rime', chord[i] + 12, 0.16, 2.42, -0.36, 0.69, 0.12)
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
  function perform(context, duck, manual) {
    let line
    ;({ chord, bar, x, tick, energy, line } = context)
    // Brightness follows the section, with a slow sway of its own.
    const sway = 0.5 - 0.5 * Math.cos((Math.PI * tick) / 384)
    glow += (0.65 * context.scene.glow + 0.35 * sway - glow) * 0.03
    span = high = 0
    beat = context.B
    while (recent.length && (tick < recent[0].tick || tick - recent[0].tick >= 3)) recent.shift()
    gain = duck * (0.99 + energy * 0.22)
    const song = melodies[parts.active[2]].play
    if (manual) {
      energy = 1
      gain = 1.09
      level = 1
      band[manual[0]](...manual[1])
    } else {
      level = line.level
      span = line.span
      high = line.high
      song(context.n, bar, band, line)
    }
  }
  function solo(m, amp, pan, len, manual) {
    made(own(), amp * 0.27, speed(m), pan, manual ? 0.58 : 0.34, len, 0.003, manual ? 2 : 3)
  }
  return {
    perform,
    solo,
    event(t) {
      return recent.filter((call) => t >= call.tick && t - call.tick < 3).map((call) => call.name)
    },
  }
}
