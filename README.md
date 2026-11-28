# Gobble Dash — A Turkey Escape

[![Make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/slingmoney894-dot/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/slingmoney894-dot/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

An original browser game for the [Make the best turkey escape game](https://make.fun/bounty/turkey-run-game-01) bounty on make.fun ($250, 20 paid places).

**The game:** Thanksgiving dinner is on the table and the turkey is on the menu. Run 1,200 metres from the farmyard, through the barn, past the kitchen and out the forest gate — while the farmer chases you with his pitchfork, fences and hay bales block the way, the oven's fire roars, and a carving knife swings from the ceiling.

- **Move:** arrow keys or WASD (hold Right to sprint)
- **Jump:** Space or click (hold for a higher jump)
- **Dash:** Shift or X — a short burst to open the gap
- **Pause:** P · **Mute:** M · **Restart:** R or click on the end screen
- **HUD:** score, distance, three lives, and the farmer-gap bar (green while he is far, red when he is on your tail)
- **Sound:** synthesized with WebAudio — no audio files, nothing to download
- **Stages:** the farmyard (0–400m), the barn (400–800m), the kitchen (800–1200m), each harder than the last

**How to play it:** open `game/index.html` in any browser (or `node serve.ts` and visit the printed address). It runs entirely offline from its own files — no network, no images, no fonts, all art drawn on canvas.

**How to build the hand-in:**

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` into the output directory and writes `dossier.json` with the vendored make.fun library. Run it twice and the outputs are byte-identical.

**Files:**

- `game/index.html` — the shell (canvas + keyboard/mouse wiring)
- `game/src/` — the game, one file per job: `config.js` (tuning), `rng.js` (seeded random), `input.js` (keyboard + pointer), `audio.js` (WebAudio synth), `turkey.js` (player physics), `farmer.js` (chase AI), `hazards.js` (obstacles and pickups), `course.js` (distance, stages, collisions, score), `paint.js` (all canvas drawing), `loop.js` (state machine), `shots.js` (deterministic title / play / end states for the screenshots)
- `screenshots/` — `1-play.jpg` (the cover: a run in play), `2-start.jpg` (title screen), `3-end.jpg` (escaped end screen)
- `main.ts` — the hand-in program
- `serve.ts` — a small static server for local play-testing

Built as an entry for the make.fun bounty by @sling-money.
