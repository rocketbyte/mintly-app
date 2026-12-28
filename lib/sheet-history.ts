import { Platform } from 'react-native';

/**
 * Lets the browser's Back button close a sheet. An open sheet has a history
 * entry of its own with the page's address; Back leaves that entry, and closing
 * the sheet in any other way takes the entry away again. The router never hears
 * of either, because to it they are the same page.
 */
const isWeb = Platform.OS === 'web' && typeof window !== 'undefined';

const open: { close: () => void }[] = [];
/** Entries being left because their sheet closed by itself. */
let leaving = 0;
/** Entries of closed sheets that a sheet opening in the same moment can take over. */
let free = 0;

const isSheetEntry = () => (window.history.state as { isSheet?: boolean } | null)?.isSheet === true;

if (isWeb) {
  window.addEventListener(
    'popstate',
    (event) => {
      if (leaving > 0) {
        leaving -= 1;
        event.stopImmediatePropagation();
      } else if (open.length > 0) {
        event.stopImmediatePropagation();
        open.pop()?.close();
      }
    },
    // Before the router's own listener.
    true,
  );
  // The page was refreshed with a sheet open: the sheet is gone, so its entry goes too.
  if (isSheetEntry()) {
    leaving += 1;
    window.history.back();
  }
}

/** Goes back over the entry of a closed sheet that no other sheet took over. */
function leaveFree() {
  if (free === 0) return;
  free -= 1;
  // Another page was opened from it.
  if (!isSheetEntry()) return;
  leaving += 1;
  window.history.back();
}

/** Registers an open sheet. The returned function is for when it closes. */
export function enterSheet(close: () => void): () => void {
  if (!isWeb) return () => {};
  const sheet = { close };
  open.push(sheet);
  // Going back ends only later, so it would remove an entry added now: one sheet replacing another keeps its entry.
  if (free > 0 && isSheetEntry()) {
    free -= 1;
  } else {
    free = 0;
    window.history.pushState({ ...window.history.state, isSheet: true }, '');
  }
  return () => {
    const at = open.indexOf(sheet);
    // Closed by the Back button, which already left the entry.
    if (at === -1) return;
    open.splice(at, 1);
    free += 1;
    queueMicrotask(leaveFree);
  };
}
