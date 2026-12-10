// Content version: bumped on every admin change so the server-rendered page cache is cleared.
let version = Date.now();
const listeners = new Set();
export const contentVersion = () => version;
export function contentChanged() {
  version = Date.now();
  listeners.forEach((fn) => fn(version));
}
export const onContentChange = (fn) => listeners.add(fn);
