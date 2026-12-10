import {
  getDocument,
  getElementStyle,
  getParentNode,
  isShadowRoot,
  isTableElement,
} from "@thednp/shorty";

/**
 * Returns an `HTMLElement` to be used as default value for *options.container*
 * for `Tooltip` / `Popover` components.
 *
 * @see https://github.com/floating-ui/floating-ui
 *
 * @param element the target
 * @returns the query result
 */
const getElementContainer = (element: Element) => {
  const majorBlockTags = ["HTML", "BODY"];
  const containers: HTMLElement[] = [];
  let { parentNode } = element;

  while (parentNode && !majorBlockTags.includes(parentNode.nodeName)) {
    parentNode = getParentNode(parentNode) as HTMLElement;
    // istanbul ignore else @preserve
    if (!(isShadowRoot(parentNode) || isTableElement(parentNode))) {
      containers.push(parentNode as HTMLElement);
    }
  }

  // read each ancestor's position once, then resolve in a single pass:
  // a container qualifies when it is not relative (or is scrollable) and
  // every ancestor above it is static
  const positions = containers.map((c) => getElementStyle(c, "position"));
  const suffixStatic: boolean[] = Array.from({ length: containers.length + 1 }, () => true);

  for (let i = containers.length - 1; i >= 0; i -= 1) {
    suffixStatic[i] = suffixStatic[i + 1] && positions[i] === "static";
  }

  const knownContainer = containers.find(
    (c, i) =>
      (positions[i] !== "relative" || c.offsetHeight !== c.scrollHeight) && suffixStatic[i + 1],
  );

  // istanbul ignore next @preserve
  return knownContainer || getDocument(element).body;
};

export default getElementContainer;
