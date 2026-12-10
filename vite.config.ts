import type { PackUserConfig, Rolldown, UserConfig } from "vite-plus/pack";
import { resolve } from "node:path";
import { defineConfig } from "vite-plus";
import { playwright } from "vite-plus/test/browser-playwright";
import pkg from "./package.json" with { type: "JSON" };

const components = [
  "alert",
  "button",
  "carousel",
  "collapse",
  "dropdown",
  "modal",
  "offcanvas",
  "popover",
  "scrollspy",
  "tab",
  "toast",
  "tooltip",
];

const year = new Date().getFullYear();
const miniBanner = `/*! Bootstrap Native $package v${pkg.version} | ${pkg.author} © ${year} | ${pkg.license}-License */`;
const stripCoverageComments: Rolldown.Plugin = {
  name: "strip-coverage-comments",
  renderChunk(code) {
    const stripped = code.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (comment) => {
      if (!/(?:istanbul|c8)\s+ignore|__coverage__|\bcov_[a-z0-9_]+\b/i.test(comment)) {
        return comment;
      }
      return comment.replace(/[^\r\n]/g, " ");
    });

    return {
      code: stripped,
      map: null,
    };
  },
};

const baseConfig: UserConfig = {
  target: "esnext",
  // package.json exports are maintained manually (custom output dirs)
  exports: false,
  plugins: [stripCoverageComments],
  format: "esm",
  dts: {
    sourcemap: true,
    sideEffects: false,
  },
  sourcemap: true,
  globalName: "BSN",
};

const packConfig: UserConfig[] = [
  // BSN ESM
  {
    ...baseConfig,
    clean: true,
    platform: "neutral",
    entry: {
      index: "src/index.ts",
    },
    format: "esm" as UserConfig["format"],
    outExtensions: () => ({ js: ".mjs", dts: ".d.mts" }),
    deps: {
      neverBundle: true,
    },
    outputOptions: {
      dir: "dist",
      codeSplitting: true,
      // replaces vite-plugin-strip-comments `keep-jsdoc`
      comments: true,
    },
  },

  // BSN IIFE
  {
    ...baseConfig,
    exports: false,
    dts: false,
    minify: true,
    // neutral resolves bundled deps to their ESM entries (tree-shakable);
    // `browser` pulls the deps' prebuilt UMDs with their inlined manifests
    platform: "neutral",
    format: "iife",
    globalName: "BSN",
    deps: {
      alwaysBundle: ["@thednp/shorty", "@thednp/event-listener", "@thednp/position-observer"],
      onlyBundle: ["@thednp/shorty", "@thednp/event-listener", "@thednp/position-observer"],
    },
    banner: miniBanner.replace("$package", "IIFE"),
    target: "esnext",
    entry: {
      index: "src/index.ts",
    },
    outputOptions: {
      dir: "dist",
      entryFileNames: "index.js",
      codeSplitting: false,
      // replaces vite-plugin-strip-comments `none`
      comments: false,
    },
  },
  ...components.map((name) => {
    return {
      ...baseConfig,
      entry: {
        [name]: `src/components/${name}.ts`,
      },
      deps: {
        neverBundle: true,
      },
      format: "esm" as UserConfig["format"],
      outputOptions: {
        dir: "dist/components/" + name,
        codeSplitting: true,
      },
    } as PackUserConfig;
  }),
];

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {
    ignorePatterns: ["dist/**", "docs/assets/js/**"],
  },
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    ignorePatterns: ["dist/**", "docs/assets/js/**", "test/**"],
    options: { typeAware: true, typeCheck: true },
  },
  test: {
    css: true,
    globals: true,
    coverage: {
      provider: "istanbul",
      reporter: ["html", "text", "lcov"],
      enabled: true,
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/util/init.ts"],
    },
    browser: {
      enabled: true,
      provider: playwright({}),
      instances: [{ browser: "chromium" }],
      ui: false,
      headless: true,
    },
  },
  build: {
    minify: "oxc",
  },
  pack: packConfig,
  base: "./",
  resolve: {
    alias: {
      "~": resolve(__dirname, "src"),
    },
  },
});
