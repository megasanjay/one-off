# One Off

A word ladder game for phones and desktop browsers. Turn one word into another by changing a single letter at a time.

Built with [Nuxt](https://nuxt.com) and [Nuxt UI](https://ui.nuxt.com). There is no database and there are no accounts.

## How to play

- Tap a letter in your word and then its replacement, or type the whole new word. Only one letter can change, and every step has to be a real word.
- A word can't be used twice.
- Letters turn green when they match the goal.
- The target is the shortest route through everyday words. Rare words are allowed and can sometimes beat it.
- There is no timer. Hints and undo are free.

Keyboard: type the new word, or pick a letter with the left and right arrows and type its replacement. Backspace takes back a letter or a word, Escape clears.

Games are not saved: reloading the page starts a new one. The browser only remembers recent words, so they don't repeat, and whether sound is off.

## Development

Tool versions (Node, pnpm) are pinned in `mise.toml`.

```sh
pnpm install
pnpm dev       # http://localhost:3000
pnpm build     # production build into .output/
```

Other scripts: `pnpm preview`, `pnpm lint`, `pnpm format`, `pnpm typecheck`. No environment variables are needed.

## Puzzles

The game is endless and goes easy, medium, hard, then around again. The browser loads `/words.json` once and makes every puzzle itself.

Each puzzle has a solution made only of common words, ranked by how often they are said in film and TV subtitles. Word lengths and step counts for each difficulty are in `SETTINGS` in `shared/utils/ladder.ts`, next to `VOCABULARY`, the number of common words to use. To stop the game from picking a word, add it to `NOT_PICKED` in `server/utils/words.ts`.

## Project layout

```
app/
  pages/          index, play
  components/     LadderGame, LadderRow, DraftRow, LetterKeys, GameDone, HelpButton
  composables/    useLadderGame (rules), useSeenWords, useSounds
server/
  routes/         /words.json, created at build time
  utils/words.ts  word lists
shared/utils/     puzzle generator and route finding
```
