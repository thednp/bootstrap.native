/* Native JavaScript for Bootstrap 5 | Dropdown
----------------------------------------------- */
import {
  addClass,
  ariaExpanded,
  closest,
  createCustomEvent,
  CSS4Declaration,
  dispatchEvent,
  focus,
  focusEvent,
  getBoundingClientRect,
  getDocument,
  getDocumentElement,
  getElementsByClassName,
  getElementStyle,
  getInstance,
  hasClass,
  isHTMLElement,
  isRTL,
  keyArrowDown,
  keyArrowUp,
  KeyboardEvent,
  keydownEvent,
  keyEscape,
  keyupEvent,
  mouseclickEvent,
  mousedownEvent,
  MouseEvent,
  ObjectAssign,
  removeClass,
  setAttribute,
  setElementStyle,
} from "@thednp/shorty";

import { addListener, removeListener } from "@thednp/event-listener";
import PositionObserver from "@thednp/position-observer";

import showClass from "~/strings/showClass";
import dataBsToggle from "~/strings/dataBsToggle";
import dropdownClasses from "~/strings/dropdownClasses";
import dropdownComponent from "~/strings/dropdownComponent";
import dropdownMenuClass from "~/strings/dropdownMenuClass";
import isEmptyAnchor from "~/util/isEmptyAnchor";
import isDisabled from "~/util/isDisabled";
import BaseComponent from "./base-component.ts";
import type { DropdownEvent, DropdownOptions } from "~/interface/dropdown";

// DROPDOWN PRIVATE GC
// ===================
const [dropdownString, dropupString, dropstartString, dropendString] = dropdownClasses;
const dropdownSelector = `[${dataBsToggle}="${dropdownString}"]`;

/**
 * Static method which returns an existing `Dropdown` instance associated
 * to a target `Element`.
 */
const getDropdownInstance = (element: Element) => getInstance<Dropdown>(element, dropdownComponent);

/**
 * A `Dropdown` initialization callback.
 */
const dropdownInitCallback = (element: Element) => new Dropdown(element);

// DROPDOWN PRIVATE GC
// ===================
// const dropdownMenuStartClass = `${dropdownMenuClass}-start`;
const dropdownMenuEndClass = `${dropdownMenuClass}-end`;
const verticalClass = [dropdownString, dropupString];
const horizontalClass = [dropstartString, dropendString];
const menuFocusTags = ["A", "BUTTON"];

const dropdownDefaults = {
  offset: 5, // [number] 5(px)
  display: "dynamic", // [dynamic|static]
};

type DropdownEventProps = { relatedTarget: Element & EventTarget };

// DROPDOWN CUSTOM EVENTS
// ======================
/** Returns a fresh `show.bs.dropdown` event, so `defaultPrevented`
 * does not leak between dispatches. */
const showDropdownEvent = (props?: DropdownEventProps) =>
  createCustomEvent<DropdownEventProps, DropdownEvent>(`show.bs.${dropdownString}`, props);

/** Returns a fresh `shown.bs.dropdown` event. */
const shownDropdownEvent = (props?: DropdownEventProps) =>
  createCustomEvent<DropdownEventProps, DropdownEvent>(`shown.bs.${dropdownString}`, props);

/** Returns a fresh `hide.bs.dropdown` event. */
const hideDropdownEvent = (props?: DropdownEventProps) =>
  createCustomEvent<DropdownEventProps, DropdownEvent>(`hide.bs.${dropdownString}`, props);

/** Returns a fresh `hidden.bs.dropdown` event. */
const hiddenDropdownEvent = (props?: DropdownEventProps) =>
  createCustomEvent<DropdownEventProps, DropdownEvent>(`hidden.bs.${dropdownString}`, props);

/** Returns a fresh `updated.bs.dropdown` event. */
const updatedDropdownEvent = (props?: DropdownEventProps) =>
  createCustomEvent<DropdownEventProps, DropdownEvent>(`updated.bs.${dropdownString}`, props);

// DROPDOWN PRIVATE METHODS
// ========================
/**
 * Apply specific style or class names to a `.dropdown-menu` to automatically
 * accomodate the layout and the page scroll.
 *
 * @param self the `Dropdown` instance
 */
