import { isArray, isFunction, isHTMLElement, isNode, isNodeList, isString } from "@thednp/shorty";

import sanitizeHtml from "./sanitizeHtml.ts";

/**
 * Append an existing `Element` to Popover / Tooltip component or HTML
 * markup string to be parsed & sanitized to be used as popover / tooltip content.
 *
 * @param element target
 * @param content the `Element` to append / string
 * @param sanitizeFn a function to sanitize string content
 */
const setHtml = (
  element: HTMLElement,
  content: Node[] | Node | string,
  sanitizeFn?: (s: string) => string,
) => {
  // istanbul ignore else @preserve
  if (isString(content) && content.length) {
    let dirty = content.trim(); // fixing #233
    const domParser = new DOMParser();
    const tempDocument = domParser.parseFromString(
      isFunction(sanitizeFn) ? sanitizeFn(dirty) : dirty,
      "text/html",
    );

    // when no custom sanitizer is supplied, strip script-capable markup
    if (!isFunction(sanitizeFn)) sanitizeHtml(tempDocument.body);

    element.append(...tempDocument.body.childNodes);
  } else if (isHTMLElement(content)) {
    element.append(content);
  } else if (isNodeList(content) || (isArray(content) && content.every(isNode))) {
    element.append(...Array.from(content));
  }
};
export default setHtml;
