import { dice, pick } from './chance.js'

// Builds new instruments for every visit to a world. Each is rendered at C#4 in a dark and a
// bright version, so the performer's brightness can move between them while they play.
const rate = 32000
const f = 277.18263
const { exp, tanh, abs } = Math
const wave = (cycles) => Math.sin(2 * Math.PI * cycles)

// Each maker takes `u`, a source of fixed numbers for this instrument, and the brightness.
const struck = {
  // A sine folded back on itself through a closing gate.
  folded(u, bright) {
    const depth = 0.9 + 1.4 * u(1) + 1.6 * bright
    const close = 5 + 9 * u(2)
    const lean = 0.12 * u(3)
    return (t) => {
      const gate = exp(-t * close)
      const p = wave(f * t) + lean
      return Math.sin(p * (0.9 + depth * gate) * 1.5) * exp(-t * (2.2 + 2.4 * u(4)))
    }
  },
  // Two operators. Low ratios give keys and basses, high ones give bells.
  tuned(u, bright) {
    const ratio = pick([1, 2, 3, 4, 5, 7], u(1))
    const index = (0.09 + 0.16 * u(2)) * (0.45 + bright)
    const bite = 4 + 16 * u(3)
    const beat = 1 + 0.004 * u(4)
    return (t) => {
      const m = index * (0.18 + exp(-t * bite)) * wave(ratio * f * t)
      return (wave(f * t + m) + 0.4 * wave(f * beat * t + m)) * exp(-t * (1.6 + 2 * u(5)))
    }
  },
  // Partials of a struck bar, tube or bowl.
  bar(u, bright) {
    const body = pick(
      [
        [1, 3.93, 9.2, 13.6],
        [1, 2.76, 5.4, 8.93],
        [1, 2, 4.02, 6.03],
        [1, 2.32, 4.25, 6.63],
      ],
      u(1),
    )
    const damp = 1.7 + 2.6 * u(2)
    const level = 0.12 + 0.3 * bright
    const wobble = 0.0008 + 0.003 * u(3)
    return (t) => {
      let y = (wave(f * t) + 0.5 * wave(f * (1 + wobble) * t)) * exp(-t * damp)
      for (let i = 1; i < 4; i++) y += (level / i) * wave(body[i] * f * t) * exp(-t * damp * (1 + 2.2 * i))
      return y
    }
  },
  // A burst of noise circling in a short delay.
  string(u, bright, noise) {
    const length = Math.floor(rate / f - 0.5)
    const loop = new Float32Array(length)
    const part = rate / f - length - 0.5
    const keep = 0.988 + 0.0075 * u(1)
    const soft = 0.25 + 0.5 * bright
    let burst = 0,
      last = 0,
      prev = 0
    const pickup = Math.floor(length * (0.12 + 0.3 * u(2)))
    return (t, i) => {
      const k = i % length
      const mean = (loop[k] + last) * 0.5
      last = loop[k]
      const back = mean + part * (prev - mean)
      prev = mean
      burst += soft * (noise() - burst)
      loop[k] = back * keep + (i < length ? burst : 0)
      return loop[k] - 0.6 * loop[(k + pickup) % length]
    }
  },
  // A narrow pulse behind a falling filter.
  chip(u, bright) {
    const width = 0.12 + 0.36 * u(1)
    const sweep = 7 + 16 * u(2)
    const ring = 0.28 + 0.5 * u(3)
    let low = 0,
      band = 0
    return (t) => {
      const pulse = tanh(5 * (wave(f * t) - Math.cos(Math.PI * width))) + 0.5
      const cut = 2 * Math.sin((Math.PI * (380 + (900 + 2600 * bright) * exp(-t * sweep))) / rate)
      low += cut * band
      band += cut * (pulse - low - ring * band)
      return low * exp(-t * (2.6 + 3 * u(4)))
    }
  },
}
const sustained = {
  // Five drifting saws, slightly worn.
  tape(u, bright) {
    const spread = 0.002 + 0.007 * u(1)
    const wow = 0.0006 + 0.0022 * u(2)
    const phases = [0, 0.31, 0.62, 0.17, 0.83]
    const open = 0.05 + 0.07 * u(3) + 0.24 * bright
    let a = 0,
      b = 0
    return (t) => {
      let y = 0
      for (let i = 0; i < 5; i++) {
        const step = (f / rate) * (1 + spread * (i - 2) + wow * wave((0.7 + 0.23 * i) * t))
        phases[i] = (phases[i] + step) % 1
        y += 2 * phases[i] - 1
      }
      a += open * (y - a)
      b += open * (a - b)
      return b
    }
  },
  // A pulse sung through two moving vowels.
  voice(u, bright) {
    const vowels = [
      [730, 1090],
      [570, 840],
      [300, 870],
      [530, 1840],
      [270, 2290],
    ]
    const from = pick(vowels, u(1))
    const to = pick(vowels, u(2))
    const state = [0, 0, 0, 0]
    const vibrato = 0.004 + 0.012 * u(3)
    const speed = 2 + 6 * u(4)
    return (t) => {
      const p = f * t + vibrato * wave(5.1 * t) * (1 - exp(-t * 4))
      const source = tanh(4 * wave(p) + 2) - 0.4
      const move = 1 - exp(-t * speed)
      let y = 0.5 * wave(p)
      for (let i = 0; i < 2; i++) {
        const c = 2 * Math.sin((Math.PI * (from[i] + (to[i] - from[i]) * move)) / rate)
        state[2 * i] += c * state[2 * i + 1]
        state[2 * i + 1] += c * (source - state[2 * i] - 0.16 * state[2 * i + 1])
        y += state[2 * i + 1] * (i ? 0.12 + 0.3 * bright : 0.34)
      }
      return y
    }
  },
  // Breath and a hollow, mostly odd tone.
  reed(u, bright, noise) {
    const hollow = 0.15 + 0.35 * u(1)
    const air = 0.03 + 0.09 * u(2)
    let breath = 0
    return (t) => {
      const p = f * t + 0.007 * wave((4 + 2 * u(3)) * t)
      breath += 0.18 * (noise() - breath)
      const push = 1 + 0.8 * exp(-t * 9)
      return (
        wave(p) +
        hollow * (0.4 + bright) * push * wave(3 * p) +
        0.3 * bright * wave(5 * p + 0.1 * wave(p)) +
        air * breath * (1 + 5 * exp(-t * 14))
      )
    }
  },
  // Partials that swell and fade by turns.
  glass(u, bright) {
    const partials = pick(
      [
        [1, 2, 3, 5],
        [1, 2, 4, 6],
        [1, 1.5, 3, 4],
        [1, 2.003, 2.997, 7],
      ],
      u(1),
    )
    const pace = 0.3 + 1.2 * u(2)
    return (t) => {
      let y = wave(f * t) + 0.5 * wave(f * 1.0025 * t)
      for (let i = 1; i < 4; i++)
        y +=
          ((0.2 + 0.5 * bright) / i) *
          (0.6 + 0.4 * wave(pace * (1 + 0.37 * i) * t + u(5 + i))) *
          wave(partials[i] * f * t)
      return y
    }
  },
  // Drawbars with a slow second rank.
  organ(u, bright) {
    const bars = [0.5, 1, 2, 3, 4].map((ratio, i) => [
      ratio,
      i === 1 ? 1 : u(i) * (i > 2 ? 0.2 + bright : 0.6),
    ])
    const beat = 1 + 0.002 + 0.004 * u(7)
    return (t) => {
      let y = 0
      for (const [ratio, level] of bars) y += level * (wave(ratio * f * t) + 0.6 * wave(ratio * beat * f * t))
      return tanh(0.7 * y)
    }
  },
}

