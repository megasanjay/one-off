<script setup lang="ts">
defineProps<{ canUndo: boolean }>();
defineEmits<{ letter: [letter: string]; undo: []; hint: [] }>();

const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
</script>

<template>
  <div class="keys" role="group" aria-label="Letters">
    <div v-for="(row, i) in ROWS" :key="row" class="flex justify-center">
      <button
        v-if="i === 2"
        type="button"
        class="key is-wide"
        aria-label="Hint"
        @click="$emit('hint')"
      >
        <UIcon name="i-lucide-lightbulb" class="size-5" />
      </button>
      <button
        v-for="letter in row"
        :key="letter"
        type="button"
        class="key"
        @click="$emit('letter', letter)"
      >
        {{ letter }}
      </button>
      <button
        v-if="i === 2"
        type="button"
        class="key is-wide"
        aria-label="Undo"
        :disabled="!canUndo"
        @click="$emit('undo')"
      >
        <UIcon name="i-lucide-undo-2" class="size-5" />
      </button>
    </div>
  </div>
</template>
