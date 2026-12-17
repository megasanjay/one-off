<script setup lang="ts">
const props = defineProps<{
  word: string;
  /** The word above, linked to this one at the letter that changed */
  previous?: string;
  /** Letters already in their final place are filled in */
  goal?: string;
  /** The word being changed: its tiles are buttons */
  active?: boolean;
  /** The chosen letter */
  selected?: number;
  /** A letter that didn't work, shown for a moment in the chosen tile */
  rejected?: string;
}>();
defineEmits<{ select: [index: number] }>();

const linkIndex = computed(() =>
  props.previous ? changedIndex(props.previous, props.word) : -1,
);
const isPlaced = (index: number) => props.goal?.[index] === props.word[index];
</script>

<template>
  <div v-if="active" class="row is-active" role="group" :aria-label="word">
    <button
      v-for="(letter, i) in word"
      :key="i"
      type="button"
      class="tile"
      :class="{
        'is-placed': isPlaced(i),
        'is-linked': i === linkIndex,
        'is-selected': i === selected,
        'is-rejected': i === selected && rejected,
      }"
      :aria-pressed="i === selected"
      :aria-label="`Letter ${i + 1}, ${letter}${isPlaced(i) ? ', in place' : ''}`"
      @click="$emit('select', i)"
      @focus="$emit('select', i)"
    >
      {{ (i === selected && rejected) || letter }}
    </button>
  </div>
  <div v-else class="row">
    <span class="sr-only">{{ word }}</span>
    <span
      v-for="(letter, i) in word"
      :key="i"
      aria-hidden="true"
      class="tile"
      :class="{ 'is-placed': isPlaced(i), 'is-linked': i === linkIndex }"
    >
      {{ letter }}
    </span>
  </div>
</template>
