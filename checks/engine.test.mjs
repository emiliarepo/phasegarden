import test from 'node:test'
import assert from 'node:assert/strict'
import { sequencer } from '../src/audio/pattern.js'
import { grooves } from '../src/audio/beats.js'
import { drummer } from '../src/audio/rhythm.js'
import { captureCalls } from '../src/audio/calls.js'
import { hooks as tunes } from '../src/audio/hooks.js'
import { changes, chords } from '../src/audio/harmony.js'
import { form } from '../src/audio/form.js'
import { interval, lines } from '../src/audio/lines.js'
import { composer, friction } from '../src/audio/composer.js'
import { score } from '../src/audio/score.js'
import { choices, hooks } from '../src/audio/parts.js'
import { breakDeck } from '../src/audio/breaks.js'
import { makeBank, sections } from '../src/audio/sounds.js'
import { transport } from '../src/audio/transport.js'
import { exportWave } from '../src/audio/wave.js'

const position = (step, world = 2) => ({
  world,
  slot: step % 16,
  bar: step >> 4,
  x: 0.36,
  energy: 0.88,
  auto: false,
})

test('a pinned, reversed row keeps its odd length across a scene change', () => {
  const seq = sequencer(117)
  seq.schedule(position(0))
  seq.transform(0, 'length')
  seq.transform(0, 'reverse')
  seq.transform(0, 'rotate')
  for (let i = 1; i <= 26; i++) {
    const hits = seq.schedule(position(i, i > 7 ? 7 : 2))
    const p = seq.display(hits)
    assert.equal(p.cursors[0], 12 - ((i - 1) % 13))
    assert.equal(p.lengths[0], 13)
    assert.equal(!!(p.rows[0] & (1 << p.cursors[0])), !!(hits & 1))
  }
  seq.transform(0, 'clear')
  for (let i = 27; i < 64; i++) assert.equal(seq.schedule(position(i)) & 1, 0)
  seq.reset(0)
  assert.equal(seq.schedule(position(64)) & 1, 1)
})

test('each groove can go quiet, can play four parts and stays bounded out on the right', () => {
  for (let n = 0; n < grooves.length * 12; n++) {
    const i = n % grooves.length
    const seq = sequencer(19 + n)
    seq.select(i)
    let middle = 0,
      right = 0,
      lanes = 0
    for (let n = 0; n < 128; n++) {
      assert.equal(seq.schedule({ ...position(n), energy: 0 }), 0)
      const hits = (x) => seq.schedule({ ...position(n), x })
      const count = (x) => hits(x).toString(2).replaceAll('0', '').length
      middle += count(0.47)
      right += count(0.98)
      lanes |= hits(0.98)
    }
    assert.equal(lanes, 15, grooves[i].name)
    assert(right <= middle * 1.12, grooves[i].name)
  }
})

test('all seven cuts play before one repeats, even across a reshuffle', () => {
  const next = breakDeck(() => 0.48)
  let previous
  for (let round = 0; round < 3; round++) {
    const deck = new Set()
    for (let i = 0; i < 7; i++) {
      const cut = next()
      assert.notEqual(cut, previous)
      previous = cut
      deck.add(cut.name)
    }
    assert.equal(deck.size, 7)
  }
})

function writeSet(seed, world, bars = 8) {
  const tune = composer(seed)
  const drums = sequencer(seed)
  tune.begin(world, 0)
  const melody = [],
    beat = [],
    harmony = []
  for (let bar = 0; bar < bars; bar++) {
    harmony.push(tune.chord(bar))
    for (let slot = 0; slot < 16; slot++) {
      melody.push(tune.listen(world, bar, slot * 3, 0.8).lead)
      beat.push(drums.schedule({ world, bar, slot, x: 0.4, energy: 0.8, auto: true }))
    }
  }
  return { melody, beat, harmony }
}

