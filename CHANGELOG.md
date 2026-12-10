# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [5.2.0] - 2026-12-10

### Added

- Added agent and machine-readable guidance through `AGENTS.md`, `CLAUDE.md`,
  and `llms.txt`.
- Added a local `wiki/` documentation folder migrated from the GitHub wiki:
  overview, quick start, usage and behavior, FAQ, browser support, and about
  pages, plus new `FRAMEWORKS` (React, Vue, Angular, Svelte, SSR, bundlers)
  and `DEVELOPMENT` (setup, commands, conventions, testing, release flow)
  guides.
- Added this `CHANGELOG.md` following the Keep a Changelog format.
- Added Vite+ as the unified toolchain for formatting, linting, type checking,
  testing, packaging, and task execution (`vp`, `vpr`, `vpx`).
- Added `pnpm-workspace.yaml` with the Vite+ toolchain catalog (`vite-plus`
  1.9.0, Vite core 8.4.0, Vitest 5.1.2) and pnpm overrides/peer rules.
- Added Vite+ commit hooks: `.vite-hooks/pre-commit` runs `vp staged`, and the
  `prepare` script runs `vp config` to install the hook dispatcher.
- Added `.vscode` settings/extensions for the Oxc (Vite+) formatter.
- Built `dist` output stays free of `istanbul ignore` coverage comments
  (source maps are exempt) via the pack `outputOptions.comments` settings.
- Added `.node-version` pinning the development runtime to Node 26.
- Added `format` script (`vp fmt src`) replacing `deno fmt`.

### Changed

- Migrated configuration to a single `vite.config.ts` (`defineConfig` from
  `vite-plus`): `test` (Vitest browser mode via
  `vite-plus/test/browser-playwright`), `lint`, `fmt`, `staged`, and `pack`
  blocks; removed `vitest.config.ts` and `tsdown.config.ts`.
- Replaced Deno lint/format tooling with `vp lint` / `vp fmt`; removed
  `deno.json`.
- Updated package scripts to the Vite+ command surface: `vp dev`, `vp test`,
  `vp pack`, `vpr ...` for scripts; `prepublishOnly` now runs
  `vp up --latest && vpr format && vpr lint && vpr build && vp check`.
- Updated tests to import from `vite-plus/test` and `vite-plus/test/browser`.
- Adopted new `@thednp/shorty@2.1.0` utilities: `src/util/isVisible.ts`
  delegates to shorty's `isVisible` (computed-style based, no forced layout
  via `offsetParent`), and `Button` uses `toggleClass` with `force`.
- Optimized data-API initialization: `initCallback` performs one
  `querySelectorAll` per component selector instead of a universal
  `getElementsByTagName("*")` scan filtered 12 times.
- Optimized modal/offcanvas scrollbar handling: fixed-position items are
  looked up with a single hoisted `querySelectorAll`, and the scrollbar width
  is measured once per modal show instead of twice.
- Simplified the offcanvas document dismiss condition by removing the
  unreachable `isOwnTrigger` arm (the toggle handler always hides first and
  the shared `hide.bs.offcanvas` event object keeps `defaultPrevented` across
  dispatches), and removed the stale `istanbul ignore` hints around it.
- Replaced `vite-plugin-strip-comments` with native rolldown
  `outputOptions.comments` in the `pack` config and dropped the dependency.
- Migrated the `tsdown` pack config to tsdown 0.23 options (`neverBundle`,
  `alwaysBundle`, `onlyBundle`, `dir`/`entryFileNames` output options) and
  removed the generated `deps.resolveDepSubpath` compatibility setting after
  validating identical emitted imports.
- Changed the browser bundle format from UMD to IIFE (`dist/index.js`, still
  exposing the `BSN` global for `<script>` usage; the package is ESM-only, so
  AMD/CommonJS wrapper branches were dead weight), and moved the ESM bundle
  output from `dist/module/index.js` to `dist/index.mjs`
  (`dist/index.d.mts` declarations), updating `exports`/`types`/`sideEffects`
  accordingly (~45Kb / ~16Kb gZipped IIFE).
- Removed the generated Vitest v4 compatibility settings (`clearMocks`,
  `browser.locators.exact`) after validating the full suite still passes.
- Updated development dependencies: Vite+ managed catalogs, Vite 8 core,
  Vitest 5.1.2 (provided by `vite-plus/test`), TypeScript 7.1.0-beta,
  @types/node 26, Playwright 1.65.
