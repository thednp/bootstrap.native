# Development

This page covers everything you need to contribute to **bootstrap.native**:
repository setup, the Vite+ toolchain commands, project structure, coding
conventions, testing, and the release flow.

## Prerequisites

- **git** and a GitHub account
- **Node.js 26** — the repository pins it via `.node-version`, and
  [Vite+](https://viteplus.dev/guide/) picks it up automatically
- the **Vite+ CLI** — a global install is recommended:
  `curl -fsSL https://viteplus.dev/install.sh | sh` (or `npm i -g vite-plus`)
- **Playwright Chromium** for the browser test suite (installed once, see
  below)

## Setup

```bash
git clone https://github.com/thednp/bootstrap.native.git
cd bootstrap.native
vp install                            # dependencies (pnpm via packageManager)
vp exec playwright install --with-deps chromium
```

## Commands

| Command                   | What it does                                                 |
| ------------------------- | ------------------------------------------------------------ |
| `vp check`                | formats + lints + type checks everything (0 warnings policy) |
| `vp check --fix`          | same, applying safe fixes                                    |
| `vp test`                 | headless browser test suite with coverage                    |
| `vp test watch`           | watch mode                                                   |
| `vp pack`                 | builds the library into `dist/`                              |
| `vpr build`               | `vp pack` + `check:dist` guard + refresh `docs/assets/js/`   |
| `vp dev`                  | serves `docs/index-dev.html` on port 8577                    |
| `vp run serve`            | serves the production `docs/index.html`                      |
| `vpr lint` / `vpr format` | lint / format `src/`                                         |
| `vpr check:ts`            | `tsc --noEmit` type check                                    |
| `vpr clean-coverage`      | removes `coverage/` and `.nyc_output/`                       |

`vp <name>` runs a Vite+ built-in; `vpr <name>` (or `vp run <name>`) runs a
`package.json` script.

## Project structure

```text
src/
  components/   one class per Bootstrap component (+ base-component.ts)
  interface/    public option/event types per component
  strings/      shared selectors, classes and data attributes
  util/         DOM helpers (backdrop, scrollbar, tooltips, data API init)
  index.ts      public entry point
test/           Vitest browser-mode suites + fixtures
docs/           demo site sources, served on GitHub Pages
wiki/           user documentation (this folder)
vite.config.ts  single config: test, lint, fmt, staged, pack
```

## Coding conventions

- Strict TypeScript; avoid `any` in library code.
- Keep shared selectors/classes/data attributes in `src/strings/` and DOM
  helpers in `src/util/`; component classes extend `BaseComponent`.
- Create **fresh custom events per dispatch** (the shared event objects of
  previous versions leaked `defaultPrevented` across dispatches).
- Add or update JSDoc for public API changes.
- **100% coverage is required** — statements, branches, functions and lines.
  Add a regression test for every bug fix; never weaken failing tests.
- Formatting/linting is owned by Vite+ (Oxc) — run `vp check --fix` before
  committing; the pre-commit hook runs `vp staged`.

## Testing

Tests run in a real Chromium browser via
`vite-plus/test/browser-playwright`, with Istanbul coverage enabled and
uploaded to Coveralls in CI. Suites live in `test/*.test.ts` with shared
markup fixtures in `test/fixtures/getMarkup.ts`.

```bash
vp test                # headless, with coverage
vp test watch          # watch mode
vp test test/modal.test.ts   # single file
```

Run `vp check` and `vp test` for any source or test change, and `vp pack`
when touching entry points, exports or the build configuration.

## Build & release

```bash
vpr build              # pack + dist guard + copy bundle into docs/
```

The `check:dist` step fails the build if `istanbul ignore` comments leak into
built JS/MJS files (source maps are exempt). Publishing is automated:

1. bump the version and update `CHANGELOG.md`;
2. merge to `master` and create a **GitHub Release**;
3. the publish workflow installs with a frozen lockfile, runs `vpr test` and
   publishes to npm with provenance (`prepublishOnly` re-runs the full
   format/lint/build/check chain).

## Continuous integration

`ci.yml` runs on every push/PR to `master`: `vp check`, `vp test` (with
coverage uploaded to Coveralls), `vp pack` and the `check:dist` guard, on
Node 26 via `voidzero-dev/setup-vp`. CodeQL scans `src/` separately.

Was this helpful or you want to
[report an error](https://github.com/thednp/bootstrap.native/issues)?
