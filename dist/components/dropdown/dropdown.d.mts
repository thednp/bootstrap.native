import PositionObserver from "@thednp/position-observer";
import "@thednp/shorty";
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
interface DropdownOptions extends BaseOptions {
  offset: number;
  display: "dynamic" | "static";
}
/**
 * Static method which returns an existing `Dropdown` instance associated
 * to a target `Element`.
 */
declare const getDropdownInstance: (element: Element) => Dropdown | null;
/**
 * A `Dropdown` initialization callback.
 */
declare const dropdownInitCallback: (element: Element) => Dropdown;
/** Returns a new Dropdown instance. */
export default class Dropdown extends BaseComponent {
  static selector: string;
  static init: typeof dropdownInitCallback;
  static getInstance: typeof getDropdownInstance;
  element: HTMLElement;
  options: DropdownOptions;
  open: boolean;
  parentElement: HTMLElement;
  menu: HTMLElement;
  _observer: PositionObserver;
  /**
   * @param target Element or string selector
   * @param config the instance options
   */
  constructor(target: Element | string, config?: Partial<DropdownOptions>);
  /**
   * Returns component name string.
   */
  get name(): string;
  /**
   * Returns component default options.
   */
  get defaults(): {
    offset: number;
    display: string;
  };
  /** Shows/hides the dropdown menu to the user. */
  toggle(): void;
  /** Shows the dropdown menu to the user. */
  show(): void;
  /** Hides the dropdown menu from the user. */
  hide(): void;
  /**
   * Toggles on/off the `click` event listener of the `Dropdown`.
   *
   * @param add when `true`, it will add the event listener
   */
  _toggleEventListeners: (add?: boolean) => void;
  /** Removes the `Dropdown` component from the target element. */
  dispose(): void;
}
export {};
//# sourceMappingURL=dropdown.d.mts.map