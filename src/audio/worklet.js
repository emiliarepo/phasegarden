import { transport } from './transport.js'
class Garden extends AudioWorkletProcessor {
  constructor() {
    super()
    this.t = transport(sampleRate, (msg) => this.port.postMessage(msg))
    this.port.onmessage = (e) => {
      let [fn, ...args] = e.data
      this.t[fn](...args)
    }
  }
  process(inputs, outputs) {
    this.t.render(outputs[0][0], outputs[0][1])
    return true
  }
}
registerProcessor('garden', Garden)
