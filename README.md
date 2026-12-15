# Harbour Lights — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/tunggaltours-pixel/harbour-lights-spot-difference/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/tunggaltours-pixel/harbour-lights-spot-difference/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

An original spot-the-difference game built for the
[make.fun "Make the best spot the difference game" bounty](https://make.fun/c/best-spot-the-difference-game-20261215-0400).
Every scene is drawn procedurally on a canvas — no image files, no network
requests, no build step. Open `game/index.html` in a desktop browser, or run
`node serve.ts` and visit http://localhost:8080.

## The three scenes

1. **Harbour Lights** — a fishing harbour at dusk, 8 differences, 3:00.
2. **Terrace Morning** — rice terraces after sunrise, 9 differences, 3:30.
3. **Night Market** — lanterns, stalls and balloons, 10 differences, 4:00.

The two pictures sit side by side with a big counter of how many differences
remain, progress dots, a timer bar that turns red as time runs out, and green
ring markers with tick badges on everything you have found.

## How to play

- Click a difference in either picture.
- Or move the ring with the arrow keys / WASD and press Enter; Tab switches
  the ring between pictures.
- `H` spends one of three hints: a pulsing ring circles an unfound
  difference (−30 points).
- Finds in a row build a combo worth extra points; a wrong click costs
  5 seconds and breaks the combo.
- `P` pauses, `R` restarts, `M` mutes, `1`–`3` jump between scenes.
- Finish with time to spare for a time bonus and up to three stars.

Sound effects are synthesised with WebAudio — chimes that rise with your
combo, a thud for a wrong click, a sparkle for a hint.

## Layout

- `game/` — the static game (`index.html`, `style.css`, `src/` modules:
  `scenes.js` paints the three scenes and lists their differences,
  `paint.js` holds the shared brushes, `game.js` the rules, `render.js`
  the HUD and markers, `audio.js` the synth, `shots.js` the screenshot
  staging, `main.js` the input wiring).
- `screenshots/` — four renders of the game taken in a browser.
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`.
- `serve.ts` — a tiny local static server for `game/`.

MIT licensed; see `LICENSE`.
