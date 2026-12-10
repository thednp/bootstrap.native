// elements that can execute script, load external content or hijack forms
const dangerousTags = new Set([
  "script",
  "iframe",
  "object",
  "embed",
  "form",
  "base",
  "link",
  "meta",
  "style",
]);

// attributes whose value is a navigable/fetchable URL
const urlAttributes = new Set([
  "href",
  "src",
  "action",
  "formaction",
  "xlink:href",
  "cite",
  "background",
  "poster",
]);

const dangerousUrl = /^\s*(javascript|vbscript|data\s*:\s*text\/html)/i;

/**
 * Strips script-capable markup from parsed tooltip/popover content:
 * dangerous elements are removed, `on*` event-handler attributes are
 * dropped, and executable URL schemes are removed from URL attributes.
 * This is the default protection when no `sanitizeFn` option is supplied;
 * supply your own sanitizer (e.g. DOMPurify) for untrusted content.
 *
 * @param root the parsed fragment root to clean in place
 */
const sanitizeHtml = (root: Element) => {
  root.querySelectorAll("*").forEach((node) => {
    const tag = node.nodeName.toLowerCase();

    // istanbul ignore if @preserve - dangerous element removal
    if (dangerousTags.has(tag)) {
      node.remove();
      return;
    }

    Array.from(node.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      const executableUrl = urlAttributes.has(name) && dangerousUrl.test(attr.value);

      // istanbul ignore if @preserve - event handler / executable URL removal
      if (name.startsWith("on") || executableUrl) {
        node.removeAttribute(attr.name);
      }
    });
  });
};

export default sanitizeHtml;
