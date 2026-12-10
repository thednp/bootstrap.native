# Frameworks

How to use **bootstrap.native** with modern frameworks and bundlers. The
package is **ESM-only** (`"type": "module"`), ships one module per component,
and initializes automatically through the DATA API — most of the time you only
need to import it once.

## General rules

- **Import once, early.** The library auto-initializes all components found in
  the DOM via their `data-bs-toggle` / `data-bs-target` attributes.
- **Framework-managed DOM needs manual init.** Elements rendered by your
  framework after load are not auto-initialized — either call
  `BSN.initCallback(container)` or instantiate the component class yourself.
- **Dispose on teardown.** When your framework removes an element that holds a
  live component, call `instance.dispose()` to detach its listeners.
- **No SSR.** The library touches `document` on import; only import it in
  client/browser code (see [SSR](#ssr-nextjs-nuxt-astro)).

## React

```jsx
import { useEffect, useRef } from "react";
import Offcanvas from "bootstrap.native/offcanvas";

function MyOffcanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const instance = new Offcanvas(ref.current);
    return () => instance.dispose(); // cleanup on unmount
  }, []);

  return (
    <div className="offcanvas offcanvas-start" ref={ref}>
      {/* ... */}
    </div>
  );
}
```

In React **StrictMode**, effects run twice in development — the component
constructor handles re-initialization gracefully, but always keep the
`dispose()` cleanup so listeners don't stack up.

Prefer the DATA API for static markup: import the bundle once
(`import "bootstrap.native";`) and let the attributes do the work.

## Vue 3

```vue
<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import Offcanvas from "bootstrap.native/offcanvas";

const el = ref(null);
let instance;

onMounted(() => {
  instance = new Offcanvas(el.value);
});

onBeforeUnmount(() => instance?.dispose());
</script>

<template>
  <div class="offcanvas offcanvas-start" ref="el"><!-- ... --></div>
</template>
```

## Angular

```ts
import { Component, ElementRef, OnDestroy, AfterViewInit, ViewChild } from "@angular/core";
import Offcanvas from "bootstrap.native/offcanvas";

@Component({ selector: "my-offcanvas", template: "<div #el><!-- ... --></div>" })
export class MyOffcanvasComponent implements AfterViewInit, OnDestroy {
  @ViewChild("el") el!: ElementRef<HTMLElement>;
  private instance?: Offcanvas;

  ngAfterViewInit() {
    this.instance = new Offcanvas(this.el.nativeElement);
  }

  ngOnDestroy() {
    this.instance?.dispose();
  }
}
```

## Svelte

```svelte
<script>
  import { onMount } from "svelte";
  import Offcanvas from "bootstrap.native/offcanvas";

  let el;
  onMount(() => {
    const instance = new Offcanvas(el);
    return () => instance.dispose();
  });
</script>

<div class="offcanvas offcanvas-start" bind:this={el}><!-- ... --></div>
```

## Solid

```jsx
import { onSettled } from "solid-js";
import Offcanvas from "bootstrap.native/offcanvas";

function MyOffcanvas() {
  let el;

  onSettled(() => {
    const instance = new Offcanvas(el);
    return () => instance.dispose();
  });

  return (
    <div class="offcanvas offcanvas-start" ref={el}>
      {/* ... */}
    </div>
  );
}
```

## SSR (Next.js, Nuxt, Astro)

Importing the package in server code throws (`document is not defined`).
Always import it inside client code:

```jsx
"use client";
import { useEffect, useRef } from "react";

export default function Modal() {
  const ref = useRef(null);

  useEffect(() => {
    let instance;
    (async () => {
      const { default: Modal } = await import("bootstrap.native/modal");
      instance = new Modal(ref.current);
    })();
    return () => instance?.dispose();
  }, []);

  return <div className="modal" ref={ref}><!-- ... --></div>;
}
```

The same applies to Nuxt (`.client` components or `onMounted`) and Astro
(client-side scripts).

## Bundlers

Because each component is an individual ES module, bundlers tree-shake
everything you don't use:

```js
import Alert from "bootstrap.native/alert"; // ~5Kb min+gzip
import "bootstrap.native"; // full bundle
```

Works out of the box with **Vite**, **webpack 5+**, **esbuild**, **Rolldown**
and **Rspack**. There is no CSS shipped by this library — use the official
Bootstrap stylesheet.

## CDN, no build step

`dist/index.js` is the **IIFE bundle**: a plain `<script>` file (not an ES
module — don't `import` it) that exposes the `BSN` global. Load it after
Bootstrap's CSS and before your own scripts:

```markup
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5/dist/css/bootstrap.min.css" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5/dist/js/bootstrap.bundle.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/bootstrap.native@latest/dist/index.js"></script>
<script>
  // everything is available on the BSN global
  document.querySelector("#myModal").addEventListener("shown.bs.modal", () => {});
</script>
```

With the script tag the components initialize automatically — no `new`
required for attribute-driven markup. Inside a bundler, prefer the ESM entry
(`bootstrap.native`) so unused components are tree-shaken away.

## Turbo / Turbolinks / AJAX content

Frameworks that swap DOM without a full page load should re-initialize after
each render and dispose removed components:

```js
document.addEventListener("turbo:load", () => {
  BSN.initCallback(document.body);
});
```

See [dynamic content](QUICKSTART.md#dynamic-content) for the full pattern,
including `BSN.removeDataAPI()`.

## Common pitfalls

- **Styling relies on Bootstrap's CSS** — components toggle classes such as
  `show`, `fade`, `collapsing`; without the Bootstrap stylesheet transitions
  and visibility will look broken.
- **Double initialization** — the constructor reuses existing instances per
  element, but avoid initializing the same node in more than one framework
  lifecycle hook.
- **jQuery plugins are not compatible** — this library has its own events and
  methods, see the [FAQ](FAQ.md#whats-different-with-the-jquery-plugins).

Was this helpful or you want to
[report an error](https://github.com/thednp/bootstrap.native/issues)?
