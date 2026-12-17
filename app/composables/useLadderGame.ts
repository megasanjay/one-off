export type MoveResult = "linked" | "same" | "repeat" | "unknown";

/** The rules of one game. Nothing is saved: leaving the page ends it. */
export const useLadderGame = (puzzle: Puzzle, lists: WordLists) => {
  const all = new Set(lists.all);
  const common = new Set(lists.common);

  /** Every word so far, beginning with the first one */
  const chain = ref([puzzle.start]);
  const hints = ref(0);
  const current = computed(() => chain.value.at(-1)!);
  const steps = computed(() => chain.value.length - 1);
  const complete = computed(() => current.value === puzzle.goal);

  const move = (index: number, letter: string): MoveResult => {
    const word = replaceAt(current.value, index, letter);
    if (word === current.value) return "same";
    if (chain.value.includes(word)) return "repeat";
    if (!all.has(word)) return "unknown";
    chain.value.push(word);
    return "linked";
  };

  /** Take back the last word, which can then be used again */
  const undo = () => {
    if (steps.value && !complete.value) chain.value.pop();
  };

  /**
   * The next word on the way to the goal, through familiar words if possible.
   * Undefined when the words already used block every route.
   */
  const hint = () => {
    const used = new Set(chain.value);
    const route =
      findRoute(current.value, puzzle.goal, common, used) ??
      findRoute(current.value, puzzle.goal, all, used);
    if (route) hints.value++;
    return route?.[1];
  };

  return { chain, current, steps, hints, complete, move, undo, hint };
};
