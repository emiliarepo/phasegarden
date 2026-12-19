import { instruments } from './instruments.js'
import { drumHeads } from './kits.js'
import { surfaces } from './surfaces.js'
import { makeMaterials } from './material.js'
import { pressings } from './pressings.js'

export const sections = ['rhythm', 'keys', 'texture']

export function makeBank(section) {
  if (!section) return Object.assign({}, ...sections.map(makeBank))
  const hz = 32000,
    tau = Math.PI * 2,
    b = {}
  let seed = 193347 + sections.indexOf(section) * 18787
  function noise() {
    seed ^= seed << 13
    seed ^= seed >>> 17
    seed ^= seed << 5
    return seed / 2147483648
  }
  const sin = (f) => Math.sin(f * tau),
    exp = Math.exp,
    soft = Math.tanh
  function sound(key, len, sample, tail = 0.018) {
    const a = new Float32Array(Math.round(hz * len))
    let last = 0,
      dc = 0,
      peak = 0.001
    for (let i = 0; i < a.length; i++) {
      const t = i / hz,
        raw = sample(t, i)
      dc = raw - last + 0.9978 * dc
      last = raw
      a[i] = dc * Math.min(1, (len - t) / tail, i / 6)
      peak = Math.max(peak, Math.abs(a[i]))
    }
    for (let i = 0; i < a.length; i++) a[i] /= peak
    b[key] = a
    return a
  }
  function body(name, base, tone, decay) {
    let n = 0
    sound(name, 0.57, (t) => {
      const phase = base * t + 1.86 * (1 - exp(-t * 48)) + 0.49 * (1 - exp(-t * 385))
      n += 0.61 * (noise() - n)
      const core = sin(phase + 0.046 * sin(phase * 2)) * exp(-decay * t)
      const thwack = sin(phase * 2.83) * exp(-t * 68) + n * exp(-t * 262)
      return soft(1.48 * core + tone * thwack + 0.22 * sin(phase * 1.35) * exp(-26 * t))
    })
  }
  function resonator(f, r) {
    let a = 0,
      c = 0
    const k = 2 * r * Math.cos((tau * f) / hz)
    return (x) => {
      let d = k * a - r * r * c + x
      c = a
      a = d
      return a - c
    }
  }

  if (section === 'texture') surfaces(sound, noise, hz)
  if (section === 'rhythm') {
    body('foot', 61, 0.84, 13)
    sound(
      'twoStepKick',
      0.49,
      (t) => {
        const phase = 39.35 * t + 1.71 * (1 - exp(-t * 56)) + 0.41 * (1 - exp(-t * 443))
        const membrane = sin(phase) + 0.284 * sin(2 * phase + 0.046) + 0.153 * sin(phase * 3 + 0.17)
        const knock =
          0.63 * sin(phase * 3.84) * exp(-t * 87) +
          0.34 * noise() * exp(-t * 361) +
          0.11 * sin(phase * 8.46) * exp(-t * 108)
        return soft(1.44 * membrane * exp(-t * 6.8) + knock) * exp(-t * 1.07)
      },
      0.073,
    )
    {
      const comb = new Float32Array(116)
      let lp = 0
      sound('bubble', 0.69, (t, i) => {
        const phase = 277.18 * t - 1.31 * (1 - exp(-53 * t))
        const tongue = sin(phase + 0.32 * exp(-29 * t) * sin(2.36 * phase))
        const value = comb[i % 116] * 0.72 + tongue * exp(-18 * t)
        comb[i % 116] = value
        lp += 0.31 * (value - lp)
        return soft(lp * 0.82) * exp(-4.11 * t)
      })
      let last = 0
      sound('vapor', 1.8, (t) => {
        const phase = t * 277.183 + 0.11 * sin(1.7 * t)
        const breath = noise()
        last += 0.09 * (breath - last)
        return (
          (sin(phase) + 0.44 * sin(phase * 1.998) + 0.29 * sin(phase * 1.005) + last * 0.6) *
          exp(-3.21 * t) *
          (1 - exp(-112 * t))
        )
      })
    }
    function wires(key, f, tight, wood) {
      const mids = resonator(1512, 0.951),
        top = resonator(5160, 0.956),
        metal = resonator(3257, 0.99)
      let low = 0,
        dull = 0
      sound(key, 0.42, (t) => {
        let n = noise()
        low += 0.35 * (n - low)
        dull += 0.89 * (n - dull)
        let buzz = 0.31 * mids(n) + 0.33 * top(n) + 0.13 * metal(n) + 0.76 * (dull - low)
        let p = f * t + 0.44 * (1 - exp(-125 * t))
        let stick =
          sin(p) * exp(-24 * t) + 0.47 * sin(p * 1.62) * exp(-35 * t) + 0.32 * sin(p * 3.93) * exp(-81 * t)
        return soft(
          1.5 * stick +
            (0.42 * exp(-t * tight) + 0.65 * exp(-t * 140)) * buzz * wood +
            1.04 * n * exp(-t * 370),
        )
      })
    }
    wires('snap', 181, 16, 1.3)
    wires('skin', 222, 23, 1.04)
    {
      let lp = 0
      const mid = resonator(1280, 0.92)
      sound('hands', 0.4, (t) => {
        let n = noise()
        lp += 0.31 * (n - lp)
        return (
          (0.46 * mid(n) + 0.6 * lp) *
          ((t < 0.034 ? 0.98 * exp(-(t % 0.0115) * 210) : 0) + 0.37 * exp(-Math.max(0, t - 0.034) * 16))
        )
      })
    }
    for (const [name, decay, col] of [
      ['sand', 65, 1],
      ['splash', 10, 0.9],
      ['zip', 26, 1.46],
    ]) {
      let prev = 0,
        air = 0
      const metal = [4124, 5211, 6185, 8341, 10652, 12132].map((h) => resonator(h * col, 0.975))
      sound(
        name,
        3.8 / decay,
        (t) => {
          let n = noise(),
            x = n - prev
          prev = n
          for (let j = 0; j < metal.length; j++) x += 0.083 * metal[j](n)
          air += 0.58 * (x - air)
          return (
            (x - air + 0.28 * sin(5870 * t * col) * sin(3294 * t)) *
            exp(-t * decay) *
            (0.82 + 0.18 * sin(117 * t))
          )
        },
        0.009,
      )
    }
    {
      let air = 0,
        hiss = 0
      const band = resonator(855, 0.968)
      sound('breath', 2.1, (t) => {
        let n = noise()
        air += 0.1 * (n - air)
        hiss += 0.9 * (n - hiss)
        return (air + 0.17 * band(n) + 0.28 * (n - hiss)) * Math.sin((Math.PI * t) / 2.1) ** 1.5
      })
    }
    const step = (hz * 60) / 144 / 4
    for (let loop = 0; loop < 2; loop++) {
      const tape = new Float32Array(Math.ceil(step * 17))
      function hit(index, key, volume, pitch) {
        let a = b[key],
          i = Math.floor((index + (index % 2 ? 0.052 : 0)) * step)
        for (let j = 0; j < a.length && i < tape.length; j += pitch) tape[i++] += a[Math.floor(j)] * volume
      }
      for (let i = 0; i < 16; i++) {
        let weight = [1, 0.26, 0.6, 0.34, 0.7, 0.35, 0.85, 0.3, 1, 0.26, 0.5, 0.68, 0.45, 0.32, 0.94, 0.33][i]
        hit(i, i == 6 || i == 14 ? 'splash' : 'sand', 0.33 * weight, 0.7 + noise() * 0.08)
      }
      for (let i of loop ? [0, 3, 7, 10, 14] : [0, 2, 6, 9, 10])
        hit(i, 'foot', i % 3 ? 0.68 : 0.88, 1 + noise() * 0.066)
      for (let i of loop ? [4, 9, 12, 15] : [4, 7, 11, 12, 15])
        hit(i, 'skin', i % 4 ? 0.26 : 0.95, i % 4 ? 0.94 : 1.04)
      let lp = 0,
        hp = 0
      sound('loop' + loop, (17 * step) / hz, (t, i) => {
        let x = tape[i] + 0.19 * (tape[i - 503] || 0) + 0.09 * (tape[i - 807] || 0)
        hp += 0.035 * (x - hp)
        lp += 0.56 * (soft((x - hp) * 2.65) - lp)
        return lp
      })
    }

    {
      const bLen = (hz * 60) / 164 / 4
      const drum = new Float32Array(Math.ceil(bLen * 34))
      for (let i = 0; i < 32; i++) {
        const d = (name, amp, rate, lag = 0) => {
          const wav = b[name]
          let n = Math.round(bLen * i + hz * lag)
          for (let j = 0; j < wav.length - 1 && n < drum.length; j += rate) {
            const k = Math.floor(j)
            drum[n++] += amp * (wav[k] + (wav[k + 1] - wav[k]) * (j - k))
          }
        }
        if ([0, 2, 10, 11, 16, 19, 25, 26].includes(i)) d('foot', i % 2 ? 0.62 : 0.87, 0.87)
        if ([4, 12, 20, 30].includes(i)) {
          d('skin', 0.72, 0.93, 0.002)
          d('snap', 0.61, 1.27, 0.005)
          d('hands', 0.24, 1.45, 0.009)
        } else if ([7, 9, 13, 15, 21, 23, 27, 28].includes(i))
          d('skin', 0.226 + (i % 3) * 0.06, 0.82 + 0.13 * noise(), 0.003)
        d(
          i % 8 === 2 || i === 30 ? 'splash' : 'sand',
          i % 2 ? 0.12 : 0.22,
          0.69 + noise() * 0.084,
          i % 2 ? 0.0033 : 0,
        )
      }
      let h = 0,
        l = 0,
        flutter = 0
      sound('rush', (34 * bLen) / hz, (t, i) => {
        const s = drum[i] + 0.23 * (drum[i - 347] || 0) - 0.14 * (drum[i - 531] || 0)
        h += 0.022 * (s - h)
        const tape = soft((s - h * 0.76 + 0.014 * noise()) * 3.1)
        l += 0.68 * (tape - l)
        flutter += 0.33 * (l - flutter)
        return l + 0.22 * (l - flutter)
      })
    }
    body('floor', 85, 0.68, 5.57)
    makeMaterials(sound, noise, hz)
    pressings(sound, noise, hz)
  }
  if (section === 'keys') {
    {
      const f = 277.18263
      let low = 0
      sound(
        'felt',
        4.2,
        (t) => {
          let p = f * t
          low += 0.07 * (noise() - low)
          const key = (sin(p + 0.084 * exp(-t * 18) * sin(p * 3)) + 0.74 * sin(p * 1.00183)) * 0.5
          const wood =
            (0.32 * sin(p * 2.002) + 0.085 * sin(p * 4.011)) * exp(-1.35 * t) +
            0.18 * sin(p * 3.003) * exp(-3.2 * t)
          const hammer = (0.29 * sin(p * 7.143) + 0.35 * low) * exp(-47 * t)
          return (key + wood + hammer) * exp(-1.06 * t) * Math.min(1, t * 900)
        },
        0.27,
      )
    }
    for (let mode = 0; mode < 3; mode++) {
      const f = 138.591315
      const a = mode === 0 ? 810 : mode === 1 ? 415 : 1030,
        e = mode === 0 ? 1230 : mode === 1 ? 1900 : 2400
      let p = 0,
        lp = 0,
        air = 0
      let throat = resonator(a, 0.975),
        nose = resonator(e, 0.983)
      sound(
        ['hush', 'choir', 'bow'][mode],
        6,
        (t) => {
          p += (f / hz) * (1 + 0.0033 * sin(4.79 * t) + 0.0023 * sin(3.21 * t) - 0.021 * exp(-t * 30))
          air += 0.19 * (noise() - air)
          let x = 0
          for (let j = -2; j <= 2; j++) {
            let q = p * (1 + j * 0.0036) + sin(0.141 * t * (3 + j) + j * 0.17) * 0.098 + j * 0.31
            x += q - Math.floor(q) - 0.5
          }
          x += air * 0.19
          lp += (mode === 2 ? 0.32 : 0.126) * (x - lp)
          return (
            (lp + 0.24 * sin(p) + (0.034 + 0.023 * mode) * throat(x) + 0.013 * nose(x)) *
            (0.8 + 0.18 * sin(0.71 * t + 0.02)) *
            Math.min(1, t * 31)
          )
        },
        0.5,
      )
    }
    for (let mode = 0; mode < 3; mode++) {
      let throat = 0,
        breath = 0
      const bands =
        mode === 0
          ? [
              [759, 1251, 2610],
              [313, 2217, 2812],
            ]
          : mode === 1
            ? [
                [282, 821, 2269],
                [691, 1128, 2549],
              ]
            : [
                [421, 2190, 3087],
                [314, 901, 2410],
              ]
      let vowel = bands.flat().map((f, i) => resonator(f, [0.989, 0.986, 0.972][i % 3]))
      sound(
        'mouth' + mode,
        1.49,
        (t) => {
          const air = noise()
          breath += 0.3 * (air - breath)
          const glide =
            (mode === 0 ? -0.92 : mode === 1 ? 0.79 : -2.04) * exp(-25 * t) +
            0.073 * sin(5.87 * t) * Math.min(1, t * 3)
          throat += (277.18 / hz) * 2 ** (glide / 12)
          const g = throat % 1
          const pulse = (g < 0.67 ? (1 - Math.cos(g * 9.38)) * 0.5 : 0) ** 1.62
          const h =
            (pulse - 0.203 + breath * 0.117 + air * (0.01 + 0.21 * exp(-38 * t))) * Math.min(1, t * 36)
          let s = 0
          const u = Math.min(1, t * (mode === 0 ? 1.39 : 2.55)) ** 1.53
          for (let j = 0; j < 6; j++) s += vowel[j](h) * [0.068, 0.046, 0.023][j % 3] * (j < 3 ? 1 - u : u)
          return soft(0.82 * s + 0.15 * sin(throat) + 0.064 * breath)
        },
        0.29,
      )
    }
    {
      let last = 0,
        speed = 0
      const wire = resonator(2259, 0.991),
        pot = resonator(612, 0.994)
      sound('latch', 0.38, (t) => {
        let old = last
        speed += (25 + 191 * exp(-14 * t)) / hz
        last = noise() * (speed % 1 < 0.086 ? 1 : 0.027)
        const ping = wire(last - old) * 0.51 + pot(last - old) * 0.6
        return soft(1.34 * (last + ping)) * exp(-6 * t)
      })
      let phase = 0,
        tight = 0
      sound('suction', 0.53, (t) => {
        phase += (97 + 1780 * exp(-178 * t) + 925 * (1 - exp(-4.4 * t)) ** 3) / hz
        const chirp = sin(phase + 0.24 * sin(phase * 1.52) * exp(-14 * t))
        tight += 0.23 * (noise() - tight)
        return soft(2.61 * chirp + tight * 0.41) * exp(-6.3 * t)
      })
    }
    {
      const comb = new Float32Array(921)
      const reed = resonator(1290, 0.962),
        horn = resonator(789, 0.98)
      let p = 0,
        lp = 0,
        rumble = 0
      sound(
        'wire',
        3,
        (t, i) => {
          const pick = 0.7 * exp(-47 * t),
            x = noise()
          p += (138.5913 * (1 + 0.003 * sin(5.5 * t) - 0.07 * exp(-82 * t))) / hz
          const w =
            sin(p + 0.113 * sin(2 * p)) +
            sin(p * 1.0043) +
            0.48 * sin(p * 3.01) +
            0.57 * sin(p * 1.498) +
            pick * x
          rumble += 0.043 * (w - rumble)
          let rough = soft((w - 0.73 * rumble) * 2.21)
          let amp = 0.34 * rough + 0.11 * reed(rough) + 0.088 * horn(rough) + 0.23 * comb[i % 921]
          comb[i % 921] = amp
          lp += 0.31 * (amp - lp)
          return lp * Math.min(1, t * 82) * exp(-t * 0.73)
        },
        0.45,
      )
    }
    {
      const f = 277.18263
      const drop = new Float32Array(347)
      let p = 0,
        air = 0
      sound(
        'lead1',
        1.98,
        (t, i) => {
          p += (f / hz) * (1 - 0.18 * exp(-47 * t) + 0.005 * sin(4.66 * t))
          const q = sin(p * 0.5) * 0.11 + sin(p + 0.125 * sin(2 * p) * exp(-8 * t))
          const grain = i % 8000
          const s = b.mouth1[29836 - grain] * sin(grain / 16000) ** 2
          const v = q * 0.68 + 0.51 * s + 0.27 * drop[i % 347]
          drop[i % 347] = v
          air += 0.39 * (v - air)
          return air * exp(-1.68 * t)
        },
        0.22,
      )
      const cloud = new Float32Array(1361)
      sound(
        'lead3',
        1.45,
        (t, i) => {
          const vow = b.mouth0[i] * 0.66 + b.mouth2[Math.floor(i * 0.993)] * 0.83
          const opening = 1 - exp(-18 * t)
          const phase = t * f + 0.13 * exp(-44 * t) + 0.033 * sin(5.24 * t)
          const wing = sin(phase) + sin(phase * 1.006 + 0.18) + 0.38 * sin(phase * 2.013)
          const w = soft(vow * 1.36 + wing * (0.18 + 0.13 * opening)) + 0.23 * cloud[i % 1361]
          cloud[i % 1361] = w
          return w * exp(-1.76 * t)
        },
        0.21,
      )
    }
    {
      let s = 0
      const comb = new Float32Array(181)
      sound('rubber', 0.32, (t, i) => {
        s += (84 + 512 * exp(-41 * t) + 97 * sin(3.06 * t)) / hz
        const y =
          soft(1.33 * sin(s + 0.47 * sin(s * 1.454) * exp(-17 * t)) + 0.29 * noise() * exp(-76 * t)) +
          0.46 * comb[i % 181]
        comb[i % 181] = y
        return y * exp(-14.6 * t)
      })
      let last = 0
      const hush = resonator(2619, 0.966)
      sound('kiss', 0.28, (t) => {
        const v = noise(),
          z = v - last
        last = v
        return (
          (0.46 * hush(z) + v * 0.41) *
          (0.27 * exp(-29 * t) +
            0.85 * exp(-133 * (t % 0.009) - 42 * t) +
            0.21 * exp(-630 * (t - 0.056) ** 2))
        )
      })
    }
    {
      for (let j = 0; j < 3; j++) {
        let a = 0,
          b = 0,
          c = 0,
          d = 0,
          p = 0
        sound(
          ['acid', 'open', 'lead6'][j],
          1.22,
          (t) => {
            const decay = exp(-t * [17, 9, 5][j])
            const cut = [136, 176, 659][j] + [1293, 2910, 3578][j] * decay
            const k = 1 - exp((-tau * cut) / hz)
            const v = 1 - (j === 0 ? 0.054 : 0.185) * exp(-t * 45)
            p += ((j === 2 ? 277.18263 : 69.29566) * v) / hz
            const raw = (p % 1) - 0.5 + 0.21 * sin(p * 0.5) + 0.07 * sin(2 * p)
            const input = soft(raw * 0.97 - 3.98 * d)
            a += k * (input - a)
            b += k * (a - b)
            c += k * (b - c)
            d += k * (c - d)
            return soft(4.57 * (d + 0.064 * raw + 0.068 * sin(p))) * exp(-t * [6.4, 4.2, 2.4][j])
          },
          0.13,
        )
      }
    }
    {
      const driver = resonator(881, 0.956),
        wood = resonator(412, 0.966)
      const cabin = new Float32Array(2527)
      let a = 0,
        z = 0,
        p = 0
      sound(
        'lead7',
        4.31,
        (t, i) => {
          p += (277.18263 / hz) * (1 + 0.009 * sin(t * 0.57) + 0.004 * sin(t * 3.47) - 0.069 * exp(-23 * t))
          const guitar = sin(p) + 0.58 * sin(p * 0.995) + 0.59 * sin(p * 2.003) + 0.31 * sin(3.005 * p)
          const pickup = guitar + noise() * (0.37 * exp(-39 * t) + 0.014) + 0.25 * sin(p * 1.5)
          const amp = soft(2.54 * pickup * (0.85 + 0.18 * sin(t * 1.17)))
          a += 0.21 * (amp + 0.18 * wood(amp) + 0.048 * driver(amp) - a)
          const w = a + 0.28 * cabin[i % 2527]
          cabin[i % 2527] = w
          z += 0.018 * (w - z)
          return (w - 0.57 * z) * exp(-0.68 * t)
        },
        0.51,
      )
      let lo = 0,
        hi = 0
      sound(
        'snow',
        3.08,
        (t, i) => {
          const air = noise()
          lo += 0.061 * (air - lo)
          hi += 0.37 * (air - hi)
          const s = b.bow[Math.floor(12002 + i * 1.009)] + b.hush[Math.floor(i * 0.993 + 28820)]
          return (0.54 * s + lo * 0.38 + 0.063 * hi) * (0.69 + 0.26 * sin(t * 0.385 - 0.12))
        },
        0.4,
      )
    }
  }
  if (section === 'rhythm') drumHeads(sound, noise, resonator)
  if (section === 'texture') instruments(sound, noise, hz, resonator)
  return b
}
