<!-- Shown on the home page and in the game's help -->
<template>
  <ul class="space-y-3 leading-snug">
    <li>Get from the top word to the bottom word.</li>
    <li>
      Change one letter at a time to make a new word. Tap a letter and then its
      replacement, or type the whole word.
    </li>
    <li>You can't use the same word twice.</li>
    <li>Letters turn green when they match the bottom word.</li>
    <li>
      The target is the shortest route through everyday words. Taking longer is
      fine, and a rare word might even beat it.
    </li>
    <li class="flex gap-2">
      <UIcon name="i-lucide-lightbulb" class="mt-0.5 size-5 shrink-0" />
      Shows which letter to change. Press again to fill it in.
    </li>
    <li class="flex gap-2">
      <UIcon name="i-lucide-undo-2" class="mt-0.5 size-5 shrink-0" />
      Takes back your last word.
    </li>
    <li class="pointer-coarse:hidden">
      With a keyboard: just type the new word, or pick a letter with the arrow
      keys and type its replacement. Backspace goes back.
    </li>
  </ul>
</template>
