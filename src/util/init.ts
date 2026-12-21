import { Data, querySelectorAll } from "@thednp/shorty";

import { addListener } from "@thednp/event-listener";

import Alert from "../components/alert.ts";
import Button from "../components/button.ts";
import Carousel from "../components/carousel.ts";
import Collapse from "../components/collapse.ts";
import Dropdown from "../components/dropdown.ts";
import Modal from "../components/modal.ts";
import Offcanvas from "../components/offcanvas.ts";
import Popover from "../components/popover.ts";
import ScrollSpy from "../components/scrollspy.ts";
import Tab from "../components/tab.ts";
import Toast from "../components/toast.ts";
import Tooltip from "../components/tooltip.ts";

const componentsList = new Map<
  string,
  | typeof Alert
  | typeof Button
  | typeof Carousel
  | typeof Collapse
  | typeof Dropdown
  | typeof Modal
  | typeof Offcanvas
  | typeof Popover
  | typeof ScrollSpy
  | typeof Tab
  | typeof Toast
  | typeof Tooltip
>();

type Component =
  | Alert
  | Button
  | Carousel
  | Collapse
  | Dropdown
  | Modal
  | Offcanvas
  | Popover
  | ScrollSpy
  | Tab
  | Toast
  | Tooltip;

[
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
].forEach((c) => componentsList.set(c.prototype.name, c));

/**
 * Initialize all matched `Element`s for one component.
 *
 * @param callback
 * @param collection
 */
const initComponentDataAPI = (
  callback: (el: Element) => Component,
  collection: ArrayLike<Element>,
) => {
  Array.from(collection).forEach((x) => {
    // one bad element must not abort initialization of the remaining ones
    // istanbul ignore next @preserve
    try {
      callback(x);
    } catch {
      /* ignore invalid elements */
    }
  });
};

/** Anything disposable (every BSN component instance). */
interface Disposable {
  dispose: () => void;
}

/**
 * Remove one component from a target container element or all in the page.
 *
 * @param component the component name
 * @param context parent `Node`
 */
const removeComponentDataAPI = (component: string, context: ParentNode) => {
  const compData = Data.getAllFor<Disposable>(component);

  if (compData) {
    [...compData].forEach(([element, instance]) => {
      // istanbul ignore else
      if (context.contains(element)) {
        instance.dispose();
      }
    });
  }
};

/**
 * Initialize all BSN components for a target container.
 *
 * @param context parent `Node`
 */
export const initCallback = (context?: ParentNode) => {
  const lookUp = context && context.nodeName ? context : document;

  componentsList.forEach((cs) => {
    initComponentDataAPI(cs.init, querySelectorAll(cs.selector, lookUp));
  });
};

/**
 * Remove all BSN components for a target container.
 *
 * @param context parent `Node`
 */
export const removeDataAPI = (context?: ParentNode) => {
  const lookUp = context && context.nodeName ? context : document;

  componentsList.forEach((comp) => {
    removeComponentDataAPI(comp.prototype.name, lookUp);
  });
};

// Bulk initialize all components
// istanbul ignore else
if (document.body) initCallback();
else {
  addListener(document, "DOMContentLoaded", () => initCallback(), {
    once: true,
  });
}
