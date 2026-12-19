# Working on Phase Garden

- Use pnpm with the committed lockfile. Run `pnpm install --frozen-lockfile` on a fresh checkout.
- Read [the architecture notes](docs/architecture.md) to locate the module responsible for a change. Edit source files under `src/`. Keep generated pages, recordings, and credentials out of Git.
- Keep audio timing on the sample clock. Visual frames consume audio state. Maintain deterministic replay across the worklet, fallback, and offline renderer.
- The Code view depends on the source text of playable functions. Keep one named call per playable line and exercise every branch during the 16-bar capture.
- Run `pnpm test` and `pnpm build` before handing off changes. For packaging changes, run `pnpm portable` and check both offline pages.
- For interaction changes, use `pnpm dev`. Check tap, drag, hold, release, pause, and replay on the stage. Check affected editor layouts at `/compare`. Save any take before refreshing.
- For changes to timing, synthesis, or export, run `pnpm concert` and listen to the rendered WAV. Report any checks you could not perform.

## Deliver changes

Unless the user asks otherwise, push requested changes to a dedicated branch after verification. Open a new pull request against `main` and enable auto-merge. If the PR is already eligible, merge it without bypassing required checks or reviews. Share the PR link and confirm whether it merged or is still waiting.

Use the current assistant for implementation and verification. Skip optional agent reviews and workflow steps that require extra agents. Do not ask to use other agents unless the user requests them.
