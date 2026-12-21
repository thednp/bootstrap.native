import { closest, getAttribute, getDocument, querySelector } from "@thednp/shorty";

import dataBsTarget from "../strings/dataBsTarget.ts";
import dataBsParent from "../strings/dataBsParent.ts";
import dataBsContainer from "../strings/dataBsContainer.ts";
import isEmptyAnchor from "./isEmptyAnchor.ts";

/**
 * Resolves a selector-ish attribute value to an element, returning `null`
 * for invalid selectors (e.g. `href="#"`) instead of throwing.
 *
 * @param element the trigger element
 * @param att the attribute name
 * @param doc owner document of the trigger
 * @returns the resolved element or `null`
 */
const resolveTarget = <T extends Element = HTMLElement>(element: T, att: string, doc: Document) => {
  const attValue = getAttribute(element, att);

  // skip placeholder anchors: '#' is not a valid selector
  if (!attValue || (att === "href" && isEmptyAnchor(element as unknown as HTMLElement))) {
    return null;
  }

  try {
    // istanbul ignore next @preserve
    return att === dataBsParent ? closest<T>(element, attValue) : querySelector<T>(attValue, doc);
  } catch {
    return null;
  }
};

/**
 * Returns the `Element` that THIS one targets
 * via `data-bs-target`, `href`, `data-bs-parent` or `data-bs-container`.
 *
 * @param element the target element
 * @returns the query result
 */
const getTargetElement = <T extends Element = HTMLElement>(element: T) => {
  const targetAttr = [dataBsTarget, dataBsParent, dataBsContainer, "href"];
  const doc = getDocument(element);

  return targetAttr.map((att) => resolveTarget(element, att, doc)).filter((x) => x)[0];
};

export default getTargetElement;
