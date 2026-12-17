import { commonWords, dictionary } from "../utils/words";

/** The word lists. The browser builds puzzles and checks words with them. */
export default defineEventHandler((): WordLists => ({
  common: commonWords,
  all: dictionary,
}));
