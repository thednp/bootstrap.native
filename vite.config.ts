import { resolve } from "node:path";
import { defineConfig } from "vite-plus";
import { playwright } from "vite-plus/test/browser-playwright";
import pkg from "./package.json" with { type: "JSON" };

const NAME = "BSN";

const year = new Date().getFullYear();
const miniBanner = `/*! BSN $package v${pkg.version} | ${pkg.author} © ${year} | ${pkg.license}-License */`;

/**
 * Removes only Istanbul coverage directives from library source before bundling.
 * Build-time only: tests keep using the source-level directives. Narrow by design,
 * preserves legal/JSDoc/annotation comments such as @__PURE__ and @vite-ignore.
 * (Copied from shorty/vite.config.ts — replaces vite-plugin-strip-comments.)
 */
const stripCoverageDirectives = () => ({
  name: "strip-coverage-directives",
  transform(code: string, id: string) {
    if (!id.endsWith("src/index.ts") || !id.includes("/src/")) return null;
    return {
      code: code
        .replace(/\/\* istanbul ignore[\s\S]*?\*\//g, "")
        .replace(/\/\/ istanbul ignore[^\r\n]*/g, ""),
      map: null,
    };
  },
});

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {
    ignorePatterns: ["dist/**", "coverage/**", "experiments/**", "docs/**"],
  },
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    ignorePatterns: ["dist/**", "test/**", "coverage/**", "experiments/**", "docs/**"],
    options: { typeAware: true, typeCheck: true },
  },
  test: {
    // Vitest v4 compatibility: preserve mock call history.
    // https://viteplus.dev/guide/vitest-v5#remove-unneeded-compatibility-settings
    clearMocks: false,
    css: true,
    globals: true,
    coverage: {
      provider: "istanbul",
      reporter: ["html", "text", "lcov"],
      enabled: true,
      include: ["src/**/*"],
    },
    browser: {
      enabled: true,
      provider: playwright({}),
      instances: [{ browser: "chromium" }],
      ui: false,
      headless: true,
    },
  },
  base: "./",
  resolve: {
    alias: {
      "~": resolve(__dirname, "src"),
    },
  },
  pack: [
    {
      // IIFE (banner only on this format)
      format: "iife",
      banner: miniBanner.replace("$package", "IIFE"),
      entry: resolve(__dirname, "src/index.ts"),
      plugins: [stripCoverageDirectives()],
      deps: {
        alwaysBundle: ["@thednp/event-listener", "@thednp/position-observer", "@thednp/shorty"],
      },
      outputOptions: {
        codeSplitting: false,
        entryFileNames: "index.js",
        comments: false,
        globals: {
          [pkg.name]: NAME,
        },
      },
      platform: "browser",
      target: "esnext",
      sourcemap: true,
      minify: true,
      globalName: NAME,
    },
    // ESM
    {
      format: "esm",
      platform: "neutral",
      entry: resolve(__dirname, "src/index.ts"),
      plugins: [stripCoverageDirectives()],
      target: "esnext",
      sourcemap: true,
      dts: {
        sourcemap: true,
        sideEffects: false,
      },
      outExtensions: () => ({ js: ".mjs", dts: ".d.mts" }),
      outputOptions: {
        codeSplitting: false,
        comments: { legal: true, annotation: true, jsdoc: true },
        globals: {
          [pkg.name]: NAME,
        },
      },
    },
    // No CJS build: packages are ESM-only (plus the IIFE browser bundle).
  ],
});
