export function pulse(hits, kit) {
  if (hits & 1) kit.kick()
  if (hits & 2) kit.snare()
  if (hits & 4) kit.hat()
  if (hits & 8) kit.bass()
}

export function silk(t, bar, play) {
  const turn = bar % 4
  const late = bar % 16 >= 8
  const head = bar % 8 < 4 ? [68, 66, 61, late ? 69 : 64] : [68, 66, 64, late ? 59 : 61]
  const note = [6, 15, 27, 42].indexOf(t)
  if (!t && turn % 2 === 0) play.suspend(2)
  if (turn === 1 && (t === 9 || (late && t === 33))) play.bloom(5, t === 9 ? 1.65 : 0.62)
  if (!turn && note >= 0) play.thread(head[note], note === 2)
  if (turn === 1 && t === 18) play.shadow(late ? 64 : 66)
  if (turn === 2 && (t === 6 || t === 15)) play.fold(t === 6 ? 68 : 66, t === 6 ? 0.86 : 0.58)
  if (turn === 2 && t === 30) play.reed(late ? 59 : 61)
  if (turn === 3 && t === 3) play.halo(late ? 64 : 61)
  if (bar % 8 === 7 && t === 39) play.wake(64)
}

export function ripple(t, bar, play) {
  const turn = bar % 4
  const line = [61, 68, 66, 61, turn === 2 ? 64 : 57]
  const note = [0, 9, 21, 30, 42].indexOf(t)
  if (turn % 2 === 0 && note >= 0) play.pluck(line[note], note)
  if (!t && turn === 0) play.bloom(4, bar % 8 ? 2.7 : 5.2)
  if (turn === 3 && (t === 6 || t === 27)) play.bell(t === 6 ? 66 : 61, 1.3)
  if (t === 15 && turn === 3) play.orbit(73)
  if (t === 30 && turn === 1) play.tide(3)
  if (t === 18 && turn === 1) play.current(5)
  if (!t && bar % 8 === 6) play.cloud()
}

export function rust(t, bar, play) {
  const turn = bar % 4
  const late = bar % 8 >= 4
  const step = [6, 15, 33].indexOf(t)
  if (!t && turn % 2 === 0) play.press(0, 0.38)
  if (step >= 0 && turn % 2 === 0) play.bell([61, 64, late ? 59 : 66][step], step === 2 ? 1.12 : 0.51)
  if (t === 21 && turn === 1) play.chip(1)
  if (!t && !turn) play.corona(2)
  if (t === 39 && turn === 1) play.shard()
  if (t === 30 && turn === 3 && late) play.drag(3)
  if (t === 27 && turn === 2) play.snap(2)
  if (t === 3 && turn === 3) play.current(5)
  if (t === 42 && bar % 8 === 3) play.scuff(0.75)
}

export function choir(t, bar, play) {
  const turn = bar % 4
  const reply = bar % 8 >= 4
  if (!t && turn % 2 === 0) play.chorus(turn ? 4.5 : 6)
  if (turn === 1 && t === 6) play.swell(5)
  if (turn === 3 && t === 27) play.inhale()
  if (turn === 1 && reply && t === 33) play.split(2)
  if (turn === 2 && t === 36) play.exhale(4)
  if (turn % 2 === 0 && (t === 18 || t === 27)) play.bell(t === 18 ? 73 : reply ? 68 : 71, 1.4)
}

export function cutup(t, bar, play) {
  const turn = bar % 4
  const late = bar % 8 >= 4
  if (t === 0 && turn % 2 === 0) play.stab(turn ? 3 : 4)
  if (t === 9 && turn % 2 === 0) play.bloom(5, late ? 2.4 : 4.6)
  if (t === 12 && turn % 2) play.current(turn === 1 ? 3 : 4)
  if (t === 6 && turn === 3) play.press(1, 0.33)
  if (t === 18 && turn % 2) play.smear(2)
  if (t === 21 && turn % 2 === 0) play.vowel(late ? 64 : 61)
  if (t === 27 && turn % 2 === 0) play.bite(turn ? 66 : 64)
  if (t === 36 && turn === 3) play.suck(56)
  if (t === 42 && turn === 2 && late) play.drag(0)
}

export function coil(t, bar, play) {
  const turn = bar % 4
  const step = [0, 9, 21, 30, 42].indexOf(t)
  const line = turn % 2 ? [1, 3, 2, 1, 4] : [1, 1, 3, 2, 1]
  if (step === 0 || step === 3) play.accent(line[step])
  if (step === 2 && turn !== 3) play.squelch(line[step])
  if (step === 1 || (step === 4 && bar % 8 >= 4)) play.mute(line[step])
  if (t === 15 && turn % 2) play.ring(4)
  if (!t && turn % 2 === 0) play.bloom(5, 5.2)
  if (t === 6 && turn % 2) play.shadow(turn === 1 ? 61 : 64)
  if (t === 36 && bar % 8 === 7) play.laser()
}

export function haze(t, bar, play) {
  const turn = bar % 4
  const slow = turn % 2 === 0
  if (!t && slow) play.drift()
  if (t === 12 && !slow) play.bow(3)
  if (t === 21 && turn === 2) play.rewind(4)
  if (t === 30 && !slow) play.fall(5)
  if (t === 6 && bar % 8 === 5) play.current(4)
  if (t === 39 && turn === 2) play.blur()
  if (t === 9 && turn === 1) play.bloom(4, 5.7)
  if (turn === 3 && (t === 3 || t === 21)) play.bell(t === 3 ? 73 : bar % 8 === 3 ? 68 : 66, 2.3)
}

export function ghost(t, bar, play) {
  const turn = bar % 4
  const head = bar % 8 < 4 ? [68, 68, 66, 61] : [68, 71, 69, 64]
  if (t === (turn % 2 ? 9 : 0)) play.flight(head[turn], turn)
  if (t === 6 && bar % 8 === 4) play.double(61)
  if (t === 21 && turn === 1) play.skip(64)
  if (t === 18 && turn % 2 === 0) play.wind(3)
  if (t === 24 && bar % 8 === 7) play.splice(66)
  if (t === 27 && turn === 2) play.tail(5)
  if (t === 36 && turn === 2) play.frost(61)
  if (t === 39 && bar % 8 === 3) play.updraft()
  if (t === 3 && turn === 3) play.bloom(5, 2.6)
}
