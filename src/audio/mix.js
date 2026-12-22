export function createMix(rate, B, tapeL, tapeR) {
  const toneFilter = 1 - Math.exp((-2 * Math.PI * 765) / rate)
  const airFilter = 1 - Math.exp((-2 * Math.PI * 3400) / rate)
  const mask = tapeL.length - 1
  const clamp = (x) => Math.min(1, Math.max(0, x))
  const delayL = new Float32Array(rate),
    delayR = new Float32Array(rate)
  let beatSamples = B * rate
  function tap(delay, position) {
    if (position < 0) position += rate
    const index = Math.floor(position)
    const next = index + 1 === rate ? 0 : index + 1
    return delay[index] + (position - index) * (delay[next] - delay[index])
  }
  const line = (t) => new Float32Array(Math.round(t * rate))
  const a = line(0.101729),
    b = line(0.071257),
    c = line(0.087739),
    d = line(0.056473),
    m = line(0.02512),
    h = line(0.014561)
  let A = 0,
    C = 0,
    D = 0,
    F = 0,
    E = 0,
    H = 0,
    head = 0,
    v1 = 0,
    v2 = 0,
    v3 = 0,
    v4 = 0,
    lastL = 0,
    lastR = 0,
    dcL = 0,
    dcR = 0,
    lpL = 0,
    lpR = 0
  let gateLP = 0,
    grip = 0,
    peak = 0,
    bodyL = 0,
    bodyR = 0,
    airL = 0,
    airR = 0,
    lowL = 0,
    lowR = 0,
    heldL = 0,
    heldR = 0
  const w = 1 / rate
  return function write(l, r, i, sample, left, right, wetL, wetR, x, y, gate, pump, fx, hush, beat) {
    beatSamples += (beat * rate - beatSamples) * w * 7.2
    const echoL = tap(delayL, head - beatSamples * 0.75),
      echoR = tap(delayR, head - beatSamples * 1.25)
    lpL += 0.274 * (wetL + echoR * 0.38 - lpL)
    lpR += 0.265 * (wetR + echoL * 0.39 - lpR)
    delayL[head] = lpL
    delayR[head] = lpR
    if (++head === rate) head = 0
    const amt = 0.327 + 0.095 * x
    wetL += echoL * amt
    wetR += echoR * amt
    const midL = m[E] - 0.62 * wetL,
      midR = h[H] - 0.62 * wetR
    m[E] = wetL + 0.62 * midL
    h[H] = wetR + 0.62 * midR
    if (++E === m.length) E = 0
    if (++H === h.length) H = 0
    v1 += 0.48 * (a[A] - v1)
    v2 += 0.53 * (b[C] - v2)
    v3 += 0.47 * (c[D] - v3)
    v4 += 0.54 * (d[F] - v4)
    a[A] = (v1 + v2 - v3 - v4) * 0.421 + midL
    b[C] = (v1 - v2 + v3 - v4) * 0.421 + midR
    c[D] = (v1 - v2 - v3 + v4) * 0.421 - midL
    d[F] = (v1 + v2 + v3 + v4) * 0.421 + midR
    if (++A === a.length) A = 0
    if (++C === b.length) C = 0
    if (++D === c.length) D = 0
    if (++F === d.length) F = 0
    const room = (0.289 + 0.083 * (1 - y)) * (0.62 + gate * 0.38) * pump
    left += echoL * amt * pump + (v1 - v2 + v3) * room
    right += echoR * amt * pump + (v2 - v4 + v1) * room
    const at = sample & mask
    tapeL[at] = Math.tanh(left)
    tapeR[at] = Math.tanh(right)
    const amount = clamp(x * 1.36 - 0.61),
      tone = 0.048 + 0.76 * clamp(x * 1.69) + 0.155 * y * y
    lowL += tone * (left - lowL)
    lowR += tone * (right - lowR)
    if (sample % Math.max(1, Math.floor(amount * 4.85)) === 0) {
      heldL = left
      heldR = right
    }
    grip += ((fx ? 0.28 : amount * 0.042) - grip) * 174 * w
    left = lowL + grip * (heldL - lowL)
    right = lowR + grip * (heldR - lowR)
    bodyL += toneFilter * (left - bodyL)
    bodyR += toneFilter * (right - bodyR)
    airL += airFilter * (left - airL)
    airR += airFilter * (right - airR)
    left = 0.92 * left + 0.95 * (left - bodyL) + (0.15 + 0.5 * x) * (left - airL)
    right = 0.92 * right + 0.95 * (right - bodyR) + (0.15 + 0.5 * x) * (right - airR)
    dcL = left - lastL + dcL * 0.998
    dcR = right - lastR + dcR * 0.998
    lastL = left
    lastR = right
    const pre = 1.22
    const level = Math.max(Math.abs(dcL), Math.abs(dcR))
    peak = Math.max(level, peak - peak * 7 * w)
    const comp = pre / (1 + Math.max(0, peak - 0.7) * 0.5)

    gateLP += (hush - gateLP) * 404 * w
    let L = 0.9 * Math.tanh(dcL * comp) * gateLP,
      R = 0.9 * Math.tanh(dcR * comp) * gateLP
    l[i] = L
    r[i] = R
    return (L + R) * 0.5
  }
}
