# Where to change things

| Change | Source |
| --- | --- |
| Tap, hold, release, pause and keyboard input | `src/app.js` |
| Session startup, fallback and audio routing | `src/player.js` |
| World picker, water simulation and original WebP stills | `src/ui/world-menu.js`, `world-menu.css`, `worlds/` |
| Gesture traces, mixer, source view and rhythm editor | `src/ui/` |
| Stage geometry, lighting, particles, orbit and post-processing | `src/stage/` |
| Written beats and their swing | `src/audio/beats.js` |
| Style for each world, row edits and rotation | `src/audio/pattern.js` |
| Combining groove rows, splits and lateness | `src/audio/rhythm.js` |
| Choice of hooks, chords, key, focus and drum voicing | `src/audio/composer.js` |
| Sections, rests, breakdowns and returns | `src/audio/form.js` |
| Written bass lines | `src/audio/lines.js` |
| Written hooks for each lead program | `src/audio/hooks.js` |
| Written chord loops for each world | `src/audio/harmony.js` |
| Instruments built for each visit | `src/audio/workshop.js` |
| Seeded random numbers | `src/audio/chance.js` |
| Tempo, energy contours and autopilot events | `src/audio/conductor.js` |
| Lead programs and kit calls | `src/audio/programs.js` |
| Voice selection, chord vocabulary, articulations | `src/audio/parts.js`, `harmony.js`, `ensemble.js` |
| Sample generation | `src/audio/sounds.js`, `material.js`, `pressings.js`, `surfaces.js` |
| World kicks, snare heads, wires and hats | `src/audio/kits.js`, `percussion.js` |
| Fixed melodic samples | `src/audio/instruments.js` |
| Drum hits | `src/audio/percussion.js` |
| Bass tone and envelopes | `src/audio/bass.js` |
| Clock, gestures, builds and tape cuts | `src/audio/score.js`, `lift.js`, `breaks.js` |
| Voice allocation, mix, delay and metering | `src/audio/voices.js`, `mix.js`, `meters.js` |
| Takes, replay and export | `src/audio/transport.js`, `wave.js` |

## Timing

The audio clock advances in samples. One bar has 48 ticks, with three ticks per sixteenth. The worklet processes one direct touch every 128 samples. The screen consumes audio frames. It never schedules a note. A fallback runs the same transport on the main thread.

The three sample sections have independent deterministic noise generators. The page prepares them concurrently while the title is on screen. Offline rendering prepares the same sections sequentially. Bass is synthesized live. Its amplitude responds to the actual kick triggers.

A tap uses the pointer coordinates for pitch and panning. A drag uses displacement from the starting point to adjust tone and energy. This keeps the first tap from changing the mix. Holding still for 340 ms starts a build. Cancellation, focus loss and a committed release are separate events.

## World picker

Each number in `src/ui/worlds/` matches the zero-based stage order. The WebP previews are small captures from the instrument, 344 pixels wide. When a scene changes, replace its capture here. The build embeds these so opening the picker never starts a second renderer. The wave surface updates during the pour and after interaction. Reduced motion draws its settled state.

## How a set is composed

The take's seed decides everything that is not played by hand. `chance.js` hashes the seed with a position, such as a bar and a step, so asking for one number never changes another. Never use `Math.random()` or a running generator for a musical choice. Replay depends on this.

**Drums.** Beats are written by hand in `beats.js` and played as written. A style is what the Mix view names. Each world's own style has seven beats and the four guest styles have three. `rhythm.js` draws one for a visit and another for the middle section. Kick and snare always come from the same beat. The hat or bass row may come from a sibling. Energy decides how many of the written hits play, strongest first. Splits, displaced hits and late snares belong to a place in a four-bar phrase and return there, so they are heard as part of the beat. Fill-in strokes use the kit's own hat, wires and break.

**Bass.** The beat decides when the bass plays and `lines.js` decides which note. A line covers one chord for two bars and is written as chord degrees, so it fits any progression. The last steps lead into the next chord. Each voice has six lines that sit under a tune and three busier ones for sections without one. `composer.js` also draws a tone for every visit, which `bass.js` turns into brightness, harmonics, attack and length. Glide and Reese hold each note until the next.