- Enabled `declaration`/`declarationMap` in `tsconfig.json` for tsgo-generated
  declaration source maps.
- Updated GitHub workflows to install and validate the project with Vite+
  (`voidzero-dev/setup-vp`) instead of Deno; CI runs `vp check`, `vp test`,
  `vp pack`; publish runs `vpr test` and `vp pm publish`.
- Updated the wiki contents to the current state: Vite+ development commands,
  ESM-only packaging guidance (UMD script tag / dynamic `import()` for
  CommonJS), current bundle sizes (~43Kb / ~15Kb gZipped UMD), evergreen
  browser support, and relative links between pages; removed references to
  discontinued polyfill services and legacy build outputs. Documented the
  shared event object limitation in the FAQ: once a dispatch of an event like
  `hide.bs.modal` is default-prevented, subsequent dispatches of that event
  remain prevented until the page is reloaded.
- Updated `README.md`, `AGENTS.md`, and `llms.txt` to link the local `wiki/`
  pages and current bundle sizes.
- Documented the bundle formats in the wiki: the IIFE `<script>` bundle
  (`dist/index.js`, `BSN` global) for CDN/no-build usage vs the ESM entry
  (`dist/index.mjs`) for bundlers, including the ESM-only packaging note for
  CommonJS consumers.
- Reformatted sources, docs, and manifests with Oxfmt.
- Improved hot-path performance: `styleTip` now resets tip+arrow styles in
  one write phase before all reads (at most one forced layout per frame),
  hoists placement tables/regex to module scope, and dispatches
  `updated.bs.*` only when the applied placement actually changes;
  Dropdown tracks the open instance instead of six document-wide class scans
  per input event, resets menu styles in a single write, and caches menu
  items per open; the overlay open-element lookup is tracked with a query
  fallback; `getElementContainer` resolves ancestors in a single pass;
  scrollbar adjustments batch reads before writes.
- Reduced duplication and unsafe casts: shared `getTriggers` util for
  Modal/Offcanvas/Toast/Collapse trigger collection; `Disposable`-typed
  removal in `init.ts`; `createHTMLElement` wrapper centralizing element
  creation casts; named timing constants (`TRANSITION_BUFFER_MS`,
  `MIN_DELAY_MS`, `TAB_HEIGHT_ANIMATION_MS`) replacing magic numbers.
- Scoped the package `sideEffects` declaration to
  `["./dist/module/index.js"]` so it matches the root entry's intentional
  import-time data-API initialization (subpath entries remain side-effect
  free and tree-shakeable).
- Removed a vestigial blanket `eslint-disable` block in ScrollSpy and an
  ES2025 iterator-helper use (`entries().toArray()` → `Array.from`).

### Fixed

- Fixed manually constructed `Tab` instances not responding to clicks when
  the element has no `data-bs-toggle="tab"` attribute: the click handler now
  falls back to the element it is attached to. Also added the missing
  `data-bs-toggle="tab"` to the demo's tab-events example anchor.
- Fixed carousel swipe (pointer drag) being vetoed by the text selection the
  drag itself creates over captions: `pointerdown` now prevents selection
  start and records any pre-existing selection; on `pointerup`, a drag past
  the swipe threshold clears the drag-created selection and slides, while a
  selection made before the drag still vetoes the slide as before.
- Fixed Tooltip/Popover string content being inserted as HTML with
  sanitization off by default: when no `sanitizeFn` is supplied, a built-in
  denylist pass (`src/util/sanitizeHtml.ts`) now removes script-capable
  elements (`script`, `iframe`, `object`, `embed`, …), `on*` event-handler
  attributes, and executable URL schemes before insertion. Host-page
  attribute escaping alone no longer needs to be perfect — see the updated
  _Content Sanitization_ section in `wiki/USAGE.md`.
- Fixed malformed target selectors (including placeholder `href="#"`) aborting
  data-API initialization for all remaining components: target resolution is
  now guarded (`src/util/safeQuery.ts`, `isEmptyAnchor` skip in
  `getTargetElement`), and per-element init failures are isolated.
- Fixed multi-carousel interference: swipe coordinates were module-level
  shared state, so dragging one carousel corrupted another's swipe detection.
  Coordinates are now per-instance, and document pointer/keyboard routing
  iterates a live-instance registry instead of scanning the DOM.
