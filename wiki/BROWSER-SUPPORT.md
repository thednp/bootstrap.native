# Browser support

**Important** Starting with BSN v4.2, we discontinued our Bootstrap V4 version
with its polyfills and all, to focus on Bootstrap 5.2+ versions.

The **bootstrap.native** library targets **evergreen browsers**: current
versions of Chrome / Chromium, Edge, Firefox and Safari, on desktop and
mobile. The components are tested in a real browser (Chromium) on every
commit via the automated test suite.

BSN v5 makes use of modern web platform features — custom events,
`ResizeObserver`, `IntersectionObserver`, `Map`/`WeakMap`, class syntax,
optional chaining — and provides **no polyfills**: if you must support legacy
browsers such as IE10/IE11 or early Edge versions, please use one of the older
[v3 / v4 releases](https://github.com/thednp/bootstrap.native/releases) that
were built for them.

## Runtime notes

- The library touches `document` on load, so browsers are the only runtime
  target. When running front-end tests in **NodeJS**, both `window` and
  `document` must be in scope — use a mock browser (i.e. jsdom).
- Node.js is used for the development toolchain only, see the
  [quick start](QUICKSTART.md#run-the-test-suite).
