# bootstrap.native (BSN)

## Project Overview

`bootstrap.native` is a faster, lighter, and more compact set of JavaScript
components for **Bootstrap 5**, written in TypeScript and free of major
dependencies such as jQuery or Popper. The IIFE bundle is around 45Kb minified
(~16Kb gZipped).

Each component (Alert, Button, Carousel, Collapse, Dropdown, Modal, Offcanvas,
Popover, ScrollSpy, Tab, Toast, Tooltip) is a standalone class in
`src/components/` with its public option types in `src/interface/`. Components
are also published as individual subpath exports (`bootstrap.native/alert`,
`bootstrap.native/button`, ...).

## Documentation

- [README](README.md): installation and links to the demo and wiki.
- [Demo](https://thednp.github.io/bootstrap.native/): component guidelines and
  examples, served from `docs/`.
- [Wiki overview](wiki/README.md): documentation map for the library guides.
- [Quick start](wiki/QUICKSTART.md): installation, CDN links, usage examples,
  and dynamic content handling.
- [Usage and behavior](wiki/USAGE.md): options, events, data API
  initialization, sanitization, and module exports.
- [Frameworks](wiki/FRAMEWORKS.md): usage with React, Vue, Angular, Svelte,
  SSR meta-frameworks, and bundlers.
- [Development](wiki/DEVELOPMENT.md): repository setup, Vite+ commands,
  project structure, testing, and the release flow.
- [FAQ](wiki/FAQ.md): common questions and migration notes.
- [Browser support](wiki/BROWSER-SUPPORT.md): supported browsers and runtime
  expectations.
- [Agent guide](AGENTS.md): this file.
- [Changelog](CHANGELOG.md): release history (Keep a Changelog).
- [License](LICENSE): MIT.

## Project Map

- `src/index.ts`: public entry point; re-exports all component classes plus
  `initCallback` and `removeDataAPI`.
- `src/components/`: one class per Bootstrap component, plus
  `base-component.ts` shared base class.
- `src/interface/`: public option/setting types for each component.
- `src/strings/`: shared selector, class, and data-attribute constants.
- `src/util/`: DOM helpers (backdrop, tooltip positioning, scrollbar measuring,
  data-API init/removal, etc.).
- `src/version.ts`: package version string.
- `test/`: Vitest browser-mode suites, one per component, with shared
  fixtures in `test/fixtures/` and `test/assets/` (Bootstrap CSS for tests).
- `docs/`: demo site sources served by the dev server; `copy-docs` copies the
  built bundle into `docs/assets/js/`.
- `wiki/`: user documentation (quick start, usage, FAQ, browser support);
  update it when consumer-facing behavior changes.
- `experiments/`: local experiments and legacy configs; not library source.
- `vite.config.ts`: Vite+ config for dev server, checks, tests, staged files,
  and library packaging.
- `dist/`: generated package output; never edit by hand.

## Development Commands

Use Vite+ commands from the repository root:

```sh
vp install                 # Install dependencies after pulling changes.
vp check                   # Check formatting, lint, and TypeScript types.
vp check --fix             # Apply safe formatting and lint fixes.
vp test                    # Run the browser test suite once (headless).
vp test watch              # Run tests in watch mode.
vp pack                    # Build the library into dist/.
vp dev                     # Serve docs/index-dev.html on port 8577.
vp run serve               # Serve docs/index.html on port 8577.
vp toolchain               # Inspect active Vite+ tool versions.
```

`vp dev`, `vp test`, `vp pack`, and `vp check` are built-in commands. Use
`vp run <name>` (or `vpr <name>`) when intentionally invoking a `package.json`
script with that name. Run TypeScript scripts with `vpx <file>` rather than
adding `tsx` or `ts-node`.

The project is migrated to Vite+. Do not reintroduce Deno, direct Vitest, or
standalone Vite/Oxlint/Oxfmt commands into new work.

## Code Conventions

- Follow the existing strict TypeScript configuration; avoid `any` in library
  code.
- Component classes live in `src/components/<name>.ts`, extend
  `BaseComponent`, and expose their options through
  `src/interface/<name>.ts`.
- Keep shared constants (selectors, classes, data attributes) in
  `src/strings/`, and DOM helpers in `src/util/`.
- Keep relative source imports with their `.ts` extensions; tests may use the
  `~` alias for `src`.
- Preserve the public component classes, their option interfaces, subpath
  exports, and the IIFE global name `BSN` unless a change is explicitly
  approved.
- Add or update JSDoc for public API changes; update `README.md`, the relevant
  pages in `wiki/`, and the demo in `docs/` when consumer-facing behavior
  changes.

## Testing

Import test APIs from `vite-plus/test` and browser APIs from
`vite-plus/test/browser`. Tests run in a real browser (Chromium via the
Playwright provider); Vitest itself is provided by Vite+, so neither `vitest`
nor `@vitest/ui` is a direct dependency.

Add regression coverage for every bug fix. Run `vp check` and `vp test` for
source or test changes. Run `vp pack` when changing entry points, build
configuration, declarations, or public exports.

## Boundaries

- Always preserve unrelated and uncommitted user work.
- Always add regression tests for correctness fixes.
- Ask before adding dependencies, changing public API compatibility, altering
  package exports, or making broad architectural changes.
- Never commit secrets or edit `node_modules/`, `coverage/`, or `dist/` by
  hand.
- Never remove or weaken failing tests merely to make validation pass.
- Do not modify the generated Vite+ section by hand; `vp config` owns the
  content between its markers. Keep project-specific guidance outside them.

<!--VITE PLUS START-->

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Running Scripts

Run TypeScript and JavaScript files with `vpx <file>`, for example `vpx ./scripts/seed.ts --dry-run`. It handles enums, decorators, JSX, and tsconfig `paths`, so do not add `tsx` or `ts-node` to run scripts. `vpx --watch <file>` reruns the file when a file it uses changes, in place of `tsx watch`. `vp node <file>` runs plain Node.js.

## Tool Versions

Run `vp toolchain` to show versions and relationships in the active Vite+
release. Add a tool name to select part of the graph. For example, run
`vp toolchain vite`. Use `--global` to ignore the local `vite-plus` package. Use
`vp why <package>` to show the package-manager dependency graph.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp check` and `vp test` to format, lint, type check and test changes.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->
