import {
  getDocumentBody,
  getDocumentElement,
  getElementStyle,
  getWindow,
  hasClass,
  querySelectorAll,
  setElementStyle,
} from "@thednp/shorty";

import fixedTopClass from "../strings/fixedTopClass.ts";
import fixedBottomClass from "../strings/fixedBottomClass.ts";
import stickyTopClass from "../strings/stickyTopClass.ts";
import positionStickyClass from "../strings/positionStickyClass.ts";

const fixedItemsSelector = [
  fixedTopClass,
  fixedBottomClass,
  stickyTopClass,
  positionStickyClass,
  "is-fixed",
]
  .map((c) => `.${c}`)
  .join(",");

const stickyClasses = [stickyTopClass, positionStickyClass];

const getFixedItems = (parent?: ParentNode) => [
  ...querySelectorAll<HTMLElement>(fixedItemsSelector, parent),
];

/**
 * Removes *padding* and *overflow* from the `<body>`
 * and all spacing from fixed items.
 *
 * @param element the target modal/offcanvas
 */
export const resetScrollbar = (element?: Element) => {
  const bd = getDocumentBody(element);
  setElementStyle(bd, {
    paddingRight: "",
    overflow: "",
  });

  const fixedItems = getFixedItems(bd);

  // istanbul ignore else @preserve
  if (fixedItems.length) {
    fixedItems.forEach((fixed) => {
      setElementStyle(fixed, {
        paddingRight: "",
        marginRight: "",
      });
    });
  }
};

/**
 * Returns the scrollbar width if the body does overflow
 * the window.
 *
 * @param element target element
 * @returns the scrollbar width value
 */
export const measureScrollbar = (element: Element) => {
  const { clientWidth } = getDocumentElement(element);
  const { innerWidth } = getWindow(element);
  return Math.abs(innerWidth - clientWidth);
};

/**
 * Sets the `<body>` and fixed items style when modal / offcanvas
 * is shown to the user.
 *
 * @param element the target modal/offcanvas
 * @param overflow body does overflow or not
 * @param scrollbarWidth pre-measured scrollbar width to skip a re-measure
 */
export const setScrollbar = (element: Element, overflow?: boolean, scrollbarWidth?: number) => {
  const bd = getDocumentBody(element);
  const bodyPad = parseInt(getElementStyle(bd, "paddingRight"), 10);
  const isOpen = getElementStyle(bd, "overflow") === "hidden";
  // istanbul ignore next @preserve
  const sbWidth = isOpen && bodyPad ? 0 : (scrollbarWidth ?? measureScrollbar(element));
  const fixedItems = getFixedItems(bd);

  // istanbul ignore if @preserve
  if (!overflow) return;

  setElementStyle(bd, {
    overflow: "hidden",
    paddingRight: `${bodyPad + sbWidth}px`,
  });

  // istanbul ignore if @preserve
  if (!fixedItems.length) return;

  // read all values first, then write: avoids read/write interleaving
  // (forced synchronous layouts) per item
  const adjustments = fixedItems.map((fixed) => {
    const isSticky = stickyClasses.some((c) => hasClass(fixed, c));
    return {
      fixed,
      pad: parseInt(getElementStyle(fixed, "paddingRight"), 10) + sbWidth,
      // istanbul ignore else @preserve
      margin: isSticky ? parseInt(getElementStyle(fixed, "marginRight"), 10) - sbWidth : null,
    };
  });

  adjustments.forEach(({ fixed, pad, margin }) => {
    fixed.style.paddingRight = `${pad}px`;
    // istanbul ignore else @preserve
    if (margin !== null) fixed.style.marginRight = `${margin}px`;
  });
};
