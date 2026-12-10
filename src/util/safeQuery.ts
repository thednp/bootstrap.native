import { querySelector } from "@thednp/shorty";

/**
 * `querySelector` that returns `null` for invalid selector strings
 * instead of throwing a `SyntaxError` `DOMException` (e.g. an invalid
 * `data-bs-target` / `options.target` / `options.parent` value).
 *
 * @param selector the selector to resolve
 * @param parent optional parent node to search within
 * @returns the matched element or `null`
 */
const safeQuerySelector = <T extends Element = HTMLElement>(
  selector: string | T,
  parent?: ParentNode,
) => {
  try {
    return querySelector<T>(selector, parent);
  } catch {
    return null;
  }
};

export default safeQuerySelector;