test('seeds choose different tunes and beats, a hook comes back unchanged, and a seed repeats its set', () => {
  const tunes = new Set(),
    beats = new Set()
  for (let world = 0; world < 8; world++)
    for (let seed = 1; seed <= 20; seed++) {
      const set = writeSet(seed, world)
      assert.deepEqual(writeSet(seed, world), set)
      const phrase = (from) => set.melody.slice(from * 32, from * 32 + 32)
      assert(new Set(phrase(0).filter(Boolean)).size > 1, 'one-note tune in world ' + world)
      assert.deepEqual(phrase([1, 2].find((n) => phrase(n).join() === phrase(0).join())), phrase(0))
      tunes.add(world + set.melody.join() + set.harmony.join())
      beats.add(world + set.beat.join())
    }
  assert(tunes.size > 60, tunes.size + ' tunes')
  assert(beats.size > 155, beats.size + ' beats')
})

test('dragging up fills the beat in, dragging right breaks it up', () => {
  let quiet = 0,
    busy = 0,
    tight = 0,
    split = 0
  for (let seed = 1; seed <= 12; seed++)
    for (let world = 0; world < 8; world++) {
      const drums = sequencer(seed)
      for (let n = 0; n < 128; n++) {
        const at = { ...position(n, world), x: 0.2 }
        const hits = (energy) =>
          drums
            .schedule({ ...at, energy })
            .toString(2)
            .replaceAll('0', '').length
        quiet += hits(0.35)
        busy += hits(0.9)
        const splits = (x) => {
          drums.schedule({ ...at, energy: 0.8, x })
          return !!drums.stroke(1).split + !!drums.stroke(2).split
        }
        tight += splits(0.1)
        split += splits(0.95)
      }
    }
  assert(busy > quiet * 1.4, busy + ' hits against ' + quiet)
  assert(split > tight * 1.8, split + ' splits against ' + tight)
})

const bank = makeBank()
test('a phrase played on the stage becomes the melody at the next pair of bars', () => {
  const rhythm = [0, 2, 6, 10]
  function hear(tapped) {
    let frame
    const synth = score(16000, bank, 205, (f) => (frame = f))
    const l = new Float32Array(128),
      r = l.slice()
    const lead = new Set()
    let next = 0
    while (!frame || frame.tick < 48 * 3) {
      const step = frame ? frame.tick / 3 - 16 : -1
      if (tapped && next < 4 && step >= rhythm[next]) {
        synth.command(['on', 0.2 + 0.2 * next, 0.5])
        synth.command(['off'])
        next++
      }
      synth.audio(l, r)
      const at = Math.floor(frame.tick / 3) - 32
      if (at >= 0 && at < 16 && frame.phrase.some((name) => name === 'thread' || name === 'fold'))
        lead.add(at)
    }
    return [...lead]
  }
  assert.deepEqual(hear(true), rhythm)
  assert.notDeepEqual(hear(false), rhythm)
})

