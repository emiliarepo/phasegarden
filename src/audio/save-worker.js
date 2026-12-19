import { exportWave } from './wave.js'
onmessage = (e) => {
  let buf = exportWave(...e.data)
  postMessage(buf, [buf])
}
