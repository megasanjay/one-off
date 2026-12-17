<script setup lang="ts">
useCanonical("/");

const EXAMPLE = ["cat", "cot", "cog", "dog"];
</script>

<template>
  <main
    class="page flex min-h-dvh flex-col items-center justify-center text-center"
  >
    <h1 class="text-5xl font-bold tracking-tight sm:text-6xl">One Off</h1>
    <p class="mt-4 max-w-80 text-soft">
      Turn one word into another by changing a single letter at a time.
    </p>
    <div class="mt-8">
      <LadderRow
        v-for="(word, i) in EXAMPLE"
        :key="word"
        :word="word"
        :previous="EXAMPLE[i - 1]"
        goal="dog"
        class="animate-drop"
        :style="{ animationDelay: `${i * 250}ms` }"
      />
    </div>
    <NuxtLink to="/play" class="btn-main mt-8">
      <UIcon name="i-lucide-play" class="size-5" />
      Play
    </NuxtLink>

    <section
      class="mt-14 w-full max-w-96 rounded-2xl bg-tile p-6 text-left"
      aria-labelledby="how-to-play"
    >
      <h2 id="how-to-play" class="text-xl font-bold">How to play</h2>
      <HowToPlay class="mt-4" />
    </section>
  </main>
</template>
