/* Native JavaScript for Bootstrap 5 | Tab
------------------------------------------ */
import {
  addClass,
  ariaSelected,
  closest,
  createCustomEvent,
  dispatchEvent,
  emulateTransitionEnd,
  getElementsByClassName,
  getInstance,
  hasClass,
  isHTMLElement,
  mouseclickEvent,
  MouseEvent,
  querySelector,
  reflow,
  removeClass,
  setAttribute,
  Timer,
} from "@thednp/shorty";

import { addListener, removeListener } from "@thednp/event-listener";

import collapsingClass from "~/strings/collapsingClass";
import activeClass from "~/strings/activeClass";
import fadeClass from "~/strings/fadeClass";
import showClass from "~/strings/showClass";
import dropdownClasses from "~/strings/dropdownClasses";
import dataBsToggle from "~/strings/dataBsToggle";
import tabString from "~/strings/tabString";
import tabComponent from "~/strings/tabComponent";
import getTargetElement from "~/util/getTargetElement";
import { MIN_DELAY_MS, TAB_HEIGHT_ANIMATION_MS } from "~/util/constants";
import BaseComponent from "./base-component.ts";
import type { /* TabOptions, */ TabEvent } from "~/interface/tab";

// TAB PRIVATE GC
// ================
const tabSelector = `[${dataBsToggle}="${tabString}"]`;

/**
 * Static method which returns an existing `Tab` instance associated
 * to a target `Element`.
 */
const getTabInstance = (element: Element) => getInstance<Tab>(element, tabComponent);

/** A `Tab` initialization callback. */
const tabInitCallback = (element: Element) => new Tab(element);

type TabEventProps = {
  relatedTarget: (Element & EventTarget) | undefined;
};

// TAB CUSTOM EVENTS
// =================
/** Returns a fresh `show.bs.tab` event, so `defaultPrevented`
 * does not leak between dispatches. */
const showTabEvent = (props?: TabEventProps) =>
  createCustomEvent<TabEventProps, TabEvent>(`show.bs.${tabString}`, props);

/** Returns a fresh `shown.bs.tab` event. */
const shownTabEvent = (props?: TabEventProps) =>
  createCustomEvent<TabEventProps, TabEvent>(`shown.bs.${tabString}`, props);

/** Returns a fresh `hide.bs.tab` event. */
const hideTabEvent = (props?: TabEventProps) =>
  createCustomEvent<TabEventProps, TabEvent>(`hide.bs.${tabString}`, props);

/** Returns a fresh `hidden.bs.tab` event. */
const hiddenTabEvent = (props?: TabEventProps) =>
  createCustomEvent<TabEventProps, TabEvent>(`hidden.bs.${tabString}`, props);

interface TabPrivate {
  tab: HTMLElement | null;
  content: HTMLElement | null;
  currentHeight: number;
  nextHeight: number;
}

/**
 * Stores the current active tab and its content
 * for a given `.nav` element.
 */
const tabPrivate: WeakMap<HTMLElement, TabPrivate> = new WeakMap();

// TAB PRIVATE METHODS
// ===================
/**
 * Executes after tab transition has finished.
 *
 * @param self the `Tab` instance
 */
const triggerTabEnd = (self: Tab) => {
  const { tabContent, nav } = self;

  // istanbul ignore else @preserve
  if (tabContent && hasClass(tabContent, collapsingClass)) {
    tabContent.style.height = "";
    removeClass(tabContent, collapsingClass);
  }

  // istanbul ignore else @preserve
  if (nav) Timer.clear(nav);
};

/**
 * Executes before showing the tab content.
 *
 * @param self the `Tab` instance
 */
const triggerTabShow = (self: Tab) => {
  const { element, tabContent, content: nextContent, nav } = self;
  const { tab } = (isHTMLElement(nav) && tabPrivate.get(nav)) ||
    // istanbul ignore next @preserve
    { tab: null };

  // istanbul ignore else @preserve
  if (tabContent && nextContent && hasClass(nextContent, fadeClass)) {
    const { currentHeight, nextHeight } = tabPrivate.get(element) ||
      // istanbul ignore next @preserve
      { currentHeight: 0, nextHeight: 0 };
    // istanbul ignore else @preserve: vitest won't validate this branch
    if (currentHeight !== nextHeight) {
      // enables height animation
      setTimeout(() => {
        tabContent.style.height = `${nextHeight}px`;
        reflow(tabContent);
        emulateTransitionEnd(tabContent, () => triggerTabEnd(self));
      }, TAB_HEIGHT_ANIMATION_MS);
    } else {
      triggerTabEnd(self);
    }
  } else if (nav) Timer.clear(nav);

  dispatchEvent(element, shownTabEvent({ relatedTarget: tab as HTMLElement | undefined }));
};

