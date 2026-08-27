export const OFFLINE_MODEL_LOAD_MESSAGE =
  "You're offline and this model hasn't finished downloading yet. Connect to the internet once to download it — after that, it works fully offline.";

/** Maps raw worker/browser error strings to something a user can actually act on. */
export function toFriendlyMessage(raw: string): string {
  if (typeof navigator !== 'undefined' && !navigator.onLine && /fetch|network|internet/i.test(raw)) {
    return OFFLINE_MODEL_LOAD_MESSAGE;
  }

  if (/out of memory|\boom\b|aborted\(\)|cannot enlarge memory|memory access out of bounds|allocation failed/i.test(raw)) {
    return 'Ran out of memory processing this file. Try a shorter clip, or switch to the smaller "Tiny" model.';
  }

  return raw;
}
