<script setup lang="ts">
/** The next word while it is being typed */
defineProps<{
  letters: string;
  length: number;
  /** Positions to mark as wrong */
  wrong: number[];
}>();
</script>

<template>
  <div class="row" :class="{ 'animate-nudge': wrong.length }">
    <span class="sr-only">New word: {{ letters || "empty" }}</span>
    <span
      v-for="i in length"
      :key="i"
      aria-hidden="true"
      class="tile"
      :class="{
        'is-blank': !letters[i - 1],
        'is-next': letters && i === letters.length + 1,
        'is-rejected': wrong.includes(i - 1),
      }"
    >
      {{ letters[i - 1] }}
    </span>
  </div>
</template>
