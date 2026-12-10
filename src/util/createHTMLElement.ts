import { createElement } from "@thednp/shorty";

/**
 * `createElement` asserting a non-undefined result. Centralizes the cast
 * shorty's `T | undefined` return otherwise forces at every call site.
 *
 * @param param tag name or attribute object
 * @returns the new element
 */
const createHTMLElement = <T extends HTMLElement = HTMLElement>(param?: string | Partial<T>): T =>
  createElement<T>(param) as T;

export default createHTMLElement;
