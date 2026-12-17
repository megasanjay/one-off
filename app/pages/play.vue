<script setup lang="ts">
const muted = useMuted();
const { seen, addSeen } = useSeenWords();
useHead({ title: "Play One Off" });
useCanonical("/play");

/** Loaded once, then every game is made in the browser */
const lists = shallowRef<WordLists>();
const puzzle = shallowRef<Puzzle>();
const failed = ref(false);
/** Games finished since opening the page. Gives each one a fresh component. */
const finished = ref(0);
/** Easy, medium, hard, then around again for as long as you like */
const difficulty = computed(
  () => DIFFICULTIES[finished.value % DIFFICULTIES.length]!,
);

const newGame = () => {
  if (!lists.value) return;
  puzzle.value = generatePuzzle(lists.value, difficulty.value, seen.value);
  addSeen([puzzle.value.start, puzzle.value.goal]);
};

const load = async () => {
  failed.value = false;
  try {
    lists.value = await $fetch<WordLists>("/words.json");
    newGame();
  } catch {
    failed.value = true;
  }
};

const nextGame = () => {
  finished.value++;
  newGame();
};

onMounted(load);
</script>

<template>
  <!-- Clicks leave focus alone, so typing keeps going to the game -->
  <main class="page flex h-dvh flex-col overflow-hidden" @mousedown.prevent>
    <header class="grid grid-cols-[1fr_auto_1fr] items-center">
      <NuxtLink to="/" class="btn-icon" aria-label="Home">
        <UIcon name="i-lucide-arrow-left" class="size-5" />
      </NuxtLink>
      <h1 class="text-sm font-medium text-soft capitalize">{{ difficulty }}</h1>
      <div class="flex justify-end gap-2">
        <HelpButton />
        <button
          type="button"
          class="btn-icon"
          :aria-label="muted ? 'Turn sound on' : 'Turn sound off'"
          @click="muted = !muted"
        >
          <UIcon
            :name="muted ? 'i-lucide-volume-x' : 'i-lucide-volume-2'"
            class="size-5"
          />
        </button>
      </div>
    </header>

    <LadderGame
      v-if="puzzle && lists"
      :key="finished"
      :puzzle="puzzle"
      :lists="lists"
      @next="nextGame"
    />
    <div v-else-if="failed" class="grid flex-1 place-items-center">
      <section class="max-w-80 text-center">
        <h2 class="text-2xl font-bold">The game didn't load</h2>
        <p class="mt-1 text-soft">Check your connection and try again.</p>
        <button type="button" class="btn-main mt-6" @click="load">
          Try again
        </button>
      </section>
    </div>
    <!-- Fades in late, so a quick load doesn't flash it -->
    <div
      v-else
      role="status"
      class="grid flex-1 animate-appear place-items-center [animation-delay:300ms]"
    >
      <p class="text-soft">Loading words…</p>
    </div>
  </main>
</template>
