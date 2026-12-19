import { score } from './score.js'
export function transport(rate, send) {
  let events = [],
    until = 0,
    synth,
    base,
    index = 0,
    num = 0,
    playing = false
  function start(id, b, data, replay) {
    num = id
    base = b || base
    playing = true
    index = 0
    events = replay ? data.events : []
    until = replay ? data.length : 0
    synth = score(
      rate,
      base,
      data.seed,
      send ? (frame) => send([num, 'frame', frame]) : null,
      data.first,
      data.tour,
    )
  }
  function command(a) {
    if (!synth) return
    if (until) send([num, 'branch', index])
    until = 0
    events = []
    send([num, 'command', [synth.sample, a]])
    synth.command(a)
  }
  function render(l, r) {
    if (!playing) return
    while (index < events.length && events[index][0] <= synth.sample) synth.command(events[index++][1])
    synth.audio(l, r)
    if (until && synth.sample > until - rate * 0.08) {
      for (let i = 0; i < l.length; i++) {
        const fade = Math.min(1, Math.max(0, (until - synth.sample + l.length - i) / (rate * 0.08)))
        l[i] *= fade
        r[i] *= fade
      }
      if (synth.sample >= until) {
        playing = false
        send?.([num, 'end'])
      }
    }
  }
  return { start, command, render }
}
