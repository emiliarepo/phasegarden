import { makeBank } from '../src/audio/sounds.js'
import { score } from '../src/audio/score.js'
import { exportWave } from '../src/audio/wave.js'
import { writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname + '/..')
mkdirSync('proof', { recursive: true })
const bank = makeBank()
const sampleRate = 48000,
  seed = 45038117
const take = {
  seed,
  first: 0,
  tour: true,
  length: sampleRate * 116,
  events: [
    [10.86, 'on', 0.34, 0.73],
    [11.01, 'off'],
    [11.21, 'on', 0.62, 0.65],
    [11.32, 'off'],
    [26.34, 'xy', 0.45, 0.64],
    [50.81, 'on', 0.31, 0.53],
    [50.96, 'off'],
    [51.47, 'on', 0.58, 0.64],
    [51.65, 'off'],
    [52.06, 'on', 0.78, 0.71],
    [52.17, 'off'],
    [100.58, 'xy', 0.37, 0.78],
    [111.92, 'xy', 0.14, 0.28],
    [113.68, 'xy', 0.09, 0.064],
  ].map(([t, ...action]) => [Math.round((t * sampleRate) / 128) * 128, action]),
}
writeFileSync('First light.wav', new Uint8Array(exportWave(bank, take, sampleRate)))
if (!process.argv.includes('--long')) process.exit()
const rate = 32000
const runs = []
let run,
  prior = -1,
  lastCut = false,
  maxVoices = 0,
  repeat = false,
  prev = 0
const synth = score(
  rate,
  bank,
  seed,
  (frame) => {
    if (frame.world !== prior) {
      if (frame.world === 0 && prior === 7) {
        repeat = true
        return
      }
      run = {
        world: frame.world,
        time: frame.sample / rate,
        peak: 0,
        delta: 0,
        energy: 0,
        levels: 0,
        count: 0,
        grooves: [],
        bass: [],
        songs: [],
        breaks: [],
        lead: false,
        build: false,
        drop: false,
      }
      runs.push(run)
      prior = frame.world
    }
    const id = frame.pattern.active
    if (!run.grooves.includes(id)) run.grooves.push(id)
    if (!run.bass.includes(frame.parts.active[1])) run.bass.push(frame.parts.active[1])
    if (!run.songs.includes(frame.parts.active[2])) run.songs.push(frame.parts.active[2])
    if (!lastCut && frame.cut) run.breaks.push(frame.cutName)
    lastCut = frame.cut > 0
    run.lead ||= frame.lead > 0.5
    run.build ||= frame.autoRise
    run.drop ||= frame.flare > 0.85
  },
  0,
  true,
)
const l = new Float32Array(128),
  r = l.slice()
while (!repeat) {
  assert(synth.sample < rate * 1080)
  synth.audio(l, r)
  maxVoices = Math.max(maxVoices, synth.count)
  for (let i = 0; i < 128; i++) {
    const a = l[i],
      b = r[i]
    run.peak = Math.max(run.peak, Math.abs(a), Math.abs(b))
    run.delta = Math.max(run.delta, Math.abs(a - prev))
    prev = a
    run.energy += a * a + b * b
    run.levels += (a - b) ** 2
  }
  run.count += 128
}
for (const row of runs) {
  row.rms = 10 * Math.log10(row.energy / (2 * row.count))
  row.width = Math.sqrt(row.levels / row.energy)
  assert(Number.isFinite(row.rms))
  assert.equal(row.songs.length, 1)
  assert.equal(row.bass.length, 1)
  assert(row.peak < 0.91 && row.peak > 0.16)
  assert(row.rms < -5 && row.rms > -34)
  assert(row.width > 0.02)
  console.log(
    row.world,
    row.time.toFixed(2),
    row.peak.toFixed(2),
    row.rms.toFixed(2),
    row.grooves,
    row.breaks,
    row.lead,
    row.build,
    row.drop,
  )
}
assert.equal(runs.length, 8)
writeFileSync(
  'proof/tour.json',
  JSON.stringify({ seed, maxVoices, duration: synth.sample / rate, runs }, null, 2),
)