test('a take with a tempo change, a build and edited rows replays and exports sample-for-sample', () => {
  const rate = 44100
  const take = { seed: 332, first: 0, tour: true, events: [], length: 0 }
  const actions = new Map([
    [0, ['on', 0.91, 0.73]],
    [4, ['move', 0.85, 0.61]],
    [5, ['off']],
    [28, ['tempo', 146]],
    [29, ['edit', 2, 1]],
    [35, ['transform', 2, 'reverse']],
    [54, ['build']],
    [167, ['drop']],
    [341, ['world', 4]],
    [449, ['remix', [10, 4, 1]]],
    [464, ['mute', 0]],
    [492, ['level', 2, 1.3]],
    [525, ['mute', 0]],
    [529, ['trigger', 'orbit', [73]]],
    [531, ['hit', 1]],
    [543, ['recall']],
    [629, ['slice']],
    [696, ['part', 2, 4]],
    [887, ['reset']],
  ])
  const live = transport(rate, ([, type, data]) => {
    if (type === 'command') take.events.push(data)
  })
  live.start(0, bank, take, false)
  const pcm = []
  for (let block = 0; block < 1037; block++) {
    if (actions.has(block)) live.command(actions.get(block))
    const l = new Float32Array(128),
      r = l.slice()
    live.render(l, r)
    take.length += 128
    pcm.push([l, r])
  }
  const bytes = exportWave(bank, take, rate)
  assert.equal(bytes.byteLength, 44 + take.length * 4)
  const view = new DataView(bytes)
  assert.equal(view.getUint32(24, true), rate)
  const replay = transport(rate, () => {})
  replay.start(1, bank, take, true)
  const l = new Float32Array(128),
    r = l.slice()
  for (let block = 0; block < pcm.length; block++) {
    replay.render(l, r)
    for (let k = 0; k < 128; k++) {
      const sample = 128 * block + k
      const fade = Math.min(1, (take.length - sample) / (rate * 0.08))
      for (let channel = 0; channel < 2; channel++) {
        const expected = Math.fround(pcm[block][channel][k] * fade)
        assert(Number.isFinite(expected) && Math.abs(expected) < 0.91)
        assert.equal(channel ? r[k] : l[k], expected)
        assert.equal(view.getInt16(44 + sample * 4 + channel * 2, true), Math.round(32767 * expected) || 0)
      }
    }
  }
})

test('taking over a replay branches at the last executed command', () => {
  let branch
  const player = transport(48000, ([, event, value]) => {
    if (event === 'branch') branch = value
  })
  player.start(
    5,
    bank,
    {
      seed: 1,
      first: 2,
      tour: false,
      length: 48000,
      events: [
        [0, ['edit', 1, 5]],
        [128, ['pin', 2]],
        [400, ['build']],
      ],
    },
    true,
  )
  player.render(new Float32Array(128), new Float32Array(128))
  player.command(['off'])
  assert.equal(branch, 1)
})
test('bass and melody pairs play full phrases with finite PCM, including fractional notes', () => {
  let frame
  const hits = new Set()
  const rate = 24000
  const synth = score(rate, bank, 45, (f) => {
    frame = f
    for (const name of f.phrase) hits.add(name)
  })
  const left = new Float32Array(128),
    right = left.slice()
  synth.command(['tempo', 176])
  for (let b = 0; b < choices[1].length; b++)
    for (let song = 0; song < hooks.length; song++) {
      const patch = [(b * 7 + song) % grooves.length, b, song]
      synth.command(['remix', patch])
      if (song === 1) synth.command(['trigger', 'orbit', [73]])
      let peak = 0
      for (let i = 0; i < rate * 6; i += 128) {
        synth.audio(left, right)
        for (let j = 0; j < 128; j++) peak = Math.max(peak, Math.abs(left[j]), Math.abs(right[j]))
      }
      assert.deepEqual(frame.parts.active, patch)
      assert(peak > 0.15 && peak < 0.91, patch + ' peak ' + peak)
    }
  assert(hits.has('orbit') && hits.has('bite'))
})

test('changing one layer keeps the others, and recall switches between two combinations', () => {
  let frame
  const synth = score(32000, bank, 68, (f) => (frame = f))
  const l = new Float32Array(128),
    r = l.slice()
  function run(action) {
    if (action) synth.command(action)
    for (let i = 0; i < 49; i++) synth.audio(l, r)
    return frame.parts.active
  }
  const [beat, low, voice] = run()
  assert.deepEqual(run(['part', 0, 10]), [10, low, voice])
  assert.deepEqual(run(['part', 1, 4]), [10, 4, voice])
  assert.deepEqual(run(['part', 2, 3]), [10, 4, 3])
  assert.deepEqual(run(['remix', [4, 3, 6]]), [4, 3, 6])
  assert.deepEqual(run(['recall']), [10, 4, 3])
  assert.deepEqual(run(['recall']), [4, 3, 6])
  assert.deepEqual(run(['reset']), [beat, low, voice])
  assert.equal(frame.previous, false)
})

