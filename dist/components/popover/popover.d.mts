import { TouchEvent } from "@thednp/shorty";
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
interface TooltipOptions extends BaseOptions {
  template: string | HTMLElement;
  title: string | HTMLElement;
  customClass: string;
  trigger: string;
  placement: "top" | "bottom" | "left" | "right";
  sanitizeFn?: (str: string) => string;
  animation: boolean;
  delay: number;
  content: string | HTMLElement;
  dismissible: boolean;
  btnClose: string | HTMLElement;
}
/**
 * Static method which returns an existing `Tooltip` instance associated
 * to a target `Element`.
 */
declare const getTooltipInstance: (element: Element) => Tooltip | null;
/**
 * A `Tooltip` initialization callback.
 */
declare const tooltipInitCallback: (element: Element) => Tooltip;
/** Creates a new `Tooltip` instance. */
declare class Tooltip extends BaseComponent {
  static selector: string;
  static init: typeof tooltipInitCallback;
  static getInstance: typeof getTooltipInstance;
  static styleTip: typeof styleTip;
  element: Element & HTMLOrSVGElement;
  options: TooltipOptions;
  btn?: HTMLElement;
  tooltip: HTMLElement;
  container: HTMLElement;
  offsetParent: Element | Window;
  arrow: HTMLElement;
  enabled: boolean;
  id: string;
  _observer: PositionObserver;
  /**
   * @param target the target element
   * @param config the instance options
   */
  constructor(target: Element | string, config?: Partial<TooltipOptions>);
  /**
   * Returns component name string.
   */
  get name(): string;
  /**
   * Returns component default options.
   */
  get defaults(): TooltipOptions;
  /** Handles the focus event on iOS. */
  handleFocus: () => void;
  /** Shows the tooltip. */
  handleShow: () => void;
  show(): void;
  /** Hides the tooltip. */
  handleHide: () => void;
  hide(): void;
  /** Updates the tooltip position. */
  update: () => void;
  /** Toggles the tooltip visibility. */
  toggle: () => void;
  /** Enables the tooltip. */
  enable(): void;
  /** Disables the tooltip. */
  disable(): void;
  /** Toggles the `disabled` property. */
  toggleEnabled(): void;
  /**
   * Handles the `touchstart` event listener for `Tooltip`
   *
   * @this {Tooltip}
   * @param {TouchEvent} e the `Event` object
   */
  handleTouch: ({ target }: TouchEvent) => void;
  /**
   * Toggles on/off the `Tooltip` event listeners.
   *
   * @param add when `true`, event listeners are added
   */
  _toggleEventListeners: (add?: boolean) => void;
  /** Removes the `Tooltip` from the target element. */
  dispose(): void;
}
/**
 * Style popovers and tooltips.
 *
 * @param self the `Popover` / `Tooltip` instance
 */
declare const styleTip: (self: Tooltip) => void;
interface PopoverOptions extends TooltipOptions {
  title: string | HTMLElement;
  content: string | HTMLElement;
  btnClose: string | HTMLElement;
  dismissible: boolean;
}
/**
 * Static method which returns an existing `Popover` instance associated
 * to a target `Element`.
 */
declare const getPopoverInstance: (element: Element) => Popover | null;
/**
 * A `Popover` initialization callback.
 */
declare const popoverInitCallback: (element: Element) => Popover;
/** Returns a new `Popover` instance. */
export default class Popover extends Tooltip {
  static selector: string;
  static init: typeof popoverInitCallback;
  static getInstance: typeof getPopoverInstance;
  static styleTip: typeof styleTip;
  options: PopoverOptions;
  /**
   * @param target the target element
   * @param config the instance options
   */
  constructor(target: Element | string, config?: Partial<PopoverOptions>);
  /**
   * Returns component name string.
   */
  get name(): string;
  /**
   * Returns component default options.
   */
  get defaults(): PopoverOptions;
  show: () => void;
}
export {};
//# sourceMappingURL=popover.d.mts.map