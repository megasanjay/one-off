<script setup lang="ts">
const props = defineProps<{ puzzle: Puzzle; steps: number; hints: number }>();
defineEmits<{ next: [] }>();

const toast = useToast();
const next = useTemplateRef<HTMLButtonElement>("next");

// So Enter starts the next game
onMounted(() => next.value?.focus({ preventScroll: true }));

const target = computed(() => props.puzzle.solution.length - 1);
const plural = (count: number, noun: string) =>
  `${count} ${noun}${count === 1 ? "" : "s"}`;

const verdict = computed(() => {
  if (props.steps < target.value) return "You found a shortcut!";
  if (props.steps === target.value) return "The shortest route!";
  return `It can be done in ${target.value}:`;
});

const share = async () => {
  const { start, goal } = props.puzzle;
  const hints = props.hints ? `, ${plural(props.hints, "hint")}` : "";
  const text = [
    `One Off: ${start.toUpperCase()} → ${goal.toUpperCase()}`,
    `${plural(props.steps, "step")} (target ${target.value})${hints}`,
    window.location.origin,
  ].join("\n");

  // Native share sheet on mobile, clipboard elsewhere
  if (navigator.share) {
    try {
      await navigator.share({ text });
      return;
    } catch (error) {
      if ((error as Error).name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    toast.add({ title: "Copied your result", icon: "i-lucide-check" });
  } catch {
    toast.add({ title: "Could not copy to the clipboard", color: "error" });
  }
};
</script>

<template>
  <section class="max-w-96 animate-appear text-center">
    <h2 class="text-2xl font-bold">Linked in {{ plural(steps, "step") }}</h2>
    <p v-if="hints" class="mt-1 text-soft">with {{ plural(hints, "hint") }}</p>
    <p class="mt-1 text-soft">{{ verdict }}</p>
    <p v-if="steps > target" class="mt-1 text-sm font-medium uppercase">
      {{ puzzle.solution.join(" → ") }}
    </p>
    <div class="mt-5 flex justify-center gap-3">
      <button type="button" class="btn-main is-quiet" @click="share">
        Share
      </button>
      <button ref="next" type="button" class="btn-main" @click="$emit('next')">
        Next
        <UIcon name="i-lucide-arrow-right" class="size-5" />
      </button>
    </div>
  </section>
</template>
