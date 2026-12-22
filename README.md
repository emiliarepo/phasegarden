# Phase Garden

**[Play Phase Garden in your browser](https://phasegarden.pages.dev/)**

Every set is put together as it plays. Each time you start or change worlds, it picks a tune and a chord loop, builds new instruments to play them, and draws its own beat, key and tempo.

Tap the artwork to play a note. Two bars later, hear it come back as part of the track. Play four or more and the band adopts them as its melody for 16 bars. Each of the eight worlds pairs an animated scene with its own sound, from Orchid’s deep house pulse to Slipstream’s jungle breaks and Whiteout’s drifting chords.

The browser synthesizes every sound and renders the visuals in real time. You can play a whole set and save it as a stereo WAV without installing anything.

## Play your first set

1. Tap the artwork to start, or choose **Autopilot** to hear a 64-bar set in each world. Tap the world name to switch scenes.
2. Drag up to fill out the beat, or right to brighten the sound and break the rhythm up. Hold still to build, then release to bring your last few notes into the lead.
3. Open **Mix** to change the beat, bass or melody. In **Studio**, edit the rhythm in **Steps** or tap a playable line in **Code** to hear what it does.
4. Pause to replay, take over or save up to 16 minutes of audio. **Save before reloading or starting a new set.** The current take lives in memory.

Press `?` for help or see the [controls and shortcuts](docs/Play.txt).

## Run locally

Use Node.js 22.16 or later and pnpm 9.15.3.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the local stage](http://127.0.0.1:5173/). The server rebuilds the page when you refresh, so editing a source file won’t interrupt playback. On the [comparison page](http://127.0.0.1:5173/compare?variant=A), use the arrow keys to switch between three editor layouts.

## Build and test

| Command | Result |
| --- | --- |
| `pnpm test` | Runs the engine tests without an audio device. |
| `pnpm build` | Creates `dist/index.html`, ready to serve on any static host. |
| `pnpm portable` | Creates `Phase Garden.html` and `Compare.html` in `portable/`. Open either file offline. |
| `pnpm concert` | Renders a performance to `First light.wav` and checks the eight-world tour in `proof/tour.json`. |

See the [source map and engine notes](docs/architecture.md) to find the modules under `src/`. The build embeds the styles, scene previews, audio worklet and workers in each page.
