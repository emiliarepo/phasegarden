import { kits } from './kits.js'
import { createEnsemble } from './ensemble.js'
import { voicePool } from './voices.js'
import { createMix } from './mix.js'
import { parts } from './parts.js'
import { pulse } from './programs.js'
import { lowEnd } from './bass.js'
import { buildup } from './lift.js'
import { meters } from './meters.js'
import { conductor, tempos, worldBars } from './conductor.js'
import { opening, sequencer } from './pattern.js'
import { percussion } from './percussion.js'
import { breakDeck, spliceTape } from './breaks.js'
import { composer } from './composer.js'
import { form } from './form.js'
import { workshop } from './workshop.js'
import { notes } from './harmony.js'
export function score(rate, samples, seed, send, first = 0, tour = false) {
  const ringLength = rate > 80000 ? 1 << 19 : 1 << 18,
    mask = ringLength - 1
  const tapeL = new Float32Array(ringLength),
    tapeR = new Float32Array(ringLength)
  const kicks = new Set(kits.map((name) => samples[name + 'Kick']))
  const pool = voicePool(rate, kicks, ringLength)
  const { play } = pool
  const pilot = conductor(seed)
  const pattern = sequencer(seed)
  const band = parts()
  const tune = composer(seed)
  tune.begin(first, 0)
  const plan = form(seed)
  plan.begin(first, 0)
  const shop = workshop(seed, first)
  let previous = null,
    triggered = null,
    hitMask = 0
  const bass = lowEnd(rate, keyed, () => tune.tone)
  const meter = meters(rate)
  const drums = percussion({ samples, play, rand, pitch: keyed, tuning: () => tune.kit })
  const cue = { spark: 0, clank: 0 }
  const ensemble = createEnsemble({ samples, play, pitch: keyed, tuning, grain, cue, parts: band, shop })
  const up = buildup({ grain, play, samples, rate, pitch: keyed })
  const drawBreak = breakDeck(rand)
  let tempoOverride = 0,
    bpm = tune.tempo(tempos[first]),
    B = 60 / bpm,
    clock = 0,
    sounded = 0,
    visit = 0,
    steer = false,
    cutPulse = 0
  let fx = null,
    fxGate = 1
  const PI = Math.PI,
    clamp = (x) => Math.min(1, Math.max(0, x))
  function rand() {
    seed ^= seed << 13
    seed ^= seed >>> 17
    seed ^= seed << 5
    return (seed >>> 0) / 4294967296
  }
  function pitch(semitones) {
    return 2 ** (semitones / 12)
  }
  // Every part follows the key drawn for this visit.
  function keyed(semitones) {
    return pitch(semitones + tune.key)
  }
  const ratios = [0, 0.117, 0.039, 0.1564, -0.1369, -0.0196, -0.098, 0.0196, 0.137, -0.1564, -0.036, -0.1173]
  function tuning(m) {
    return ratios[(Math.round(m) - chord[0] + 48) % 12] * (0.91 - 0.58 * x)
  }
  const memory = new Uint8Array(128),
    written = new Int32Array(128).fill(-1000)
  const originX = new Float32Array(128),
    originY = new Float32Array(128)
  let lastSlot = -1
  let touch = 0,
    touchX = 0.5,
    touchY = 0.5,
    fingerX = 0.5,
    fingerY = 0.5,
    baseX = 0.32,
    baseY = 0.58,
    reply = 0,
    answerX = 0.5,
    answerY = 0.5,
    pump = 1
  let sample = 0,
    tick = -1,
    nextTick = 0,
    world = first,
    pending = -1,
    start = 0,
    bar = 0
  let x = 0.32,
    y = 0.58,
    tx = x,
    ty = y,
    cameraX = x,
    cameraY = y,
    pressed = false,
    finger = -1,
    nextFinger = 0,
    strike = -1
  let hold = false,
    lift = 0,
    release = false,
    drop = -999,
    cut = -999,
    cutQueued = false
  let impact = 0,
    snare = 0,
    flare = 0,
    shift = 0,
    motion = 0,
    chord = tune.chord(0)
  let dust = 0,
    gate = 1,
    free = true
  function breakbeat(i, velocity, length, speed, pan, room = 0.065, bus = 0) {
    const s = samples['loop' + (bar % 2)]
    const n = Math.floor((((i + (speed < 0 ? 0.973 : 0)) * 60) / 144) * 8000)
    play(s, velocity, speed, pan, room, length, 0.00038, 0.005, bus, n)
  }
  const pitches = new Uint8Array(6)
  const riff = new Uint8Array(6),
    rhythm = new Uint8Array(6),
    slots = new Int32Array(6)
  const positions = new Uint32Array(6)
  let size = 0,
    figure = 0,
    chorus = 0,
    lit = -1,
    lead = 0,
    sung = 0,
    started = 0,
    heldSamples = 0
  let autoRise = false,
    themeStart = -1
  // Four or more fresh notes from the performer replace the written tune.
  let adopted = -1,
    stance = tune.focus(0, 0),
    scene = plan.scene(0, tour, y, x)
  // Section levels, eased so a new scene never clicks.
  let beatLevel = scene.beat,
    tuneLevel = scene.tune,
    veil = 0,
    veiled = 0
  function learn() {
    if (lastSlot === adopted || pressed) return
    const phrase = []
    for (let pos = lastSlot; pos >= 0 && phrase.length < 8 && lastSlot - pos < 28; pos--)
      if (written[pos & 127] === pos) phrase.unshift({ s: pos, index: memory[pos & 127] })
    if (phrase.length < 4) return
    adopted = lastSlot
    const from = phrase[0].s
    tune.adopt(
      phrase.map(({ s, index }) => ({ s: s - from, index })),
      bar,
    )
  }
  // Strokes that fall between ticks, soonest first.
  const upcoming = []
  function later(seconds, run) {
    if (seconds <= 0) return run()
    const at = sample + Math.round(seconds * rate)
    let i = upcoming.length
    while (i && upcoming[i - 1].at > at) i--
    upcoming.splice(i, 0, { at, run })
  }
  function gather(theme = false) {
    size = figure = 0
    if (lastSlot >= 0 && !theme) {
      for (let pos = lastSlot; pos >= 0 && size < 6 && lastSlot - pos < 32; pos--) {
        if (written[pos & 127] !== pos) continue
        if (size && slots[size - 1] - pos > 10) break
        slots[size++] = pos
      }
      for (let i = 0; i < size; i++) {
        const j = slots[size - i - 1] & 127
        riff[i] = memory[j]
        pitches[i] = notes[memory[j]]
        positions[i] = Math.round(2047 * originX[j]) + 2048 * Math.round(2047 * originY[j])
      }
    } else {
      slots.fill(-1)
      positions.fill(0)
      const motif = tune.theme
      size = motif.length
      motif.forEach((note, i) => {
        riff[i] = note.index
        pitches[i] = note.m
        rhythm[i] = note.s
      })
    }
    if (lit >= size) lit = -1
    const span = slots[0] - slots[size - 1]
    for (let i = 0; i < size; i++) {
      figure += 16 ** i * (riff[i] - 7)
      if (slots[0] < 0) continue
      const beat = Math.round((slots[size - 1 - i] - slots[size - 1]) * Math.min(1, 13 / Math.max(1, span)))
      rhythm[i] = i ? Math.min(13 - 2 * (size - 1 - i), Math.max(rhythm[i - 1] + 2, beat)) : 0
    }
  }
  function bars() {
    const beats = (release ? heldSamples : sample - started) / (B * rate)
    return beats < 0.75 ? 1 : beats < 2.5 ? 2 : 4
  }
  function solo(age) {
    const repeat = Math.floor(age / 48),
      step = age % 48
    const cycle = rhythm[size - 1] <= 6 ? 24 : 48
    let pos = -1
    for (let i = 0; i < size; i++) {
      if (step % cycle === 3 * rhythm[i]) pos = i
    }
    if (size === 1 && step === 24) return
    if (pos < 0) return
    lit = pos
    const m = pitches[lit]
    const pan = (riff[lit] - 13) * 0.082
    const accent = pos === 0 || pos === size - 1
    const next =
      size === 1 && step % 24 === 0 ? (step ? 15 : 9) : pos + 1 < size ? 3 * rhythm[pos + 1] : cycle
    const length = Math.min(0.86, (((next - (step % cycle)) * B) / 12) * (x > 0.65 ? 0.74 : 1.26))
    const vel = (accent ? 1 : 0.85) * (repeat ? 0.56 + 0.44 * y : 1) * (pressed ? 0.68 : 1)
    ensemble.solo(m, vel * 1.24, pan, length, false)
    if (repeat === 1 && accent) ensemble.solo(m - 12, vel * 0.49, -pan, length * 1.39, false)
    if (repeat === 2 && accent) grain(B * (1 + pos * 0.25), -1, 0.122, 0.106, pan)
    if (y > 0.43 && step > 3 && accent && age % 6 !== 0)
      breakbeat(9, 0.157 * vel, 0.093, 0.78 + x * 0.67, pan)
    lead = 1
    sung = m
    cue.spark = 1
  }
  function plant(index, strength) {
    const m = notes[index],
      pan = fingerX * 1.26 - 0.63
    const fast = sample > 0 && sample - nextFinger < rate * 0.15
    ensemble.solo(m, strength * (fast ? 1 : 1.24), pan, fast ? 0.41 : 1.15, true)
    cue.spark = 1
    nextFinger = sample + rate * B * 0.36
    finger = index
    const slot = Math.round(tick / 3)
    lastSlot = Math.min(slot + 1, Math.max(slot, lastSlot + 1))
    const j = lastSlot & 127
    written[j] = lastSlot
    memory[j] = index
    originX[j] = fingerX
    originY[j] = fingerY
    if (hold) gather()
  }
  function respond() {
    const slot = tick / 3 - 32
    const j = slot & 127
    if (written[j] !== slot || (slot <= slots[0] && tick - drop < chorus)) return
    const pan = (0.5 - originX[j]) * 1.34
    ensemble.solo(notes[memory[j]], pressed ? 0.28 : 0.52, pan, 0.51, true)
    answerX = originX[j]
    answerY = originY[j]
    reply = 1
    cue.spark = 0.76
  }
  function note() {
    return Math.round(fingerX * 6 + fingerY * 2) + 9
  }
  function command(a) {
    const [type, u, v] = a
    if (
      autoRise &&
      [
        'on',
        'build',
        'world',
        'slice',
        'tour',
        'pin',
        'edit',
        'transform',
        'part',
        'remix',
        'recall',
      ].includes(type)
    ) {
      autoRise = false
      release = false
      hold = false
      lit = -1
      lead = 0
    }
    if (type === 'on') {
      pilot.intervene(tick)
      pressed = true
      baseX = x
      baseY = y
      tx = x
      ty = y
      touch = 1
      touchX = fingerX = clamp(u)
      touchY = fingerY = clamp(v)
      nextFinger = sample
      strike = note()
    } else if (type === 'move' && pressed) {
      fingerX = clamp(u)
      fingerY = clamp(v)
      tx = clamp(baseX + (u - touchX) * 1.41)
      ty = clamp(baseY + (v - touchY) * 1.33)
    } else if (type === 'xy') {
      pilot.intervene(tick)
      tx = fingerX = clamp(u)
      ty = fingerY = clamp(v)
    } else if (type === 'off') {
      pressed = false
      finger = -1
    } else if (type === 'build') {
      hold = true
      release = false
      started = sample
      up.begin(world, tick)
      chorus = 0
      lit = -1
      lead = 0
      gather()
    } else if (type === 'drop' && hold) {
      heldSamples = sample - started
      release = true
    } else if (type === 'cancel' && hold) {
      hold = release = false
      lit = -1
      lead = 0
    } else if (type === 'slice') {
      cutQueued = true
    } else if (type === 'world') {
      pending = u === world ? -1 : u
    } else if (type === 'tour') {
      tour = u
      if (!tour) {
        tx = x
        ty = y
      }
    } else if (type === 'tempo') tempoOverride = u
    else if (type === 'trigger') {
      triggered = [u, v]
      band.muted[2] = false
    } else if (type === 'hit') {
      hitMask |= 1 << u
      band.muted[u === 3 ? 1 : 0] = false
    } else if (type === 'part') select(u, v)
    else if (type === 'mute') band.muted[u] = !band.muted[u]
    else if (type === 'level') band.gain[u] = v
    else if (type === 'remix' || (type === 'recall' && previous)) {
      const voices = type === 'remix' ? u : previous
      previous = band.active.slice()
      for (let i = 0; i < 3; i++) select(i, voices[i])
    } else if (type === 'edit') pattern.edit(u, v)
    else if (type === 'reset') {
      pattern.reset(u)
      if (u === undefined) {
        tempoOverride = 0
        band.reset()
        tune.begin(world, visit)
        adopted = lastSlot
        previous = null
      }
    } else if (type === 'pin') pattern.pin(u)
    else if (type === 'transform') pattern.transform(u, v)
  }
  function select(index, value) {
    band.select(index, value)
    if (!index) {
      pattern.select(value)
    }
  }
  const fracture = spliceTape({ play, beat: breakbeat, grain, tapeL, tapeR, rate, samples, mask })
  function grain(age, speed, len, amp, pan, bus = 2) {
    let n = (sample - Math.floor(age * rate)) & mask
    play(pan < 0 ? tapeL : tapeR, amp, (speed * rate) / 32000, pan, 0.52, len, 0.008, 0.02, bus, n)
  }
  function control() {
    if (strike >= 0 && sample >= nextFinger) {
      plant(strike, 1)
      strike = -1
    }
    if (pressed && sample >= nextFinger && tick % 3 === 0) {
      const index = note()
      if (index !== finger) plant(index, 0.78)
    }
  }
  function rhythmGrid() {
    tick++
    let t = tick - start
    if ((pending >= 0 && tick % 3 === 0) || (tour && t >= 48 * worldBars)) {
      world = pending >= 0 ? pending : (world + 1) % tempos.length
      pending = -1
      start = tick
      t = 0
      visit++
      tune.begin(world, visit)
      plan.begin(world, visit)
      scene = null
      shop.advance()
      adopted = lastSlot
      shift = 1
      play(samples.breath, 0.12, 0.87, 0, 0.7, 1.8, 0.01, 0.72, 2)
    }
    pool.thin()
    const n = t % 48,
      s = n / 3,
      part = Math.floor(t / 48)
    bar = part
    if (tick % 12 === 0) {
      const delta = (tempoOverride || tune.tempo(tempos[world])) - bpm
      const slew = tempoOverride ? 4 : 1.5
      bpm += Math.max(-slew, Math.min(slew, delta))
      B = 60 / bpm
    }
    const route = tour && pilot.steer({ tick, bar, n, world, pressed, hold: hold && !autoRise })
    steer = !!route
    if (route) {
      tx += (route.x - tx) * 0.087
      ty += (route.y - ty) * 0.11
      const freeToPlay = !fx && !pattern.locked && !cutQueued && tick - drop >= chorus
      if (route.fill && freeToPlay) cutQueued = true
      if (route.solo && freeToPlay && band.picked[2] < 0 && !band.muted[2]) {
        gather(true)
        themeStart = drop = tick
        chorus = 96
      }
      if (route.rise && freeToPlay && !band.muted[2]) {
        autoRise = hold = true
        started = sample
        up.begin(world, tick)
        lead = 0
        lit = -1
        chorus = 0
        gather(true)
      }
    }
    if (!n) {
      if (part % 2 === 0) learn()
      chord = tune.chord(part)
      const before = scene
      scene = plan.scene(part, tour, y, x)
      stance = tune.focus(part, x, scene)
      if (plan.returns(scene, before) && !hold && !release && !fx) welcome()
    }
    if (fx && tick - cut >= fx.length) {
      fx = null
      fxGate = 1
    }
    if (cutQueued && tick % 3 === 0) {
      fx = drawBreak()
      cut = tick
      cutQueued = false
      bass.stop()
      upcoming.length = 0
      cutPulse = 1
      cue.spark = 0.88
    }
    if (autoRise && n === 0) {
      release = true
      autoRise = false
      heldSamples = sample - started
    }
    if (release && tick % 3 === 0) {
      chorus = bars() * 48
      hold = release = false
      drop = tick
      fx = null
      fxGate = 1
      cutQueued = false
      flare = 1
      impact = 1
      drums.kick(currentKit(), 1.25, 0)
      play(samples.splash, 0.146, 0.68, -0.21, 0.4)
      play(samples.breath, 0.105, 1.27, 0, 0.72, 1.4, 0.01, 0.7, 2, 27100)
    }
    const manual = n % 3 === 0 && (triggered || hitMask)
    if (manual && fx) {
      fx = null
      fxGate = 1
    }
    const age = tick - drop,
      themeOnly = drop === themeStart,
      flying = !themeOnly && age < 48,
      slicing = !!fx,
      playing = age < chorus
    const energy = clamp(flying ? Math.max(0.82, y) : y)
    const hits =
      n % 3 === 0
        ? pattern.schedule({ world, bar, slot: s, x, energy, auto: tour, visit, detail: stance.detail })
        : 0
    const preview = n % 3 === 0 ? band.advance(world, pattern.active) : 0
    if (flying && age === 0) bass.strike(band.active[1], chord[0], B, 0, 1.07, x, 0, 4, true)
    const steady = manual || preview || pattern.locked || slicing || playing || flying || hold
    const layers = steady ? 31 : plan.lanes(scene, part, n)
    veil = steady ? 0 : plan.veil(scene, part, n)
    const gap = layers === 32
    if (!steady && scene.lifts && part % 4 === 3 && n === 36) drawIn()
    free = !gap
    if (n % 3 === 0) {
      sounded = gap || slicing ? 0 : hits & layers
      if (preview & 1 && !(sounded & 7) && !slicing) sounded |= s % 4 === 0 ? 1 : 4
      if (preview & 2 && !slicing) sounded |= 8
      if (hold) sounded &= 7
      if (flying && age <= 3) sounded &= 7
      if (flying && age === 0) sounded |= 9
      sounded |= hitMask
      if (band.muted[0]) sounded &= 8
      if (band.muted[1]) sounded &= 7
      if (sounded) playStep(s, preview || manual ? Math.max(energy, 0.64) : energy, flying && age === 0)
      respond()
    }
    if (!gap && !slicing) {
      if (!hold && !playing && layers & 6 && !pattern.locked && !band.muted[0]) {
        const piece = pattern.litter(t)
        if (piece) drums.litter(currentKit(), piece, energy, x)
      }
      if (playing && !(manual && triggered)) solo(age)
      if ((!playing && layers & 16) || (manual && triggered)) {
        const duck = (pressed || touch > 0.09 ? 0.23 : 1) * (reply > 0.16 ? 0.47 : 1)
        const line = tune.listen(band.active[2], part, n, energy, stance, scene)
        ensemble.perform({ bar, chord, x, tick: t, energy, B, n, line, scene }, duck, manual && triggered)
      }
    }
    if (manual) {
      hitMask = 0
      triggered = null
    }
    if (hold) {
      up.playTick(B, sample - started, lift, x, chord)
      if (!release && tick % (lift > 0.72 ? 6 : 12) === 0) {
        lit = (lit + 1) % size
        sung = pitches[lit]
        lead = 0.76
        ensemble.solo(sung, 0.43 + 0.49 * lift, (riff[lit] - 13) * 0.1, 0.197, true)
      }
    }
    if (fx) {
      if (fracture(fx, tick - cut, sample, B)) cutPulse = 1
      fxGate = fx.name === 'Vacuum' && tick - cut > 2 && tick - cut < 12 ? 0.09 : 1
    }
    if (!fx && !gap && hold && rand() < 0.093) {
      grain(
        0.33 + Math.floor(rand() * 5) * B * 0.25,
        (rand() < 0.52 ? -1 : 1) * (rand() < 0.7 ? 2 : 0.5),
        0.05 + rand() * 0.118,
        0.082 + x * 0.036,
        rand() * 1.84 - 0.92,
      )
    }
  }

  // A cymbal played backwards, cut to end on the downbeat where the band returns.
  function drawIn() {
    const seconds = B
    const from = Math.min(samples.splash.length - 2, Math.floor(seconds * 0.8 * 32000))
    play(samples.splash, 0.2, -from / (seconds * 32000), -0.15, 0.3, seconds, 0.3 * seconds, 0.004, 2, from)
  }
  // The band comes back in after a breakdown.
  function welcome() {
    flare = Math.max(flare, 0.6)
    impact = 1
    play(samples.splash, 0.12, 0.74, 0.2, 0.42)
    play(samples.breath, 0.08, 1.1, 0, 0.7, 1.3, 0.01, 0.7, 2, 27100)
  }
  function currentKit() {
    return kits[band.picked[0] < 0 ? opening[world] : band.picked[0]]
  }
  let style, index, step, strength, dropping
  function weight(row) {
    if (hitMask & (1 << row)) return { level: 1, late: 0 }
    const stroke = pattern.stroke(row)
    const push = pattern.isPinned(row) ? Math.max(0.84, strength) : clamp(0.17 + strength * 1.35)
    return { level: stroke.level * push, late: stroke.late * B * 0.25, split: stroke.split }
  }
  function divide(row, { level, late, split }) {
    if (!split) return
    drums.split(style, row, split, level, x, B * 0.25, (at, run) => later(late + at, run))
  }
  const kit = {
    kick() {
      const { level } = weight(0)
      bass.kick(B, dropping ? 1 : level)
      if (dropping) return
      impact = level
      drums.kick(style, impact, step)
    },
    snare() {
      const hit = weight(1)
      const [kind, at, slot, metal] = [style, index, step, pattern.active >= 10]
      const thrown = !pattern.locked && plan.throws(bar, step)
      later(hit.late, () => {
        snare = hit.level
        if (metal)
          play(samples['plate' + (at % 3)], 0.183 * snare, 1.24 - x * 0.57, 0.17, 0.29, 0.34, 0.001, 0.081)
        else drums.rim(kind, snare, slot, x, at, thrown ? 6 : 1)
      })
      divide(1, hit)
    },
    hat() {
      const hit = weight(2)
      const [kind, at, active] = [style, index, pattern.active]
      later(hit.late, () => {
        dust = hit.level
        if (kind === 'helios' || kind === 'switchyard' || x > 0.7) cue.clank = dust * 0.83
        if (active >= 10) drums.metal(at, dust, x, active === 11)
        else drums.air(kind, dust, at, x, chord)
      })
      divide(2, hit)
    },
    bass() {
      if (dropping) return
      const hit = weight(3)
      const type = band.active[1]
      const [at, root, shift] = [index, chord[0], tune.bass(type, bar, step, scene.beatLed)]
      // The filter opens as the section does.
      const open = clamp(x + 0.35 * (scene.glow - 0.4))
      const gap = pattern.gap(3)
      later(hit.late, () => bass.strike(type, root, B, at, hit.level, open, shift, gap))
    },
  }
  function playStep(slot, energy, isDrop) {
    style = currentKit()
    step = slot
    index = bar * 16 + slot
    strength = energy
    dropping = isDrop
    pulse(sounded, kit)
  }
  const write = createMix(rate, B, tapeL, tapeR)
  let slow = 0,
    rise = 0,
    frameNum = 0
  const w = 1 / rate
  function audio(l, r) {
    for (let i = 0; i < l.length; i++, sample++) {
      if (sample >= nextTick) {
        rhythmGrid()
        clock += (B * rate) / 12
        const delay = (tick + 1) % 6 === 3 ? B * 0.25 * pattern.swing * (0.4 + 0.6 * x) * rate : 0
        nextTick = Math.round(clock + delay)
      }
      while (upcoming.length && sample >= upcoming[0].at) upcoming.shift().run()
      if (!(sample % 128)) {
        shop.work()
        control()
        if (lead < 1e-8) lead = 0
        if (touch < 1e-8) touch = 0
        if (impact < 1e-8) impact = 0
        if (snare < 1e-8) snare = 0
        if (dust < 1e-8) dust = 0
        if (cue.spark < 1e-8) cue.spark = 0
        if (cue.clank < 1e-8) cue.clank = 0
        if (reply < 1e-8) reply = 0
        if (flare < 1e-8) flare = 0
        if (shift < 1e-8) shift = 0
        if (!hold && lift < 1e-8) lift = 0
      }
      x += (tx - x) * 45 * w
      y += (ty - y) * 41 * w
      lift += hold ? (1 - lift) * 1.28 * w : -lift * (flare > 0.95 ? 640 : 16) * w
      gate += ((free ? 1 : 0.1) - gate) * (free ? 96 : 38) * w
      cutPulse -= cutPulse * 13 * w
      touch -= touch * 6 * w
      impact -= impact * 11 * w
      snare -= snare * 13 * w
      dust -= dust * 22 * w
      cue.spark -= cue.spark * 6 * w
      cue.clank -= cue.clank * 14 * w
      reply -= reply * 4 * w
      flare -= flare * 2.7 * w
      shift -= shift * 1.92 * w
      lead -= lead * 6.4 * w
      beatLevel += (scene.beat - beatLevel) * 30 * w
      tuneLevel += (scene.tune - tuneLevel) * 8 * w
      veiled += (veil - veiled) * 40 * w
      pump += (1 - impact * 0.64 - pump) * 670 * w
      const bed = gate * (1 - lift * 0.81) * (0.65 + 0.32 * clamp(y * 3)) * (fx ? 0.49 : 1),
        backing = (bed + (1 - gate) * 0.44) * pump * tuneLevel,
        drum = gate * (1 - lift * 0.95) * beatLevel
      band.smooth(285 * w)
      const channels = pool.mix(drum, backing, pump, lift, band.levels, veiled)
      let { left, right, wetL, wetR } = channels
      const low = 0.74 * bass.render() * bed * band.levels[1]
      left += low
      right += low
      if (send) meter.feed(channels.beat, low, channels.music)
      if (lift > 0.0001) {
        rise += (rand() - 0.5 - rise) * (0.029 + lift * 0.28)
        const air = lift * rise * 0.19 * (0.79 + 0.21 * Math.sin(PI * 2 * sample * w * 9.6))
        left += air
        right += air * 0.89
      }
      const mono = write(
        l,
        r,
        i,
        sample,
        left,
        right,
        wetL,
        wetR,
        x,
        y,
        gate,
        pump,
        fx,
        release ? 0.061 : fxGate,
        B,
      )
      slow += (Math.abs(mono) - slow) * 39 * w
      motion += (0.39 + x * 0.129 + y * 0.82 + lift * 0.19) * w
      if (send && sample >= frameNum) {
        cameraX += (x - cameraX) * 0.153
        cameraY += (y - cameraY) * 0.132
        send({
          meters: meter.read(),
          parts: band.display(),
          previous: !!previous,
          phrase: ensemble.event(tick - start),
          sample,
          x,
          y,
          world,
          impact,
          snare,
          spark: cue.spark,
          dust,
          lift,
          flare,
          shift,
          motion,
          level: slow,
          bar,
          pending,
          holding: hold && !release,
          pressed,
          reply,
          clank: cue.clank,
          answerX,
          answerY,
          cameraX,
          cameraY,
          touch,
          touchX,
          touchY,
          lastSlot,
          tick,
          release,
          cutQueued,
          fingerX,
          fingerY,
          originX: originX[lastSlot & 127],
          originY: originY[lastSlot & 127],
          figure,
          size,
          lit,
          lead,
          presence: hold ? lift : clamp((chorus + drop - tick) / 15),
          bars: hold ? bars() : Math.max(0, Math.ceil((chorus + drop - tick) / 48)),
          sung,
          positions: positions.slice(),
          firstSlot: slots[0],
          bpm,
          tempoOverride,
          tour,
          steer,
          autoRise,
          pattern: pattern.display(sounded),
          cut: fx ? 1 - (tick - cut) / fx.length : 0,
          cutName: fx?.name,
          cutKind: fx?.tint,
          cutPulse,
          sub: bass.level * bed * band.levels[1],
          phase: tick + (sample - (clock - (B * rate) / 12)) / ((B * rate) / 12),
        })
        frameNum += rate / 60
      }
    }
  }
  return {
    audio,
    command,
    get sample() {
      return sample
    },
    get count() {
      return pool.count
    },
  }
}