**Focus.** One thing leads at a time. `focus` in `composer.js` gives each eight bars to the melody, the beat or space, weighted by world. While the beat leads, the hook is stated less often and textures stop. While the melody leads, the drums stay plain. Add detail to the part in front instead of adding another layer.

**Melody and harmony.** Melodies are written by hand in `hooks.js`, as a two-bar statement and a closing version. Each lead program has twelve. The seed picks one and a chord loop that suits it, then lays them out over eight bars. `friction` in `composer.js` scores how hard held notes rub against a loop, and the tests reject a hook that clashes with all of its world's loops. The middle section takes a second hook from the half whose rhythm is least like the first. It also takes a second loop that starts on another bass note where it can. `harmony.js` has twelve loops for each world, drawn from 39 chords. Several chords share their upper notes so only the bass moves. A few are borrowed from outside the key. Notes are never changed to fit a chord. A hook has to come back exactly as it was to be remembered, and drawing notes at random sounds random however well they are constrained. To add variety, write more hooks and loops.

**Form.** `form.js` holds written 64-bar forms, one letter for every four bars: open, groove, full, bare, hang, sink, rise and peak. Each scene sets which lanes play, the drum and tune levels, how muffled the drums are and how bright the instruments get. A visit draws one form. A rise opens the drum filter over four bars, leaves a short silence and brings the band back. When the performer leads, dragging far up or right swaps a thin scene for a full one at the next bar. Pinned rows, builds and solos always get every lane. Bars 33–48 use a second hook with its own chords, then the first returns.

**Layers.** Under the hook, `hold` crossfades each chord into the next, so the harmony never drops out. The fuller sections add `weave`, a quiet written figure over the chord. Brightness follows the section, and the hook gains an octave at the peak. Melodic voices are filtered below 175 Hz in `voices.js`, which leaves the low end to the kick and bass.

**Instruments.** `workshop.js` builds a struck and a sustained instrument and a chord bed for every visit, from ten families with drawn settings. The two playable ones have a dark and a bright version, and moving right blends from one to the other. The next set is rendered a few samples at a time while the current one plays, so changing world does not stall the audio. The drum kit is re-voiced too, with its own hat and wires from any world and its own tuning.

**The performer.** Up and down set how many hits and notes play. Right adds splits, displaced hits and grit, and far right hands the focus to the beat. Left steadies it. Four or more tapped notes replace the hook for 16 bars from the next pair of bars. Changing world or pressing Reset ends that early.

## Changing the music

For example, a reversed 13-step kick uses one cursor calculation in the sequencer. The kick voice, the JavaScript highlight and the light on the orbit all follow the resulting audio frame. A tape cut can interrupt the drums without losing the underlying pattern.

Each world has a lead and a bass voice. They stay in place until the performer chooses a different sound or world. In Auto, the first 32 bars establish the hook. Bars 33–40 make room for a different drum pattern. A breakdown follows, and the main groove returns at bar 45 or 49. A hand on the stage takes control for two bars. The 64-bar length belongs to the conductor.

The opening groove selects the drum kit. Automatic rhythm changes keep that kit, with metal hits on the Alloy and Melt breaks. Picking a beat in Mix brings its kit along until you choose Follow. The snare head and wires have separate envelopes so a ghost hit can sound mostly like the head. All kicks share a choke group, including the kick on release.

The melody’s `role` in `parts.js` selects the struck or sustained instrument for the lead, taps and solos. Melodic samples start at C♯4, MIDI note 61. Generate new sounds in the bank so playback only needs to trigger them.

The optional **Code** view shows JavaScript from the functions the engine actually runs. The composer passes each program a `line` that says what to play on this tick, and the program picks the sound. The build collects playable arguments by stepping 24 sample tunes of 16 bars through each program in `calls.js`. Keep one named call per playable line and cover every branch in that span. Clicking a line cycles its captured arguments. No text is evaluated. The visual idea comes from [TidalCycles](https://tidalcycles.org/). The engine is independent and uses its own clock and synthesis.

## Takes

Takes store a seed, starting world, initial autopilot state and sample-stamped commands in memory. Replay and export share the transport and fade. A gesture during replay keeps the commands already heard and starts a new ending. Export supports up to 16 minutes. A reload or a new set clears the current performance.