/**
 * Executes before hiding the tab.
 *
 * @param self the `Tab` instance
 */
const triggerTabHide = (self: Tab) => {
  const { element, content: nextContent, tabContent, nav } = self;
  const { tab, content } = (nav && tabPrivate.get(nav)) ||
    // istanbul ignore next @preserve
    { tab: null, content: null };
  let currentHeight = 0;

  // istanbul ignore else @preserve
  if (tabContent && nextContent && hasClass(nextContent, fadeClass)) {
    [content, nextContent].forEach((c) => {
      // istanbul ignore else @preserve
      if (c) addClass(c, "overflow-hidden");
    });
    // istanbul ignore next @preserve
    currentHeight = content ? content.scrollHeight : 0;
  }

  // update relatedTarget and dispatch event
  const showEvent = showTabEvent({ relatedTarget: tab as HTMLElement | undefined });
  dispatchEvent(element, showEvent);

  // istanbul ignore if @preserve
  if (showEvent.defaultPrevented) return;
  // istanbul ignore else @preserve
  if (nextContent) addClass(nextContent, activeClass);
  // istanbul ignore else @preserve
  if (content) removeClass(content, activeClass);

  // istanbul ignore else @preserve
  if (tabContent && nextContent && hasClass(nextContent, fadeClass)) {
    const nextHeight = nextContent.scrollHeight;
    tabPrivate.set(element, {
      currentHeight,
      nextHeight,
      tab: null,
      content: null,
    });

    addClass(tabContent, collapsingClass);
    tabContent.style.height = `${currentHeight}px`;
    reflow(tabContent);
    [content, nextContent].forEach((c) => {
      // istanbul ignore else @preserve
      if (c) removeClass(c, "overflow-hidden");
    });
  }

  if (nextContent && hasClass(nextContent, fadeClass)) {
    setTimeout(() => {
      addClass(nextContent, showClass);
      emulateTransitionEnd(nextContent, () => {
        triggerTabShow(self);
      });
    }, 1);
  } else {
    // istanbul ignore else @preserve
    if (nextContent) addClass(nextContent, showClass);
    triggerTabShow(self);
  }

  // istanbul ignore else @preserve
  if (tab) dispatchEvent(tab, hiddenTabEvent({ relatedTarget: element as HTMLElement }));
};

/**
 * Returns the current active tab and its target content.
 *
 * @param self the `Tab` instance
 * @returns the query result
 */
const getActiveTab = (self: Tab): { tab: HTMLElement | null; content: HTMLElement | null } => {
  const { nav } = self;
  // istanbul ignore next @preserve
  if (!isHTMLElement(nav)) {
    return { tab: null, content: null };
  }

  const activeTabs = getElementsByClassName<HTMLElement>(activeClass, nav);
  let tab: HTMLElement | null = null;
  // istanbul ignore else @preserve
  if (
    activeTabs.length === 1 &&
    !dropdownClasses.some((c) => hasClass(activeTabs[0].parentElement as HTMLElement, c))
  ) {
    [tab] = activeTabs;
  } else if (activeTabs.length > 1) {
    tab = activeTabs[activeTabs.length - 1];
  }
  const content = isHTMLElement(tab) ? getTargetElement(tab) : null;
  return { tab, content };
};

/**
 * Returns a parent dropdown.
 *
 * @param element the `Tab` element
 * @returns the parent dropdown
 */
/** Selector matching any dropdown parent (`.dropdown`, `.dropup`, …). */
const dropdownParentSelector = `.${dropdownClasses.join(",.")}`;

const getParentDropdown = (element?: HTMLElement) => {
  // istanbul ignore next @preserve
  if (!isHTMLElement(element)) return null;
  const dropdown = closest(element, dropdownParentSelector);
  return dropdown ? querySelector<HTMLElement>(`.${dropdownClasses[0]}-toggle`, dropdown) : null;
};

// TAB EVENT HANDLER
// =================
/**
 * Handles the `click` event listener.
 *
 * @param e the `Event` object
 */
