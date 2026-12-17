/** In the order they are played */
export const DIFFICULTIES = ["easy", "medium", "hard"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

/**
 * Word length and the number of steps between the two words. Steps beyond the
 * word length are detours, where a letter has to change more than once. Those
 * make a puzzle hard, much more than long words do.
 */
const SETTINGS: Record<Difficulty, { length: number; steps: number }[]> = {
  easy: [
    { length: 3, steps: 4 },
    { length: 4, steps: 4 },
  ],
  medium: [
    { length: 4, steps: 6 },
    { length: 5, steps: 6 },
  ],
  hard: [
    { length: 4, steps: 7 },
    { length: 4, steps: 8 },
    { length: 5, steps: 7 },
    { length: 5, steps: 8 },
  ],
};

/**
 * For each word length, how many of the most common words the puzzles and hints
 * may use. Longer words have fewer neighbors, so they need more.
 */
export const VOCABULARY: Record<number, number> = { 3: 400, 4: 1200, 5: 2000 };

/** The first and last word come from this share of the most common ones */
const ENDPOINT_SHARE = 0.5;

/** How many recent first and last words each browser remembers */
export const SEEN_LIMIT = 120;

export interface WordLists {
  /** Familiar words, most common first within each length */
  common: string[];
  /** Every word a player may enter */
  all: string[];
}

export interface Puzzle {
  start: string;
  goal: string;
  /** A shortest route through familiar words, with both ends */
  solution: string[];
}

const ALPHABET = "abcdefghijklmnopqrstuvwxyz";

export const replaceAt = (word: string, index: number, letter: string) =>
  word.slice(0, index) + letter + word.slice(index + 1);

/** The positions where two words of the same length differ */
export const changedIndexes = (a: string, b: string) =>
  [...a].flatMap((letter, i) => (letter === b[i] ? [] : [i]));

/** The first position where two words of the same length differ, or -1 */
export const changedIndex = (a: string, b: string) =>
  changedIndexes(a, b)[0] ?? -1;

/**
 * Every word that can be reached from `start`, closest first, with the word
 * before it on a shortest route
 */
const explore = (
  start: string,
  allowed: ReadonlySet<string>,
  blocked: ReadonlySet<string> = new Set(),
) => {
  const previous = new Map<string, string | undefined>([[start, undefined]]);
  // A Map can grow while it is looped over, so it doubles as the queue
  for (const word of previous.keys()) {
    for (let i = 0; i < word.length; i++) {
      for (const letter of ALPHABET) {
        const next = replaceAt(word, i, letter);
        if (allowed.has(next) && !previous.has(next) && !blocked.has(next)) {
          previous.set(next, word);
        }
      }
    }
  }
  return previous;
};

const routeTo = (
  word: string,
  previous: ReadonlyMap<string, string | undefined>,
) => {
  const route: string[] = [];
  for (let at: string | undefined = word; at; at = previous.get(at)) {
    route.unshift(at);
  }
  return route;
};

/** A shortest route with both ends, or undefined if there is none */
export const findRoute = (
  start: string,
  goal: string,
  allowed: ReadonlySet<string>,
  blocked?: ReadonlySet<string>,
) => {
  const previous = explore(start, allowed, blocked);
  return previous.has(goal) ? routeTo(goal, previous) : undefined;
};

const pick = <T>(options: readonly T[]) =>
  options[Math.floor(Math.random() * options.length)]!;

const shuffle = <T>(items: readonly T[]) =>
  items
    .map((item) => ({ item, key: Math.random() }))
    .sort((a, b) => a.key - b.key)
    .map(({ item }) => item);

/**
 * A new random puzzle that doesn't start or end on one of the `seen` words,
 * oldest first
 */
export const generatePuzzle = (
  lists: WordLists,
  difficulty: Difficulty,
  seen: string[] = [],
): Puzzle => {
  const { length, steps } = pick(SETTINGS[difficulty]);
  const all = new Set(lists.all);
  const ofLength = lists.common.filter((word) => word.length === length);
  const common = new Set(ofLength);

  const avoid = new Set(seen);
  const endpoints = new Set(
    ofLength.slice(0, ofLength.length * ENDPOINT_SHARE).filter(
      (word) =>
        !avoid.has(word) &&
        // Plurals make dull goals
        !(word.endsWith("s") && all.has(word.slice(0, -1))),
    ),
  );

  for (const start of shuffle([...endpoints])) {
    const previous = explore(start, common);
    const goals = [...previous.keys()].filter(
      (word) =>
        endpoints.has(word) &&
        // At most one letter in common, so the words look far apart
        changedIndexes(start, word).length >= length - 1 &&
        routeTo(word, previous).length - 1 === steps,
    );
    if (!goals.length) continue;

    // Rare words may open a shortcut. One step is a nice find; more than that
    // would make the target look silly.
    const shortcuts = explore(start, all);
    const goal = shuffle(goals).find(
      (word) => routeTo(word, shortcuts).length - 1 >= steps - 1,
    );
    if (goal) return { start, goal, solution: routeTo(goal, previous) };
  }

  // Too few fresh words left: allow the older half again
  if (seen.length) {
    return generatePuzzle(
      lists,
      difficulty,
      seen.slice(Math.ceil(seen.length / 2)),
    );
  }
  throw new Error(`No ${difficulty} puzzle could be built`);
};
