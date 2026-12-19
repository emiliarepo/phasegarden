export function meters(rate) {
  const size = 128
  const waves = new Float32Array(3 * size)
  const period = Math.round(rate / 128)
  let a = 0,
    b = 0,
    c = 0,
    index = 0,
    count = 0
  function feed(drums, bass, lead) {
    a += drums * drums
    b += bass * bass
    c += lead * lead
    if (++count < period) return
    waves[index] = Math.sqrt(a / period)
    waves[index + size] = Math.sqrt(b / period)
    waves[index + 2 * size] = Math.sqrt(c / period)
    index = (index + 1) & 127
    a = b = c = count = 0
  }
  return {
    feed,
    read() {
      return { waves: waves.slice(), index }
    },
  }
}
