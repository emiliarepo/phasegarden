export function pulse(hits, kit) {
  if (hits & 1) kit.kick()
  if (hits & 2) kit.snare()
  if (hits & 4) kit.hat()
  if (hits & 8) kit.bass()
}

// The composer writes a new line for each set. A program decides which sound plays it.
export function silk(t, bar, play, line) {
  const { lead, long, reply, colour, tone, bed } = line
  if (line.bed) play.hold(line.bed)
  if (bed && bar % 4 === 0) play.suspend(2)
  if (bed && bar % 4 === 2) play.bloom(5, 3.6)
  if (lead) play.thread(lead, long)
  if (reply) play.shadow(reply)
  if (colour === 1) play.halo(tone)
  if (colour === 2) play.wake(tone)
  if (colour === 3) play.fold(tone, 0.58)
  if (line.weave) play.weave(line.weave)
}

export function ripple(t, bar, play, line) {
  const { lead, reply, colour, tone, bed } = line
  if (line.bed) play.hold(line.bed)
  if (lead) play.pluck(lead, (t / 3) % 5)
  if (reply) play.shadow(reply)
  if (bed && bar % 4 === 0) play.bloom(4, bar % 8 ? 2.7 : 5.2)
  if (colour === 1) play.orbit(tone + 12)
  if (colour === 2) play.tide(3)
  if (colour === 3) play.current(5)
  if (colour === 4) play.cloud()
}

export function rust(t, bar, play, line) {
  const { lead, long, reply, colour, bed } = line
  if (line.bed) play.hold(line.bed)
  if (bed) play.corona(2)
  if (lead) play.bell(lead, long ? 1.9 : 0.6)
  if (reply) play.shadow(reply)
  if (colour === 1) play.press(0, 0.38)
  if (colour === 2) play.shard()
  if (colour === 3) play.drag(3)
  if (colour === 4) play.snap(2)
  if (colour === 5) play.current(5)
  if (colour === 6) play.scuff(0.75)
  if (line.weave) play.weave(line.weave)
}

export function choir(t, bar, play, line) {
  const { lead, reply, colour, bed } = line
  if (line.bed) play.hold(line.bed)
  if (bed) play.chorus(bed * 0.75)
  if (lead) play.bell(lead, 2.2)
  if (reply) play.breathe(reply)
  if (colour === 1) play.swell(5)
  if (colour === 2) play.inhale()
  if (colour === 3) play.split(2)
  if (colour === 4) play.exhale(4)
  if (line.weave) play.weave(line.weave)
}

export function cutup(t, bar, play, line) {
  const { lead, long, reply, colour, tone, bed } = line
  if (line.bed) play.hold(line.bed)
  if (bed) play.gloss(bar % 4 ? 3 : 4, bed * 0.45)
  if (lead && long) play.vowel(lead)
  if (lead && !long) play.bite(lead)
  if (reply) play.shadow(reply)
  if (colour === 1) play.smear(2)
  if (colour === 2) play.bloom(5, 2.4)
  if (colour === 3) play.current(3)
  if (colour === 4) play.suck(tone - 5)
  if (colour === 5) play.press(1, 0.33)
  if (colour === 6) play.drag(0)
  if (line.weave) play.weave(line.weave)
}

export function coil(t, bar, play, line) {
  const { lead, long, weak, reply, colour, bed } = line
  if (line.bed) play.hold(line.bed)
  if (lead && long) play.accent(lead)
  if (lead && !long && !weak) play.squelch(lead)
  if (lead && weak) play.mute(lead)
  if (bed && bar % 4 === 0) play.bloom(5, 5.2)
  if (reply) play.shadow(reply + 12)
  if (colour === 1) play.ring(4)
  if (colour === 2) play.laser()
}

export function haze(t, bar, play, line) {
  const { lead, reply, colour, bed } = line
  if (line.bed) play.hold(line.bed)
  if (bed) play.drift()
  if (lead) play.bell(lead, 2.6)
  if (reply) play.breathe(reply)
  if (colour === 1) play.bow(3)
  if (colour === 2) play.rewind(4)
  if (colour === 3) play.fall(5)
  if (colour === 4) play.blur()
  if (colour === 5) play.bloom(4, 5.7)
  if (line.weave) play.weave(line.weave)
}

export function ghost(t, bar, play, line) {
  const { lead, long, reply, colour, tone, bed } = line
  if (line.bed) play.hold(line.bed)
  if (bed) play.wind(3)
  if (lead && long) play.flight(lead, bar % 4)
  if (lead && !long) play.skip(lead)
  if (reply) play.double(reply)
  if (colour === 1) play.splice(tone)
  if (colour === 2) play.tail(5)
  if (colour === 3) play.frost(tone)
  if (colour === 4) play.updraft()
  if (colour === 5) play.bloom(5, 2.6)
  if (line.weave) play.weave(line.weave)
}
