// DOM text node creation helper.
/** Creates a text node using the supplied document or the global document. */
export function createTextNode(text: string, document?: Document): Text {
  const doc =
    document ??
    (typeof globalThis.document !== 'undefined'
      ? globalThis.document
      : (() => {
          throw new Error('@jobet1995/runtime-dom: a Document is required for createTextNode().');
        })());
  return doc.createTextNode(text);
}
