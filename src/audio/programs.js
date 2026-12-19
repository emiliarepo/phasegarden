export function pulse(hits, kit) {
  if (hits & 1) kit.kick()
  if (hits & 2) kit.snare()
  if (hits & 4) kit.hat()
  if (hits & 8) kit.bass()
}

export function silk(t, bar, play) {
  const turn = bar % 4
  const phase = turn * 48 + t
  const late = bar % 16 >= 8
  if (!phase) play.suspend(late ? 49 : 54)
  if (phase < 90 && phase % 18 === 9) play.thread(phase, 18)
  if (late && phase > 100 && phase % 19 === 9) play.shadow(phase, 19)
  if (t === 6 && !late) play.fold(turn < 3 ? 54 : 49, 1)
  if (phase === 111 && !late) play.reed(61)
  if (phase === 129) play.halo(late ? 61 : 64)
  if (phase === 177 && bar % 8 === 7) play.wake(56)
}

export function ripple(t, bar, play) {
  const phase = bar * 48 + t
  const i = Math.floor(phase / 10)
  const line = [61, 61, 54, 68, 61, 64, 54]
  if (phase % 10 === 0 && i % 7 < 5) play.pluck(line[i % 7])
  if (phase % 70 === 56 && bar % 4 > 1) play.orbit(73)
  if (t === 30 && bar % 4 === 1) play.tide(3)
  if (t === 16 && !(bar % 2)) play.current(5)
  if (!t && bar % 8 === 6) play.cloud()
}

export function rust(t, bar, play) {
  const step = (bar * 48 + t) % 35
  if (!step) play.press(0, 0.6)
  if (step === 9 && bar % 4 === 3) play.chip(1)
  if (t === 9 && bar % 4 < 2) play.corona(2)
  if (step === 12 && bar % 4 === 1) play.shard()
  if (step === 19 && bar % 4 === 3) play.drag(3)
  if (step === 27 && bar % 4 === 0) play.snap(2)
  if (t === 24 && bar % 4 === 3) play.current(5)
  if (t === 32 && bar % 4 === 2) play.scuff(0.75)
}

export function choir(t, bar, play) {
  const end = bar % 4 === 3
  if (!t && bar % 2 === 0) play.chorus(6)
  if (t === 6 && bar % 4 === 1) play.swell(5)
  if (t === 28 && end) play.inhale()
  if (t === 32 && bar % 8 === 5) play.split(2)
  if (t === 37 && bar % 4 === 2) play.exhale(4)
}

export function cutup(t, bar, play) {
  const flip = bar % 2
  if (!t && !flip) play.stab(4)
  if (t === 12 && bar % 4 === 1) play.current(2)
  if (t === 7 && bar % 4 === 3) play.press(1, 0.33)
  if (t === 19 && flip) play.smear(2)
  if (t === 28 && !flip) play.vowel(54)
  if (t === 31 && !flip) play.bite(61)
  if (t === 37 && bar % 4 === 3) play.suck(56)
  if (t === 43 && bar % 4 === 2) play.drag(0)
}

export function coil(t, bar, play) {
  const step = (bar * 48 + t) % 21
  if (step === 0) play.accent(1)
  if (step === 6 && bar % 4 === 2) play.squelch(1)
  if (step === 9 && bar % 4 === 3) play.mute(3)
  if (step === 15 && bar % 4 < 3) play.ring(2)
  if (t === 36 && bar % 8 === 7) play.laser()
}

export function haze(t, bar, play) {
  const slow = bar % 2 === 0
  if (t === 0 && slow) play.drift()
  if (t === 12 && !slow) play.bow(3)
  if (t === 20 && bar % 4 === 2) play.rewind(4)
  if (t === 30 && !slow) play.fall(5)
  if (t === 5 && bar % 8 === 5) play.current(4)
  if (t === 39 && bar % 4 === 2) play.blur()
}

export function ghost(t, bar, play) {
  const turn = bar % 4
  const head = [68, 68, 66, 61][turn]
  if (!t) play.flight(head, turn)
  if (t === 6 && bar % 8 === 4) play.double(61)
  if (t === 16 && turn === 1) play.skip(64)
  if (t === 18 && turn % 2 === 0) play.wind(3)
  if (t === 22 && bar % 8 === 7) play.splice(66)
  if (t === 27 && turn === 2) play.tail(5)
  if (t === 36 && turn === 2) play.frost(61)
  if (t === 40 && bar % 8 === 3) play.updraft()
}
