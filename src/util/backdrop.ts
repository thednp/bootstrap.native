import {
  addClass,
  getDocument,
  getDocumentBody,
  hasClass,
  querySelector,
  reflow,
  removeClass,
} from "@thednp/shorty";

import fadeClass from "../strings/fadeClass.ts";
import showClass from "../strings/showClass.ts";
import modalString from "../strings/modalString.ts";
import offcanvasString from "../strings/offcanvasString.ts";
import { resetScrollbar } from "./scrollbar.ts";
import createHTMLElement from "./createHTMLElement.ts";
import { appendPopup, removePopup } from "./popupContainer.ts";

const backdropString = "backdrop";
const modalBackdropClass = `${modalString}-${backdropString}`;
const offcanvasBackdropClass = `${offcanvasString}-${backdropString}`;
const modalActiveSelector = `.${modalString}.${showClass}`;
const offcanvasActiveSelector = `.${offcanvasString}.${showClass}`;

// any document would suffice
const overlay = createHTMLElement("div");

/** The element most recently opened with an overlay, if still open. */
let currentOpenElement: HTMLElement | null = null;

/**
 * Returns the current active modal / offcancas element.
 *
 * @param element the context element
 * @returns the requested element
 */
const getCurrentOpen = (element?: Element) => {
  // fast path: tracked element is still connected and shown
  // (stale references are re-checked on every call, so no clearing needed)
  if (currentOpenElement?.isConnected && hasClass(currentOpenElement, showClass)) {
    return currentOpenElement;
  }
  return querySelector(`${modalActiveSelector},${offcanvasActiveSelector}`, getDocument(element));
};

/**
 * Toogles from a Modal overlay to an Offcanvas, or vice-versa.
 *
 * @param isModal
 */
const toggleOverlayType = (isModal?: boolean) => {
  const targetClass = isModal ? modalBackdropClass : offcanvasBackdropClass;
  [modalBackdropClass, offcanvasBackdropClass].forEach((c) => {
    removeClass(overlay, c);
  });
  addClass(overlay, targetClass);
};

/**
 * Append the overlay to DOM.
 *
 * @param element
 * @param hasFade
 * @param isModal
 */
const appendOverlay = (element: Element, hasFade: boolean, isModal?: boolean) => {
  toggleOverlayType(isModal);
  appendPopup(overlay, getDocumentBody(element));
  currentOpenElement = element as HTMLElement;
  if (hasFade) addClass(overlay, fadeClass);
};

/**
 * Shows the overlay to the user.
 */
const showOverlay = () => {
  if (!hasClass(overlay, showClass)) {
    addClass(overlay, showClass);
    reflow(overlay);
  }
};

/**
 * Hides the overlay from the user.
 */
const hideOverlay = () => {
  removeClass(overlay, showClass);
};

/**
 * Removes the overlay from DOM.
 *
 * @param element
 */
const removeOverlay = (element?: Element): void => {
  if (!getCurrentOpen(element)) {
    removeClass(overlay, fadeClass);
    removePopup(overlay, getDocumentBody(element));
    resetScrollbar(element);
  }
};

export {
  appendOverlay,
  getCurrentOpen,
  hideOverlay,
  modalActiveSelector,
  modalBackdropClass,
  offcanvasActiveSelector,
  offcanvasBackdropClass,
  overlay,
  removeOverlay,
  showOverlay,
  toggleOverlayType,
};
