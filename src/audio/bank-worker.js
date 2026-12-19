import { makeBank } from './sounds.js'
self.onmessage = ({ data }) => {
  const bank = makeBank(data)
  postMessage(
    bank,
    Object.values(bank).map((samples) => samples.buffer),
  )
}
