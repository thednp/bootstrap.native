# Quick start

## Before you go

Highly recommended read, the [TL;DR](USAGE.md) of this library is actually
cool. This library doesn't require any major third party library like Popper.

## Installation

This package can be installed using npm, pnpm, yarn, bun or deno by using the
commands below.

```bash
npm install bootstrap.native
```

```bash
pnpm add bootstrap.native
```

```bash
yarn add bootstrap.native
```

```bash
bun add bootstrap.native
```

```bash
vp add bootstrap.native
```

## Load from CDN

`dist/index.js` is the **IIFE bundle**: a plain, self-contained `<script>`
(~45Kb minified, ~16Kb gZipped) that exposes everything on the global `BSN`
object — no module loader, bundler or `type="module"` needed. To load the
library from CDN, drop this line below before your ending `<head>` or
`</body>` tag, and before any script that uses `BSN`:

```markup
<script src="https://cdn.jsdelivr.net/npm/bootstrap.native@latest/dist/index.js"></script>
```

Components initialize automatically from their `data-bs-*` attributes. For
ES module usage (`import` statements, tree-shaking, per-component subpaths),
use the npm package instead — see
[Module Exports](USAGE.md#module-exports).

## Working locally

If you have to host the library in your project folders,
[download the package](https://github.com/thednp/bootstrap.native/archive/refs/heads/master.zip)
at Github, unpack it, copy the IIFE bundle `dist/index.js` into your
application's assets folder, then simply drop this line (according to your
application assets folders) before your ending `</body>` tag. You can also
link the library in the `<head>`.

```markup
<script src="../assets/js/index.js"></script>
```

The `/src` folder contains the Typescript source code and cannot be imported.
Only the files specified in the
[module exports](USAGE.md#module-exports) can be imported.

## HTML Basic example

You've linked the library in your page and you're ready to go:

```js
// your script
var myModal = new BSN.Modal("#myModal", options);
```

## Typescript/ESNext Basic Example

You can import the entire library into your application and roll it out:

```js
import * as BSN from "bootstrap.native";

let myBtnInit = new BSN.Button("#myBtnID");
```

Alternatively you can import and use individual components as ESNext modules:

```js
import Button from "bootstrap.native/button";

let myBtnInit = new Button("#myBtnID");
```

## Dynamic Content

Go to the [demo page](https://thednp.github.io/bootstrap.native/), open the
console and type in `BSN` and hit Enter, you get the following object:

```js
/* BSN for Bootstrap 5+
----------------------- */
BSN = {
  Alert,
  Button,
  Carousel,
  Collapse,
  Dropdown,
  Modal,
  Offcanvas,
  Popover,
  ScrollSpy,
  Tab,
  Toast,
  Tooltip,
  initCallback: function (lookup) {},
  removeDataAPI: function (lookup) {},
};
```

You can now use the `initCallback` in combination with various events, like
so:

```javascript
// BSN for Bootstrap 5+
document.addEventListener(
  "eventName",
  function () {
    BSN.initCallback(document.getElementById("myContainer"));
  },
  false,
);
```

You might want to use events like `turbolinks:load` (discussed
[here](https://stackoverflow.com/questions/46857297/bootstrap-native-does-not-work-with-turbo-links/47033647#47033647))
or events triggered by AJAX loading content.

In other cases you may want to remove components from your elements, there is
another callback, `removeDataAPI`, implemented in
[`src/util/init.ts`](https://github.com/thednp/bootstrap.native/blob/master/src/util/init.ts):

```ts
// BSN for Bootstrap 5+
document.addEventListener(
  "eventName",
  function () {
    BSN.removeDataAPI(document.getElementById("myContainer"));
  },
  false,
);
```