const styleDropdown = (self: Dropdown) => {
  const { element, menu, parentElement, options } = self;
  const { offset } = options;
  // don't apply any style on mobile view
  // istanbul ignore if @preserve: this test requires a navbar
  if (getElementStyle(menu, "position") === "static") return;

  const RTL = isRTL(element);
  const menuEnd = hasClass(menu, dropdownMenuEndClass);

  // reset menu offset and position (single write phase)
  setElementStyle(menu, { margin: "", top: "", bottom: "", left: "", right: "" });

  // set initial position class
  // take into account .btn-group parent as .dropdown
  // this requires navbar/btn-group/input-group
  // istanbul ignore next @preserve - fallback position
  let positionClass = dropdownClasses.find((c) => hasClass(parentElement, c)) || dropdownString;

  const dropdownMargin: { [key: string]: number[] } = {
    dropdown: [offset, 0, 0],
    dropup: [0, 0, offset],
    dropstart: RTL ? [-1, 0, 0, offset] : [-1, offset, 0],
    dropend: RTL ? [-1, offset, 0] : [-1, 0, 0, offset],
  };

  const dropdownPosition: { [key: string]: Partial<CSS4Declaration> } = {
    dropdown: { top: "100%" },
    dropup: { top: "auto", bottom: "100%" },
    dropstart: RTL ? { left: "100%", right: "auto" } : { left: "auto", right: "100%" },
    dropend: RTL ? { left: "auto", right: "100%" } : { left: "100%", right: "auto" },
    menuStart: RTL ? { right: "0", left: "auto" } : { right: "auto", left: "0" },
    menuEnd: RTL ? { right: "auto", left: "0" } : { right: "0", left: "auto" },
  };

  const { offsetWidth: menuWidth, offsetHeight: menuHeight } = menu;

  const { clientWidth, clientHeight } = getDocumentElement(element);
  const {
    left: targetLeft,
    top: targetTop,
    width: targetWidth,
    height: targetHeight,
  } = getBoundingClientRect(element);

  // dropstart | dropend
  const leftFullExceed = targetLeft - menuWidth - offset < 0;
  // dropend
  const rightFullExceed = targetLeft + menuWidth + targetWidth + offset >= clientWidth;
  // dropstart | dropend
  const bottomExceed = targetTop + menuHeight + offset >= clientHeight;
  // dropdown
  const bottomFullExceed = targetTop + menuHeight + targetHeight + offset >= clientHeight;
  // dropup
  const topExceed = targetTop - menuHeight - offset < 0;
  // dropdown / dropup
  const leftExceed =
    ((!RTL && menuEnd) || (RTL && !menuEnd)) && targetLeft + targetWidth - menuWidth < 0;
  const rightExceed =
    ((RTL && menuEnd) || (!RTL && !menuEnd)) && targetLeft + menuWidth >= clientWidth;

  // recompute position
  // handle RTL as well
  if (horizontalClass.includes(positionClass) && leftFullExceed && rightFullExceed) {
    positionClass = dropdownString;
  }
  if (positionClass === dropstartString && (!RTL ? leftFullExceed : rightFullExceed)) {
    positionClass = dropendString;
  }
  if (positionClass === dropendString && (RTL ? leftFullExceed : rightFullExceed)) {
    positionClass = dropstartString;
  }
  if (positionClass === dropupString && topExceed && !bottomFullExceed) {
    positionClass = dropdownString;
  }
  if (positionClass === dropdownString && bottomFullExceed && !topExceed) {
    positionClass = dropupString;
  }

  // override position for horizontal classes
  if (horizontalClass.includes(positionClass) && bottomExceed) {
    ObjectAssign(dropdownPosition[positionClass], {
      top: "auto",
      bottom: 0,
    });
  }

  // override position for vertical classes
  if (verticalClass.includes(positionClass) && (leftExceed || rightExceed)) {
    // don't realign when menu is wider than window
    // in both RTL and non-RTL readability is KING
    let posAjust: { left: "auto" | number; right: "auto" | number } | undefined = {
      left: "auto",
      right: "auto",
    };
    /* istanbul ignore else @preserve */
    if (!leftExceed && rightExceed && !RTL) {
      posAjust = { left: "auto", right: 0 };
    }
    /* istanbul ignore else @preserve */
    if (leftExceed && !rightExceed && RTL) {
      posAjust = { left: 0, right: "auto" };
    }
    /* istanbul ignore else @preserve */
    if (posAjust) {
      ObjectAssign(dropdownPosition[positionClass], posAjust);
    }
  }

  const margins: number[] = dropdownMargin[positionClass];
  setElementStyle(menu, {
    ...dropdownPosition[positionClass],
    margin: `${margins.map((x) => (x ? `${x}px` : x)).join(" ")}`,
  });

  // override dropdown-menu-start | dropdown-menu-end
  if (verticalClass.includes(positionClass) && menuEnd) {
    // istanbul ignore else @preserve
    if (menuEnd) {
      // istanbul ignore next @preserve
      const endAdjust = (!RTL && leftExceed) || (RTL && rightExceed) ? "menuStart" : "menuEnd";
      setElementStyle(menu, dropdownPosition[endAdjust]);
    }
  }
  // trigger updated event
  dispatchEvent(parentElement, updatedDropdownEvent({ relatedTarget: element }));
};

