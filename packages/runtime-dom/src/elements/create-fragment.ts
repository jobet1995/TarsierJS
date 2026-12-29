// DOM fragment creation helper.
/** Creates a document fragment using the supplied document or the global document. */
export function createFragment(document?: Document): DocumentFragment {
  const doc =
    document ??
    (typeof globalThis.document !== 'undefined'
      ? globalThis.document
      : (() => {
          throw new Error('@tarsierjs/runtime-dom: a Document is required for createFragment().');
        })());
  return doc.createDocumentFragment();
}
