import { MouseEvent } from "@thednp/shorty";
import PositionObserver from "@thednp/position-observer";
interface BaseOptions {
  [key: string]: unknown;
}
/** Returns a new `BaseComponent` instance. */
declare class BaseComponent {
  element: Element;
  options?: BaseOptions;
  /**
   * @param target `Element` or selector string
   * @param config component instance options
   */
  constructor(target: Element | string, config?: BaseOptions);
  get version(): string;
  get name(): string;
  get defaults(): {};
  /** just to have something to extend from */
  _toggleEventListeners: () => void;
  /** Removes component from target element. */
  dispose(): void;
}
interface ScrollSpyOptions extends BaseOptions {
  offset: number;
  target: HTMLElement | string;
  threshold: number | number[];
  rootMargin: string;
}
/**
 * Static method which returns an existing `ScrollSpy` instance associated
 * to a target `Element`.
 */
declare const getScrollSpyInstance: (element: Element) => ScrollSpy | null;
/**
 * A `ScrollSpy` initialization callback.
 */
declare const scrollspyInitCallback: (element: Element) => ScrollSpy;
/** Returns a new `ScrollSpy` instance. */
export default class ScrollSpy extends BaseComponent {
  static selector: string;
  static init: typeof scrollspyInitCallback;
  static getInstance: typeof getScrollSpyInstance;
  element: HTMLElement;
  options: ScrollSpyOptions;
  target: HTMLElement;
  scrollTarget: HTMLElement;
  _itemsLength: number;
  _activeItem: HTMLElement | null;
  _observables: Map<HTMLElement, HTMLElement>;
  _linksLength?: number;
  _lastScrollTop?: number;
  _observer: PositionObserver;
  /**
   * @param target the target element
   * @param config the instance options
   */
  constructor(target: Element | string, config?: Partial<ScrollSpyOptions>);
  /**
   * Returns component name string.
   */
  get name(): string;
  /**
   * Returns component default options.
   */
  get defaults(): Partial<ScrollSpyOptions>;
  /** Updates all items. */
  refresh: () => void;
  /**
   * This method provides an event handle
   * for scrollspy
   * @param e the event listener object
   */
  _scrollTo: (e: MouseEvent<HTMLAnchorElement>) => void;
  /**
   * Toggles on/off the component observer.
   *
   * @param self the ScrollSpy instance
   * @param add when `true`, listener is added
   */
  _toggleEventListeners: (add?: boolean) => void;
  /** Removes `ScrollSpy` from the target element. */
  dispose(): void;
}
export {};
//# sourceMappingURL=scrollspy.d.mts.map