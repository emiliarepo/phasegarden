# Where to change things

| Change | Source |
| --- | --- |
| Tap, hold, release, pause and keyboard input | `src/app.js` |
| Session startup, fallback and audio routing | `src/player.js` |
| World picker, water simulation and original WebP stills | `src/ui/world-menu.js`, `world-menu.css`, `worlds/` |
| Gesture traces, mixer, source view and rhythm editor | `src/ui/` |
| Stage geometry, lighting, particles, orbit and post-processing | `src/stage/` |
| Pulse masks, swing, row length and rotation | `src/audio/pattern.js` |
| Tempo, energy contours and autopilot events | `src/audio/conductor.js` |
| Lead programs and kit calls | `src/audio/programs.js` |
| Voice selection, chords, articulations | `src/audio/parts.js`, `harmony.js`, `ensemble.js` |
| Sample generation | `src/audio/sounds.js`, `material.js`, `pressings.js`, `surfaces.js` |
| World kicks, snare heads, wires and hats | `src/audio/kits.js`, `percussion.js` |
| Playable lead synthesis | `src/audio/instruments.js`, `parts.js`, `ensemble.js` |
| Drum hits and bass envelopes | `src/audio/percussion.js`, `bass.js` |
| Clock, gestures, builds and tape cuts | `src/audio/score.js`, `lift.js`, `breaks.js` |
| Voice allocation, mix, delay and metering | `src/audio/voices.js`, `mix.js`, `meters.js` |
| Takes, replay and export | `src/audio/transport.js`, `wave.js` |

## Timing

The audio clock advances in samples. One bar has 48 ticks, with three ticks per sixteenth. The worklet processes one direct touch every 128 samples. The screen consumes audio frames. It never schedules a note. A fallback runs the same transport on the main thread.

The three sample sections have independent deterministic noise generators. The page prepares them concurrently while the title is on screen. Offline rendering prepares the same sections sequentially. Bass is synthesized live. Its amplitude responds to the actual kick triggers.

A tap uses the pointer coordinates for pitch and panning. A drag uses displacement from the starting point to adjust tone and energy. This keeps the first tap from changing the mix. Holding still for 340 ms starts a build. Cancellation, focus loss and a committed release are separate events.

## World picker

Each number in `src/ui/worlds/` matches the zero-based stage order. The WebP previews are small captures from the instrument, 344 pixels wide. When a scene changes, replace its capture here. The build embeds these so opening the picker never starts a second renderer. The wave surface updates during the pour and after interaction. Reduced motion draws its settled state.

## Changing the music

For example, a reversed 13-step kick uses one cursor calculation in the sequencer. The kick voice, the JavaScript highlight and the light on the orbit all follow the resulting audio frame. A tape cut can interrupt the drums without losing the underlying pattern.

Each world has a lead and a bass voice. They stay in place until the performer chooses a different sound or world. In Auto, the first 32 bars establish a motif. Bars 33–40 make room for a different drum pattern, then the main groove returns. A hand on the stage takes control for two bars. The 64-bar length belongs to the conductor.

The opening groove selects the drum kit. Automatic rhythm changes keep that kit, with metal hits on the Alloy and Melt breaks. Picking a beat in Mix brings its kit along until you choose Follow. The snare head and wires have separate envelopes so a ghost hit can sound mostly like the head. All kicks share a choke group, including the kick on release.

The melody’s `key` in `parts.js` selects the instrument for taps and solos. Its sample starts at C♯4, MIDI note 61. The same sound appears in the lead program alongside supporting voices. Generate new sounds in the bank so playback only needs to trigger them.

The optional **Code** view shows JavaScript from the functions the engine actually runs. The build collects playable arguments by stepping through 16 bars of each program in `calls.js`. Keep one named call per playable line and cover every branch in that span. Clicking a line cycles its captured arguments. No text is evaluated. The visual idea comes from [TidalCycles](https://tidalcycles.org/). The engine is independent and uses its own clock and synthesis.

## Takes

Takes store a seed, starting world, initial autopilot state and sample-stamped commands in memory. Replay and export share the transport and fade. A gesture during replay keeps the commands already heard and starts a new ending. Export supports up to 16 minutes. A reload or a new set clears the current performance.