test('each displayed call triggers on the next sixteenth', () => {
  let frame
  const synth = score(32000, bank, 96, (f) => (frame = f))
  const l = new Float32Array(128),
    r = l.slice()
  function advance() {
    const next = frame ? frame.tick - (frame.tick % 3) + 3 : 0
    do synth.audio(l, r)
    while (!frame || frame.tick < next)
    assert.equal(frame.tick, next)
    assert(l.every(Number.isFinite) && r.every(Number.isFinite))
  }
  advance()
  for (const [id, program] of hooks.entries()) {
    synth.command(['part', 2, id])
    const calls = captureCalls(program, id)
    const shown = Array.from(program.toString().matchAll(/play\.(\w+)\(/g), (m) => m[1])
    assert.deepEqual(Object.keys(calls).sort(), shown.sort())
    for (const [name, notes] of Object.entries(calls)) {
      for (const args of notes) {
        synth.command(['trigger', name, args])
        advance()
        assert(frame.phrase.includes(name), name)
      }
    }
  }
  for (let i = 0; i < 4; i++) {
    synth.command(['hit', i])
    advance()
    assert(frame.pattern.hits & (1 << i))
  }
})

test('a tap sounds within one audio block and leaves energy and tone alone until a drag', () => {
  let frame
  const synth = score(48000, bank, 418, (f) => (frame = f))
  const l = new Float32Array(128),
    r = l.slice()
  for (let i = 0; i < 3; i++) synth.command(['mute', i])
  for (let i = 0; i < 72; i++) synth.audio(l, r)
  const { x, y } = frame
  synth.command(['on', 0.05, 0.08])
  synth.audio(l, r)
  assert(l.some((a) => Math.abs(a) > 0.002))
  for (let i = 0; i < 12; i++) synth.audio(l, r)
  assert.equal(frame.x, x)
  assert.equal(frame.y, y)
  synth.command(['move', 0.29, 0.34])
  for (let i = 0; i < 60; i++) synth.audio(l, r)
  assert(frame.x > x + 0.29 && frame.y > y + 0.29)
  synth.command(['off'])
  synth.command(['build'])
  synth.command(['cancel'])
  for (let i = 0; i < 60; i++) synth.audio(l, r)
  assert(!frame.holding && !frame.flare && !frame.pressed)
})

test('each world has a distinct kick, backbeat, hat and playable lead across bank preparation paths', () => {
  const workers = Object.assign({}, ...[...sections].reverse().map(makeBank))
  const rate = 32000
  const clear = [0, 1, 2, 3].map((row) => [0, ['transform', row, 'clear']])
  for (const action of [
    ['hit', 0],
    ['hit', 1],
    ['hit', 2],
    ['on', 0.5, 0.5],
  ]) {
    const heard = []
    for (let first = 0; first < 8; first++) {
      const events = [...clear, [0, ['mute', 2]], [0, action]]
      const take = { first, seed: 71, tour: false, events, length: 6400 }
      const audio = new Int16Array(exportWave(bank, take, rate), 44)
      assert(
        audio.some((sample) => Math.abs(sample) > 200),
        'silent ' + action + ' in world ' + first,
      )
      assert.deepEqual(audio, new Int16Array(exportWave(workers, take, rate), 44))
      for (const other of heard)
        assert.notDeepEqual(audio, other, 'duplicate ' + action + ' in world ' + first)
      heard.push(audio)
    }
  }
})

test('a set has thin and full sections, and dragging up or right keeps the band in', () => {
  const thin = new Set()
  for (let seed = 1; seed <= 24; seed++) {
    const plan = form(seed)
    plan.begin(seed % 8, 0)
    let kicks = 0,
      story = ''
    for (let bar = 0; bar < 64; bar++) {
      const scene = plan.scene(bar, false, 0.6, 0.4)
      const kick = plan.lanes(scene, bar, 0) & 1
      kicks += kick
      story += kick
      if (bar > 3) {
        assert(plan.lanes(plan.scene(bar, false, 0.9, 0.4), bar, 0) & 1)
        assert(plan.lanes(plan.scene(bar, false, 0.6, 0.9), bar, 0) & 1)
      }
    }
    assert(kicks > 40 && kicks < 60, `seed ${seed} has ${kicks} bars with a kick`)
    thin.add(story)
  }
  assert(thin.size > 4)
})

test('every written tune is distinct, suits its world and gets its turn to open a set', () => {
  const lead = [0, 1, 2, 3, 7, 4, 5, 6]
  for (let world = 0; world < 8; world++) {
    const song = tunes[lead[world]]
    assert.equal(new Set(song.map((hook) => JSON.stringify(hook.a))).size, song.length)
    for (const [i, hook] of song.entries()) {
      const rub = Math.min(...changes[world].map((loop) => friction(hook, loop)))
      assert(rub < 1.7, `tune ${i} in world ${world} clashes with every loop: ${rub}`)
    }
    const heard = new Set()
    for (let seed = 1; seed <= 200; seed++) {
      const tune = composer(seed)
      tune.begin(world, 0)
      const opening = (from) => {
        const line = []
        for (let s = 0; s < 32; s++)
          line.push(tune.listen(lead[world], from + (s >> 4), (s % 16) * 3, 0.6).lead)
        return line.join()
      }
      heard.add(opening(0))
      assert.notEqual(opening(0), opening(32))
    }
    assert.equal(heard.size, song.length)
  }
})

test('every progression is well formed, gets used, and the middle section changes it', () => {
  for (const chord of chords) {
    assert.equal(chord.length, 6)
    assert(chord[0] >= 25 && chord[0] < 40)
    for (let i = 1; i < 6; i++) assert(chord[i] > chord[i - 1])
  }
  for (let world = 0; world < 8; world++) {
    const all = changes[world].map((loop) => loop.join())
    assert.equal(new Set(all).size, all.length)
    const used = new Set()
    for (let seed = 1; seed <= 400; seed++) {
      const tune = composer(seed)
      tune.begin(world, 0)
      const [main, middle] = [0, 32].map((from) =>
        [0, 2, 4, 6].map((bar) => chords.indexOf(tune.chord(from + bar))).join(),
      )
      assert.notEqual(main, middle)
      used.add(main).add(middle)
    }
    assert.deepEqual([...used].sort(), all.sort())
  }
})

test('every written beat gets its turn, and the middle section moves to another one', () => {
  for (const [style, { name, beats }] of grooves.entries()) {
    const text = beats.map((beat) => JSON.stringify(beat.parts))
    assert.equal(new Set(text).size, beats.length, name)
    const main = (seed, bar) => drummer(seed, grooves).written(style, bar)
    const used = new Set()
    for (let seed = 1; seed <= 200; seed++) {
      used.add(main(seed, 0))
      assert.notEqual(main(seed, 0), main(seed, 32))
      assert.equal(main(seed, 0), main(seed, 48))
    }
    assert.equal(used.size, beats.length, name)
  }
})

test('bass lines stay in range, start on the root and step into the next chord', () => {
  for (const loop of changes.flat())
    for (const [i, id] of loop.entries()) {
      const chord = chords[id]
      const next = chords[loop[(i + 1) % 4]][0]
      for (const mark of '.3578b>') {
        const note = chord[0] + interval(mark, chord, next)
        assert(note >= 23 && note <= 50, `${mark} over ${id} gives ${note}`)
      }
      const step = Math.abs(chord[0] + interval('>', chord, next) - next)
      if (next !== chord[0]) assert(step === 1 || step === 2, `${id} leads in by ${step}`)
    }
  for (const { under, alone } of lines) for (const line of [...under, ...alone]) assert.equal(line[0][0], '.')
  const heard = new Set()
  for (let seed = 1; seed <= 100; seed++) {
    const tune = composer(seed)
    tune.begin(6, 0)
    heard.add(Array.from({ length: 128 }, (_, s) => tune.bass(4, s >> 4, s % 16, false)).join())
  }
  assert(heard.size > 40, heard.size + ' lines')
})
