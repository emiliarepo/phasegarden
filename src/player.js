import { makeBank, sections } from './audio/sounds.js'
import { transport } from './audio/transport.js'
export function makePlayer(onframe, end, fail) {
  function source(fn) {
    return URL.createObjectURL(new Blob([fn], { type: 'text/javascript' }))
  }
  const bankURL = source(BANK_WORKER)
  function prepare(section) {
    return new Promise((resolve) => {
      let worker
      function release(data) {
        worker?.terminate()
        resolve(data)
      }
      try {
        worker = new Worker(bankURL)
        worker.onmessage = (e) => release(e.data)
        worker.onerror = () => release(makeBank(section))
        worker.postMessage(section)
      } catch {
        release(makeBank(section))
      }
    })
  }
  const bank = Promise.all(sections.map(prepare)).then((parts) => {
    URL.revokeObjectURL(bankURL)
    return Object.assign({}, ...parts)
  })
  let context,
    output,
    node,
    wired,
    ready = false,
    running = false,
    silent = false,
    samples
  let take = null,
    playback = false,
    position = 0,
    seq = 0,
    queued = [],
    ended = false
  function handle([id, type, data]) {
    if (id !== seq) return
    if (type === 'frame') {
      position = data.sample
      if (!playback) take.length = position
      onframe(data)
    }
    if (type === 'branch') take.events.length = data
    if (type === 'command') take.events.push(data)
    if (type === 'end') {
      ended = true
      end()
    }
  }
  function disconnected(e) {
    seq++
    ready = false
    running = false
    node?.disconnect()
    output?.disconnect()
    context?.close().catch(() => {})
    context = output = node = wired = null
    fail(e)
  }
  async function connect(ac) {
    output = context.createGain()
    output.gain.value = 0
    output.connect(context.destination)
    if (context.audioWorklet) {
      const url = 'data:text/javascript;charset=utf-8,' + encodeURIComponent(GARDEN_WORKLET)
      try {
        await ac.audioWorklet.addModule(url)
        if (ac !== context) return
        node = new AudioWorkletNode(ac, 'garden', { numberOfInputs: 0, outputChannelCount: [2] })
        node.port.onmessage = (e) => handle(e.data)
        node.onprocessorerror = (e) => {
          if (ac === context) disconnected(e)
        }
      } catch {
        if (ac !== context) return
        node = null
      }
    }
    if (!node) {
      const t = transport(context.sampleRate, handle)
      node = context.createScriptProcessor(1024, 0, 2)
      node.onaudioprocess = (e) => {
        const out = e.outputBuffer
        for (let i = 0; i < out.length; i += 128)
          t.render(out.getChannelData(0).subarray(i, i + 128), out.getChannelData(1).subarray(i, i + 128))
      }
      node.port = { postMessage: ([k, ...args]) => t[k](...args) }
    }
    const data = await bank
    if (ac !== context) return
    samples = data
    node.connect(output)
  }
  function level() {
    if (!output) return
    const t = context.currentTime,
      g = output.gain
    g.cancelScheduledValues(t)
    g.setTargetAtTime(silent || !running ? 0 : 0.83, t, 0.004)
  }
  async function resume() {
    running = true
    const id = seq
    try {
      if (!context) {
        context = new AudioContext({ latencyHint: 'interactive' })
        wired = connect(context)
      }
      await Promise.all([context.resume(), wired])
      if (id === seq) level()
    } catch (e) {
      if (id === seq) disconnected(e)
    }
  }
  function stop() {
    running = false
    level()
    const id = seq
    setTimeout(() => {
      if (!running && context && seq === id) context.suspend().catch(() => {})
    }, 36)
  }
  async function start(first, tour, replay = false) {
    const id = ++seq
    position = 0
    playback = replay
    ended = false
    if (!replay)
      take = { seed: Math.floor(Math.random() * 2147483645) + 1, first, tour, length: 0, events: [] }
    const prepared = ready
    ready = false
    queued = []
    if (!prepared) await resume()
    if (seq !== id || !node) return
    node.port.postMessage(['start', id, samples, take, replay])
    samples = null
    ready = true
    for (let a of queued) send(...a)
    queued = []
    if (prepared) await resume()
  }
  function send(...a) {
    if (!ready) {
      queued.push(a)
      return
    }
    if (playback) {
      if (ended) return
      take = { ...take, length: position }
      playback = false
      node.port.postMessage(['command', ['off']])
      node.port.postMessage(['command', ['cancel']])
    }
    node.port.postMessage(['command', a])
  }
  async function save() {
    const url = source(SAVE_WORKER)
    let worker
    try {
      worker = new Worker(url)
      const sourceBank = await bank
      const data = await new Promise((resolve, reject) => {
        worker.onmessage = (e) => resolve(e.data)
        worker.onerror = reject
        worker.postMessage([sourceBank, take, context.sampleRate])
      })
      const wave = URL.createObjectURL(new Blob([data], { type: 'audio/wav' }))
      const link = document.createElement('a')
      link.download = 'Phase Garden ' + new Date().toISOString().slice(0, 19).replaceAll(':', '.') + '.wav'
      link.href = wave
      link.click()
      setTimeout(() => URL.revokeObjectURL(wave), 30000)
    } finally {
      URL.revokeObjectURL(url)
      worker?.terminate()
    }
  }
  return {
    start,
    send,
    resume,
    stop,
    save,
    unlock() {
      if (running && context?.state === 'suspended') context.resume().catch(disconnected)
    },
    mute(v) {
      silent = v
      level()
    },
    get duration() {
      return context ? take.length / context.sampleRate : 0
    },
    get time() {
      return context ? position / context.sampleRate : 0
    },
    get replay() {
      return playback
    },
    get ended() {
      return ended
    },
  }
}