const tabClickHandler = (e: MouseEvent<Element>) => {
  // fall back to the element the listener is attached to, so tabs
  // constructed manually without `data-bs-toggle="tab"` still respond
  const element = closest(e.target, tabSelector) || (e.currentTarget as Element | null);
  const self = element && getTabInstance(element);

  // istanbul ignore if @preserve
  if (!self) return;
  e.preventDefault();
  self.show();
};

// TAB DEFINITION
// ==============
/** Creates a new `Tab` instance. */
export default class Tab extends BaseComponent {
  static selector = tabSelector;
  static init = tabInitCallback;
  static getInstance = getTabInstance;
  declare element: HTMLElement;
  declare nav: HTMLElement | null;
  declare content: HTMLElement | null;
  declare tabContent: HTMLElement | null;
  declare nextContent: HTMLElement | null;
  declare dropdown: HTMLElement | null;

  /** @param target the target element */
  constructor(target: Element | string) {
    super(target);

    // initialization element
    const { element } = this;
    const content = getTargetElement(element);

    // no point initializing a tab without a corresponding content
    // istanbul ignore else @preserve
    if (!content) return;

    const nav = closest<HTMLElement>(element, ".nav");
    const container = closest<HTMLElement>(content as HTMLElement, ".tab-content");

    this.nav = nav;
    this.content = content;
    this.tabContent = container;

    // event targets
    this.dropdown = getParentDropdown(element);

    // show first Tab instance of none is shown
    // suggested on #432
    const { tab } = getActiveTab(this);
    if (nav && !tab) {
      const firstTab = querySelector(tabSelector, nav);
      const firstTabContent = firstTab && getTargetElement(firstTab);

      // istanbul ignore else @preserve
      if (firstTabContent) {
        addClass(firstTab, activeClass);
        addClass(firstTabContent, showClass);
        addClass(firstTabContent, activeClass);
        setAttribute(element, ariaSelected, "true");
      }
    }

    // add event listener
    this._toggleEventListeners(true);
  }

  /**
   * Returns component name string.
   */
  get name() {
    return tabComponent;
  }

  // TAB PUBLIC METHODS
  // ==================
  /** Shows the tab to the user. */
  show() {
    const { element, content: nextContent, nav, dropdown } = this;

    // istanbul ignore else @preserve
    if ((nav && Timer.get(nav)) || hasClass(element, activeClass)) return;
    const { tab, content } = getActiveTab(this);

    // istanbul ignore else @preserve
    if (nav && tab) {
      tabPrivate.set(nav, { tab, content, currentHeight: 0, nextHeight: 0 });
    }

    // istanbul ignore if @preserve
    if (!isHTMLElement(tab)) return;

    const hideEvent = hideTabEvent({ relatedTarget: element as HTMLElement });
    dispatchEvent(tab, hideEvent);

    // istanbul ignore else @preserve
    if (hideEvent.defaultPrevented) return;

    addClass(element, activeClass);
    setAttribute(element, ariaSelected, "true");

    const activeDropdown = isHTMLElement(tab) && getParentDropdown(tab);
    if (activeDropdown && hasClass(activeDropdown, activeClass)) {
      removeClass(activeDropdown, activeClass);
    }

    // istanbul ignore else @preserve
    if (nav) {
      const toggleTab = () => {
        // istanbul ignore else @preserve
        if (tab) {
          removeClass(tab, activeClass);
          setAttribute(tab, ariaSelected, "false");
        }
        if (dropdown && !hasClass(dropdown, activeClass)) {
          addClass(dropdown, activeClass);
        }
      };

      if (
        content &&
        (hasClass(content, fadeClass) || (nextContent && hasClass(nextContent, fadeClass)))
      ) {
        Timer.set(nav, toggleTab, MIN_DELAY_MS);
      } else toggleTab();
    }

    // istanbul ignore else @preserve
    if (content) {
      removeClass(content, showClass);
      if (hasClass(content, fadeClass)) {
        emulateTransitionEnd(content, () => triggerTabHide(this));
      } else {
        triggerTabHide(this);
      }
    }
  }

  /**
   * Toggles on/off the `click` event listener.
   *
   * @param add when `true`, event listener is added
   */
  _toggleEventListeners = (add?: boolean) => {
    const action = add ? addListener : removeListener;
    action(this.element, mouseclickEvent, tabClickHandler);
  };

  /** Removes the `Tab` component from the target element. */
  dispose() {
    const { element, nav } = this;

    tabPrivate.delete(element);
    // istanbul ignore else @preserve
    if (nav) tabPrivate.delete(nav as HTMLElement);

    this._toggleEventListeners();
    super.dispose();
  }
}
