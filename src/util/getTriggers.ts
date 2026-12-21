import { getDocument, querySelectorAll } from "@thednp/shorty";

import getTargetElement from "./getTargetElement.ts";

/**
 * Returns all toggle triggers in the document that target the given element.
 *
 * @param element the component element
 * @param selector toggle selector for the component
 * @returns trigger elements pointing at `element`
 */
const getTriggers = (element: Element, selector: string) =>
  [...querySelectorAll<HTMLElement>(selector, getDocument(element))].filter(
    (btn) => getTargetElement(btn) === element,
  );

export default getTriggers;