/**
 * Returns an `Array` of focusable items in the given dropdown-menu.
 *
 * @param menu the target menu
 * @returns all children of the dropdown menu
 */
/** Per-menu item cache, invalidated on each `show()`. */
const menuItemsCache = new WeakMap<HTMLElement, HTMLElement[]>();

const getMenuItems = (menu: HTMLElement) => {
  const cached = menuItemsCache.get(menu);

  // istanbul ignore else @preserve
  if (cached) return cached;

  const items = Array.from(menu.children)
    .map((c) => {
      if (c && menuFocusTags.includes(c.tagName)) return c as HTMLElement;
      const { firstElementChild } = c;
      if (firstElementChild && menuFocusTags.includes(firstElementChild.tagName)) {
        return firstElementChild as HTMLElement;
      }
      return null;
    })
    .filter((c) => c) as HTMLElement[];

  menuItemsCache.set(menu, items);
  return items;
};

/**
 * Toggles on/off the listeners for the events that close the dropdown
 * as well as event that request a new position for the dropdown.
 *
 * @param {Dropdown} self the `Dropdown` instance
 */
const toggleDropdownDismiss = (self: Dropdown) => {
  const { element, options, menu } = self;
  const action = self.open ? addListener : removeListener;
  const doc = getDocument(element);

  action(doc, mouseclickEvent, dropdownDismissHandler);
  action(doc, focusEvent, dropdownDismissHandler);
  action(doc, keydownEvent, dropdownPreventScroll);
  action(doc, keyupEvent, dropdownKeyHandler);

  // istanbul ignore else @preserve
  if (options.display === "dynamic") {
    if (self.open) self._observer.observe(menu);
    else self._observer.disconnect();
  }
};

/** The currently open dropdown instance (tracked in `show()`/`hide()`). */
let openDropdown: Dropdown | undefined;

/**
 * Returns the currently open dropdown's toggle element, if any.
 * Tracked on the instance instead of scanning the document per input event.
 *
 * @param _element unused, kept for existing call sites
 * @returns the query result
 */
const getCurrentOpenDropdown = (_element: Element): Element | undefined => openDropdown?.element;

// DROPDOWN EVENT HANDLERS
// =======================
/**
 * Handles the `click` event for the `Dropdown` instance.
 *
 * @param e event object
 */
const dropdownDismissHandler = (e: MouseEvent) => {
  const { target, type } = e;

  // istanbul ignore if @preserve
  if (!isHTMLElement(target)) return;

  // some weird FF bug #409
  const element = getCurrentOpenDropdown(target);
  const self = element && getDropdownInstance(element);

  // istanbul ignore if @preserve
  if (!self) return;

  const { parentElement, menu } = self;

  const isForm =
    parentElement &&
    parentElement.contains(target) &&
    (target.tagName === "form" || closest(target, "form") !== null);

  if ([mouseclickEvent, mousedownEvent].includes(type) && isEmptyAnchor(target)) {
    e.preventDefault();
  }

  // istanbul ignore else @preserve
  if (!isForm && type !== focusEvent && target !== element && target !== menu) {
    self.hide();
  }
};

/**
 * Handles `click` event listener for `Dropdown`.
 *
 * @param e event object
 */
function dropdownClickHandler(this: HTMLElement, e: MouseEvent<HTMLElement>) {
  const self = getDropdownInstance(this);

  // istanbul ignore if @preserve
  if (isDisabled(this)) return;
  // istanbul ignore if @preserve
  if (!self) return;

  e.stopPropagation();
  self.toggle();
  // istanbul ignore else @preserve
  if (isEmptyAnchor(this)) e.preventDefault();
}

/**
 * Prevents scroll when dropdown-menu is visible.
 *
 * @param e event object
 */
const dropdownPreventScroll = (e: KeyboardEvent) => {
  // istanbul ignore else @preserve
  if ([keyArrowDown, keyArrowUp].includes(e.code)) e.preventDefault();
};

/**
 * Handles keyboard `keydown` events for `Dropdown`.
 *
 * @param e keyboard key
 */
