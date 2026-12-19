import test from 'node:test'
import assert from 'node:assert/strict'
import { sequencer, grooves } from '../src/audio/pattern.js'
import { captureCalls } from '../src/audio/calls.js'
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
  for (let i = 0; i < grooves.length; i++) {
    const seq = sequencer(19)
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

const bank = makeBank()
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
    const calls = captureCalls(program)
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
