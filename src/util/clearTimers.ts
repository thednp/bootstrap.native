import { Timer } from "@thednp/shorty";

/**
 * Clears every timer registered for an element, keyed and unkeyed.
 * (`Timer.clear(element)` alone only clears the unkeyed slot.)
 *
 * @param element the element whose timers are cleared
 * @param keys timer keys registered via `Timer.set(element, cb, delay, key)`
 */
const clearTimers = (element: Element, ...keys: string[]) => {
  keys.forEach((key) => Timer.clear(element, key));
  Timer.clear(element);
};

export default clearTimers;