- Fixed dispose/resource leaks found by the security & quality audit:
  Carousel/Toast/Collapse now clear all timers (keyed and unkeyed) on dispose;
  `tabPrivate` is a `WeakMap` and entries are deleted on dispose;
  Modal/Offcanvas `show()` delays are tracked timers cleared by `hide()` /
  `dispose()` (hiding during the overlay delay now cancels the pending show
  instead of resurrecting a disposed instance); `Tooltip.dispose()` always
  tears down the tip node, position observer and document handlers;
  Modal/Offcanvas `showRelatedTargets` entries are deleted on dispose.
- Fixed ScrollSpy never picking up dynamically added nav links: the rebuild
  guard compared internal sizes against themselves; it now compares against
  the live link count and re-observes the rebuilt target set.
- Hardened the publish pipeline: `prepublishOnly` no longer re-resolves
  dependencies with `--latest` (the published UMD now matches the
  lockfile-verified, tested dependency set) and runs the test suite;
  `minimumReleaseAge: 1440` cooldown enabled in `pnpm-workspace.yaml`;
  the demo pages no longer fetch the unpinned, unsigned third-party
  `cure53.de/purify.js` script (the vendored copy was later removed once the
  library gained its built-in sanitizer — the demo now relies on it, while
  the docs still showcase DOMPurify as the recommended custom `sanitizeFn`
  for untrusted content); the CI
  Coveralls action is SHA-pinned and the test job declares
  `permissions: contents: read`; the publish workflow checks out the release
  tag explicitly.
- Fixed custom events sharing a single module-level event object per type:
  because an event's canceled state persists across dispatches, once any
  `hide.bs.modal` / `hide.bs.offcanvas` / etc. dispatch was default-prevented,
  all subsequent dispatches of that event — from any instance — stayed
  prevented until the page reloaded. Each component now creates a fresh event
  per dispatch, and `Modal` / `Offcanvas` track the last `show()` related
  target in a module-level `WeakMap` for their completion handlers. Added a
  regression test covering "prevent once, hide again succeeds".
- Fixed the UMD bundle inlining dependency manifests and unused dependency
  exports: the `browser` resolve condition pulled the prebuilt UMD builds of
  `@thednp/shorty` / `@thednp/event-listener` (including their inlined
  `package.json` content), which cannot be tree-shaken. The browser pack entry
  now resolves bundled dependencies to their ESM entries (`platform:
  "neutral"`) with `treeshake.propertyReadSideEffects: false`, shrinking the
  bundle from ~68Kb to ~43Kb (~15Kb gZipped). (The treeshake flag was later
  removed: it let the bundler drop forced-reflow reads, breaking carousel and
  collapse transitions in production builds; `@thednp/event-listener@2.1.1`
  no longer inlines its manifest, so the flag is unnecessary.)
- Resolved all remaining lint warnings: replaced the class-instance spread
  snapshots in `Modal`, `Carousel`, and `Tooltip` `dispose()` with explicit
  reference captures or documented `Object.assign` snapshots, and converted
  content to a plain array before spreading into `append()` in
  `src/util/setHtml.ts`.
- Fixed broken package `exports` and `types` paths: they pointed to
  `./dist/<name>.mjs` and `./dist/module/index.d.cts`, which are never
  emitted; they now point to the actual build output
  (`./dist/components/<name>/<name>.mjs` + `.d.mts`,
  `./dist/module/index.js` + `index.d.ts`) with proper `types` conditions.
- Fixed a duplicated condition in `src/components/tab.ts`
  (`nextContent && nextContent && ...`).
- Fixed `vp pack` `output.dir` validation error on the UMD build by using
  `dir` + `entryFileNames` instead of `file`.
- Reached **100% test coverage** (statements, branches, functions, lines):
  added offcanvas tests for clicking inside the open panel, dismissal via the
  own trigger, and no-dismissal when clicking outside with `backdrop: false`.
- Stripped `istanbul ignore` coverage comments from built `dist` JS/MJS files
  (only source maps keep them) by setting pack `outputOptions.comments` to
  `{ legal: false, annotation: false, jsdoc: true }`, matching the previous
  `vite-plugin-strip-comments` `keep-jsdoc` behavior.

### Removed

- Removed direct `vite`, `vitest`, `tsdown`, `@vitest/browser`,
  `@vitest/coverage-istanbul` as standalone toolchain deps (provided by
  Vite+ or the toolchain catalog); `@vitest/browser-playwright` and
  `@vitest/ui` remain as catalog deps for browser-mode testing.
- Removed `deno.json` and the Deno setup steps in CI.
- Removed `engines` from `package.json` (Vite+ manages the dev runtime via
  `.node-version` and `packageManager`).
