import { PointerEvent } from "@thednp/shorty";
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
/**
 * Static method which returns an existing `Alert` instance associated
 * to a target `Element`.
 */
declare const getAlertInstance: (element: Element) => Alert | null;
/**
 * An `Alert` initialization callback.
 */
declare const alertInitCallback: (element: Element) => Alert;
/** Creates a new Alert instance. */
export default class Alert extends BaseComponent {
  static selector: string;
  static init: typeof alertInitCallback;
  static getInstance: typeof getAlertInstance;
  dismiss: HTMLElement | null;
  constructor(target: Element | string);
  /** Returns component name string. */
  get name(): string;
  /**
   * Public method that hides the `.alert` element from the user,
   * disposes the instance once animation is complete, then
   * removes the element from the DOM.
   */
  close: (e?: PointerEvent<HTMLElement>) => void;
  /**
   * Toggle on / off the `click` event listener.
   *
   * @param add when `true`, event listener is added
   */
  _toggleEventListeners: (add?: boolean) => void;
  /**
   * Remove the component from target element.
   * Note: unlike `close()` (which dismisses and removes the element),
   * `dispose()` only detaches listeners and unregisters the instance;
   * the element itself stays in the DOM.
   */
  dispose(): void;
}
export {};
//# sourceMappingURL=alert.d.mts.map