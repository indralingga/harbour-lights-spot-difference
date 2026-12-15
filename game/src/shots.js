// shots.js — screenshot staging for the entry dossier.
// Opening the game with ?shot=cover (or terraces / market / win) sets up a
// real mid-game moment — markers on found differences, several still
// hiding, the counter showing how many remain — and freezes the timer so
// the maker can photograph the game's own rendering in a browser.
// Normal play never passes a shot parameter.

import { level } from "./game.js";

const STAGED = {
  // Cover: harbour at dusk, three found, five still hiding.
  cover: {
    level: 0,
    found: ["sail", "crates", "birds"],
    score: 350, combo: 3, bestCombo: 3, mistakes: 0,
    hintsLeft: 3, timeLeft: 134,
    toast: "Found the stacked crate  +150",
  },
  // Terraces: four found, five hiding, one mistake on the clock.
  terraces: {
    level: 1,
    found: ["kite", "roof", "ducks", "flowers"],
    score: 825, combo: 2, bestCombo: 4, mistakes: 1,
    hintsLeft: 2, hintsUsed: 1, timeLeft: 118,
    toast: "Found the ducks  +125",
  },
  // Night market: hint pulse ringing an unfound difference.
  market: {
    level: 2,
    found: ["moon", "awning", "fruit", "sign", "cat"],
    score: 1425, combo: 0, bestCombo: 5, mistakes: 1,
    hintsLeft: 1, hintsUsed: 2, timeLeft: 96,
    hint: "lantern",
    toast: "Hint: look near the paper lantern  −30",
  },
  // The win card over a completed harbour.
  win: {
    level: 0,
    found: "all",
    score: 1610, combo: 8, bestCombo: 8, mistakes: 0,
    hintsLeft: 3, timeLeft: 92, status: "won", stars: 3, timeBonus: 460,
  },
};

/** Apply a named staging to the state. Returns true when recognised. */
export function applyShot(state, name) {
  const staged = STAGED[name];
  if (!staged) return false;
  state.frozen = true;
  state.clock = 12;
  state.levelIndex = staged.level;
  const diffs = level(state).diffs;
  const foundIds = staged.found === "all"
    ? diffs.map((d) => d.id)
    : staged.found;
  state.found = new Set(foundIds);
  state.foundAt = new Map(foundIds.map((id, i) => [id, 10.6 + i * 0.16]));
  state.score = staged.score;
  state.scoreAtLevelStart = staged.score;
  state.combo = staged.combo;
  state.bestCombo = staged.bestCombo;
  state.mistakes = staged.mistakes;
  state.hintsLeft = staged.hintsLeft;
  state.hintsUsed = staged.hintsUsed ?? 0;
  state.timeLeft = staged.timeLeft;
  state.status = staged.status ?? "playing";
  state.stars = staged.stars ?? 0;
  state.timeBonus = staged.timeBonus ?? 0;
  state.hintDiff = staged.hint ?? null;
  state.hintUntil = state.clock + 60;
  state.toast = staged.toast
    ? { text: staged.toast, born: state.clock - 0.4, good: true }
    : null;
  state.events = [];
  return true;
}
