<script setup lang="ts">
import { useEventListener, useTimeoutFn } from "@vueuse/core";

const props = defineProps<{ puzzle: Puzzle; lists: WordLists }>();
defineEmits<{ next: [] }>();

const game = useLadderGame(props.puzzle, props.lists);
const { chain, current, steps, hints, complete } = game;
const target = props.puzzle.solution.length - 1;
const sounds = useSounds();

/** The letter about to be replaced. Every new word starts without one. */
const selected = ref<number>();
/** A letter that didn't make a word, shown briefly in its place */
const rejected = ref<string>();
const { start: restoreSoon } = useTimeoutFn(
  () => {
    rejected.value = undefined;
  },
  800,
  { immediate: false },
);
/** A new word being typed, and the letters in it that were wrong */
const draft = ref("");
const wrong = ref<number[]>([]);
const clearDraft = () => {
  draft.value = "";
  wrong.value = [];
};
const { start: clearDraftSoon, stop: keepDraft } = useTimeoutFn(
  clearDraft,
  1200,
  { immediate: false },
);
// A mistake already cleared must not take the next word with it
watch(wrong, (positions) => {
  if (!positions.length) keepDraft();
});

const select = (index: number) => {
  // Focus and click both land here for one tap
  if (index === selected.value) return;
  selected.value = index;
  clearDraft();
  rejected.value = undefined;
  message.value = undefined;
};

/** The word the last hint was about, until the ladder changes */
const hinted = ref<string>();

const message = ref<{ text: string; id: number }>();
const { start: clearSoon } = useTimeoutFn(
  () => {
    message.value = undefined;
  },
  2000,
  { immediate: false },
);
let messages = 0;
const say = (text: string) => {
  message.value = { text, id: messages++ };
  clearSoon();
};

/** What to do next */
const prompt = computed(() => {
  if (draft.value) return `Change one letter of ${current.value.toUpperCase()}`;
  if (selected.value === undefined) return "Tap a letter or type a new word";
  const letter = current.value[selected.value]!.toUpperCase();
  return hinted.value &&
    changedIndex(current.value, hinted.value) === selected.value
    ? `Hint: change the ${letter}`
    : `Change ${letter} to which letter?`;
});

const changed = () => {
  selected.value = undefined;
  clearDraft();
  rejected.value = undefined;
  hinted.value = undefined;
  message.value = undefined;
};

/** Returns whether the word was added */
const play = (index: number, letter: string) => {
  const word = replaceAt(current.value, index, letter).toUpperCase();
  const result = game.move(index, letter);
  if (result === "linked") {
    changed();
    if (complete.value) sounds.done();
    else sounds.letter(steps.value);
    return true;
  }
  if (result !== "same") {
    sounds.miss();
    say(
      result === "repeat"
        ? `You already used ${word}`
        : `${word} isn't in the word list`,
    );
  }
  return false;
};

const replaceLetter = (index: number, letter: string) => {
  if (letter === current.value[index] || play(index, letter)) return;
  rejected.value = letter;
  restoreSoon();
};

/** Check a typed word, and leave it up for a moment if it doesn't work */
const submitDraft = () => {
  const positions = changedIndexes(current.value, draft.value);
  const [index] = positions;
  if (index === undefined) {
    say("That's the same word");
    draft.value = "";
    return;
  }
  if (positions.length === 1) {
    if (play(index, draft.value[index]!)) return;
  } else {
    sounds.miss();
    say("Only one letter can change");
  }
  wrong.value = positions;
  clearDraftSoon();
};

/** Replaces the chosen letter, or spells a new word when there is none */
const enter = (letter: string) => {
  if (selected.value !== undefined) {
    replaceLetter(selected.value, letter);
    return;
  }
  // Typing on after a mistake starts over
  if (wrong.value.length) clearDraft();
  message.value = undefined;
  draft.value += letter;
  if (draft.value.length === current.value.length) submitDraft();
};

/** Takes back a typed letter first, then the last word */
const undo = () => {
  if (draft.value) {
    if (wrong.value.length) clearDraft();
    else draft.value = draft.value.slice(0, -1);
    return;
  }
  game.undo();
  changed();
};

/** First point at the letter to change, then fill it in */
const useHint = () => {
  if (hinted.value) {
    const index = changedIndex(current.value, hinted.value);
    select(index);
    play(index, hinted.value[index]!);
    return;
  }
  const next = game.hint();
  if (!next) {
    say("No way through from here. Take a word back.");
    return;
  }
  select(changedIndex(current.value, next));
  hinted.value = next;
};

// Keep the newest word in view
const ladder = useTemplateRef<HTMLElement>("ladder");
watch(
  [() => chain.value.length, complete],
  () => ladder.value?.scrollTo({ top: ladder.value.scrollHeight }),
  { flush: "post" },
);

useEventListener(window, "keydown", (event) => {
  // The help is open
  if (document.querySelector("dialog[open]")) return;
  if (complete.value || event.metaKey || event.ctrlKey || event.altKey) return;
  const key = event.key.toLowerCase();
  const last = current.value.length - 1;

  if (/^[a-z]$/.test(key)) {
    // Holding a key down would repeat the same mistake
    if (!event.repeat) enter(key);
  } else if (key === "arrowleft") {
    select(selected.value ? selected.value - 1 : last);
  } else if (key === "arrowright") {
    select(((selected.value ?? -1) + 1) % (last + 1));
  } else if (key === "backspace") {
    undo();
  } else if (key === "escape") {
    selected.value = undefined;
    clearDraft();
  }
});
</script>

<template>
  <div class="game-layout min-h-0 flex-1">
    <div class="flex min-h-0 min-w-0 flex-col justify-center">
      <div ref="ladder" class="ladder">
        <LadderRow
          v-for="(word, i) in chain"
          :key="word"
          :word="word"
          :previous="chain[i - 1]"
          :goal="puzzle.goal"
          :active="i === steps && !complete"
          :selected="i === steps ? selected : undefined"
          :rejected="i === steps ? rejected : undefined"
          :class="{ 'animate-drop': i }"
          @select="select"
        />
        <DraftRow
          v-if="!complete"
          :letters="draft"
          :length="current.length"
          :wrong="wrong"
        />
      </div>
      <!-- The last word of a finished ladder is the goal itself -->
      <div v-if="!complete" class="goal">
        <p class="sr-only">Goal:</p>
        <LadderRow :word="puzzle.goal" :goal="puzzle.goal" />
      </div>
    </div>

    <div class="game-controls flex flex-col items-center justify-center gap-2">
      <GameDone
        v-if="complete"
        :puzzle="puzzle"
        :steps="steps"
        :hints="hints"
        @next="$emit('next')"
      />
      <template v-else>
        <div
          aria-live="polite"
          class="flex min-h-7 items-center justify-center text-center font-semibold"
        >
          <p
            v-if="message"
            :key="`message-${message.id}`"
            class="animate-nudge"
          >
            {{ message.text }}
          </p>
          <p v-else>{{ prompt }}</p>
        </div>
        <p class="text-sm text-soft tabular-nums">
          Step {{ steps }} · Target {{ target }}
        </p>
        <LetterKeys
          :can-undo="steps > 0 || draft.length > 0"
          @letter="enter"
          @undo="undo"
          @hint="useHint"
        />
      </template>
    </div>
  </div>
</template>
