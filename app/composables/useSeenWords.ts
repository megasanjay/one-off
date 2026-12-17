import { createGlobalState, useLocalStorage } from "@vueuse/core";

/** Recent first and last words, oldest first, so new puzzles can avoid them */
export const useSeenWords = createGlobalState(() => {
  const seen = useLocalStorage<string[]>("one-off-seen", []);
  const addSeen = (words: string[]) => {
    seen.value = [...seen.value, ...words].slice(-SEEN_LIMIT);
  };
  return { seen, addSeen };
});
