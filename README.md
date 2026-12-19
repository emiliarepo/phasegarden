# Phase Garden

Phase Garden is a live music studio that runs in your browser. Play a phrase on the artwork, shape the beat, and watch the scene respond. Eight worlds pair synthesized instruments with animated visuals.

## Run locally

Use Node.js 22.16 or later and pnpm 9.15.3.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the stage](http://127.0.0.1:5173/). Refresh after editing a source file to rebuild the page. The server leaves playback uninterrupted while you edit.

## Play your first set

1. Tap the artwork to play a note. Listen for it two bars later.
2. Drag up to add energy or right to brighten the sound. Hold still to build, then release to bring your phrase into the lead.
3. Choose **Autopilot** to let the studio perform. Tap the world name to switch scenes.
4. Open **Mix** to change instruments or **Studio** to edit rhythms and inspect the code behind the music.

Pause to replay or save a stereo WAV. **Save before reloading.** The current take lives in memory. See the [controls and shortcuts](docs/Play.txt).

## Build and test

| Command | Result |
| --- | --- |
| `pnpm test` | Runs the engine tests without an audio device. |
| `pnpm build` | Creates the production site in `dist/index.html`. |
| `pnpm portable` | Creates standalone offline pages in `portable/`. |
| `pnpm concert` | Renders a performance to `First light.wav` and checks the tour in `proof/tour.json`. |

Use [the comparison page](http://127.0.0.1:5173/compare?variant=A) to try editor layouts A, B, and C with the arrow keys.

## Deploy to Cloudflare Pages

For [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/), run `pnpm build` and upload the `dist` folder. If you use [Git integration](https://developers.cloudflare.com/pages/configuration/build-configuration/), select branch `main`, set the build command to `pnpm build`, and set the output directory to `dist`.

Node.js runs the build tools. The browser runs the studio, including audio synthesis and WAV export. The deployed page needs no backend.

## Develop

Start with [the source map and engine notes](docs/architecture.md). Edit the modules under `src/`. The build embeds the styles, scene previews, audio worklet, and workers into each page so it can play offline.