function dropdownKeyHandler(this: Element, e: KeyboardEvent) {
  const { code } = e;
  const element = getCurrentOpenDropdown(this) as HTMLElement;
  /* istanbul ignore if @preserve */
  if (!element) return;

  const self = getDropdownInstance(element);
  const { activeElement } = getDocument(element);

  // istanbul ignore if @preserve
  if (!self || !activeElement) return;

  const { menu, open } = self;
  const menuItems = getMenuItems(menu);

  // arrow up & down
  if (menuItems && menuItems.length && [keyArrowDown, keyArrowUp].includes(code)) {
    let idx = menuItems.indexOf(activeElement as HTMLElement);
    // istanbul ignore else @preserve
    if (activeElement === element) {
      idx = 0;
    } else if (code === keyArrowUp) {
      idx = idx > 1 ? idx - 1 : 0;
    } else if (code === keyArrowDown) {
      idx = idx < menuItems.length - 1 ? idx + 1 : idx;
    }
    // istanbul ignore else @preserve
    if (menuItems[idx]) focus(menuItems[idx] as HTMLElement);
  }

  if (keyEscape === code && open) {
    self.toggle();
    focus(element);
  }
}

// DROPDOWN DEFINITION
// ===================
/** Returns a new Dropdown instance. */
export default class Dropdown extends BaseComponent {
  static selector = dropdownSelector;
  static init = dropdownInitCallback;
  static getInstance = getDropdownInstance;
  declare element: HTMLElement;
  declare options: DropdownOptions;
  declare open: boolean;
  declare parentElement: HTMLElement;
  declare menu: HTMLElement;
  declare _observer: PositionObserver;

  /**
   * @param target Element or string selector
   * @param config the instance options
   */
  constructor(target: Element | string, config?: Partial<DropdownOptions>) {
    super(target, config);

    // initialization element
    const { parentElement } = this.element;
    const [menu] = getElementsByClassName<HTMLElement>(
      dropdownMenuClass,
      parentElement as ParentNode,
    );

    // invalidate when dropdown-menu is missing
    // istanbul ignore if @preserve
    if (!menu) return;

    // set targets
    this.parentElement = parentElement as HTMLElement;
    this.menu = menu;
    this._observer = new PositionObserver(() => styleDropdown(this));

    // add event listener
    this._toggleEventListeners(true);
  }

  /**
   * Returns component name string.
   */
  get name() {
    return dropdownComponent;
  }
  /**
   * Returns component default options.
   */
  get defaults() {
    return dropdownDefaults;
  }

  // DROPDOWN PUBLIC METHODS
  // =======================
  /** Shows/hides the dropdown menu to the user. */
  toggle() {
    if (this.open) this.hide();
    else this.show();
  }

  /** Shows the dropdown menu to the user. */
  show() {
    const { element, open, menu, parentElement } = this;

    // istanbul ignore if @preserve
    if (open) return;
    const currentElement = getCurrentOpenDropdown(element);
    const currentInstance = currentElement && getDropdownInstance(currentElement);
    if (currentInstance) currentInstance.hide();

    // dispatch event
    const showEvent = showDropdownEvent({ relatedTarget: element });
    dispatchEvent(parentElement, showEvent);
    // istanbul ignore if @preserve
    if (showEvent.defaultPrevented) return;

    addClass(menu, showClass);
    addClass(parentElement, showClass);
    setAttribute(element, ariaExpanded, "true");

    // change menu position
    styleDropdown(this);

    this.open = !open;
    // eslint-disable-next-line -- track the currently open instance
    openDropdown = this;
    menuItemsCache.delete(menu);

    focus(element); // focus the element
    toggleDropdownDismiss(this);
    dispatchEvent(parentElement, shownDropdownEvent({ relatedTarget: element }));
  }

  /** Hides the dropdown menu from the user. */
  hide() {
    const { element, open, menu, parentElement } = this;

    // istanbul ignore if @preserve
    if (!open) return;

    const hideEvent = hideDropdownEvent({ relatedTarget: element as HTMLElement });
    dispatchEvent(parentElement, hideEvent);
    // istanbul ignore if @preserve
    if (hideEvent.defaultPrevented) return;

    removeClass(menu, showClass);
    removeClass(parentElement, showClass);
    setAttribute(element, ariaExpanded, "false");

    this.open = !open;

    // istanbul ignore else @preserve
    if (openDropdown === this) openDropdown = undefined;

    // only re-attach handler if the instance is not disposed
    toggleDropdownDismiss(this);
    dispatchEvent(parentElement, hiddenDropdownEvent({ relatedTarget: element as HTMLElement }));
  }

  /**
   * Toggles on/off the `click` event listener of the `Dropdown`.
   *
   * @param add when `true`, it will add the event listener
   */
  _toggleEventListeners = (add?: boolean) => {
    const action = add ? addListener : removeListener;
    action(this.element, mouseclickEvent, dropdownClickHandler);
  };

  /** Removes the `Dropdown` component from the target element. */
  dispose() {
    if (this.open) this.hide();

    this._toggleEventListeners();
    super.dispose();
  }
}