function job(make, u, bright, seconds, shape) {
  const data = new Float32Array(Math.round(rate * seconds))
  let state = 1 + Math.floor(u(90) * 2147483645)
  const noise = () => {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    return state / 2147483648
  }
  const sample = make(u, bright, noise)
  let n = 0,
    levelled = 0,
    last = 0,
    dc = 0,
    peak = 0.001,
    sum = 0
  return {
    data,
    // Renders the next few samples, then goes over them again to set the level.
    // Returns how much of `count` is left for the next job.
    work(count) {
      for (; count && n < data.length; n++, count--) {
        const t = n / rate
        const raw = sample(t, n) * shape(t)
        dc = raw - last + 0.9978 * dc
        last = raw
        data[n] = dc * Math.min(1, n / 12, (seconds - t) / 0.05)
        peak = Math.max(peak, abs(data[n]))
        if (n < 16000) sum += data[n] * data[n]
      }
      // By loudness, so a thin instrument does not vanish beside a full one.
      const gain = Math.min(1 / peak, 0.3 / Math.sqrt(sum / 16000))
      for (; count && levelled < data.length; levelled++, count--) data[levelled] *= gain
      return count
    },
  }
}

export function workshop(seed, first) {
  const roll = dice(seed ^ (0x6b43 + first * 7907))
  function plan(visit) {
    const jobs = []
    function instrument(role, makers, seconds, shape, versions = [0.1, 0.9]) {
      const names = Object.keys(makers)
      // Step through the families so that two visits in a row never share one.
      const start = Math.floor(names.length * roll(role, 1))
      const stride = 1 + Math.floor((names.length - 1) * roll(role, 2))
      const name = names[(start + visit * stride) % names.length]
      const u = (i) => roll(visit, role, i, 3)
      const [dark, bright] = versions.map((b) => job(makers[name], u, b, seconds, shape))
      jobs.push(dark)
      if (bright) jobs.push(bright)
      return { name, dark: dark.data, bright: bright?.data }
    }
    const rise = 9 + 60 * roll(visit, 4)
    return {
      struck: instrument(0, struck, 2.2, () => 1),
      sustained: instrument(1, sustained, 3, (t) => (1 - exp(-t * rise)) * exp(-t * 0.45)),
      // Holds its level, so that one chord can melt into the next.
      bed: instrument(2, sustained, 5, () => 1, [0.3]),
      work(count) {
        for (const task of jobs) if (count) count = task.work(count)
        return count > 0
      },
    }
  }
  let visit = 0,
    now = plan(0),
    next = plan(1),
    ready = false
  now.work(Infinity)
  return {
    get now() {
      return now
    },
    // The following pair is made a little at a time, well ahead of when it is needed.
    work() {
      if (!ready) ready = next.work(160)
    },
    advance() {
      if (!ready) return
      now = next
      next = plan(++visit + 1)
      ready = false
    },
  }
}
