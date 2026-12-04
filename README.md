# WORDSPIRE — spell words to hold back the tower

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Alim-14-code/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-r2/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Alim-14-code/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-r2/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete, original word game for desktop Chrome. A tower of letter
tiles keeps rising from below — trace a path of touching tiles to spell a
word, forge it, and the tiles pop while everything above falls down.

**The twist:** the tower *never stops rising*. You spell by tracing a *path*
of adjacent tiles, like a word snake climbing a tower — and every forged word
buys you room by dropping the tower back down. A fake word just fizzles.

Round 2 of our entry in "Build a Word Game People Want to Play" (round 1,
LETTERFALL, ranked 4,172/5,671). This round rebuilds the game around a
different mechanic: spatial path-spelling under a rising tower, instead of
catching falling letters into a tray.

## How to play

- **Click a tile**, then click **touching tiles** (any direction, each once) to spell a word
- Click the last tile again to undo one step, or an earlier tile to back the path up to it
- **Enter** (or FORGE) — a real word (3+ letters) pops its tiles; gravity drops the tower
- A fake word fizzles: no pop, combo resets
- **Golden tiles** are worth double; a **💣 bomb tile** in your word blasts its neighbours too
- A valid word scores **length² + letter values**, times your combo multiplier
- New rows rise from below on a timer — if the tower touches the **danger line**, game over
- Every 5 words: level up, rows rise faster (+25 bonus)

## Run it

Serve `game/` with any static server and open `index.html` — no build step,
no network, no install:

```
python3 -m http.server 8080 --directory game
```

Then open http://localhost:8080 in desktop Chrome.

## Layout

- `game/index.html` — page shell, layout, how-to panel
- `game/src/main.js` — game loop + state machine + `?shot=` states
- `game/src/tower.js` — tower grid: rows, gravity, adjacency, golden/bomb tiles
- `game/src/rng.js` — seeded RNG for reproducible shots
- `game/src/words.js` — dictionary + validation + letter values
- `game/src/input.js` — keyboard + mouse input
- `game/src/render.js` — drawing (DOM tiles, word bar, HUD, timer)
- `game/src/score.js` — scoring, combo, levels
- `game/src/shots.js` — deterministic `?shot=start|play|end` screenshot states
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`

MIT licensed. Built for the make.fun competition
"Build a Word Game People Want to Play".
