import { transport } from './transport.js'
export function exportWave(bank, take, rate) {
  const n = take.length,
    buf = new ArrayBuffer(44 + n * 4),
    view = new DataView(buf)
  function s(i, t) {
    for (let j = 0; j < t.length; j++) view.setUint8(i + j, t.charCodeAt(j))
  }
  function n32(i, v) {
    view.setUint32(i, v, true)
  }
  function n16(i, v) {
    view.setInt16(i, v, true)
  }
  s(0, 'RIFF')
  n32(4, 36 + n * 4)
  s(8, 'WAVEfmt ')
  n32(16, 16)
  n16(20, 1)
  n16(22, 2)
  n32(24, rate)
  n32(28, rate * 4)
  n16(32, 4)
  n16(34, 16)
  s(36, 'data')
  n32(40, n * 4)
  const replay = transport(rate, null)
  replay.start(0, bank, take, true)
  const l = new Float32Array(128),
    r = new Float32Array(128)
  for (let i = 0; i < n; i += 128) {
    replay.render(l, r)
    for (let j = 0; j < 128 && j + i < n; j++) {
      const v = 32767
      n16(44 + (i + j) * 4, Math.round(l[j] * v))
      n16(46 + (i + j) * 4, Math.round(r[j] * v))
    }
  }
  return buf
}
