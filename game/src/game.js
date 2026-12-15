// game.js — Harbour Lights state and rules.
// Pure logic, no drawing: render.js reads this state, main.js feeds it
// pointer and keyboard events, and sound/status events queue up in
// state.events for main.js to drain each frame.

import { LEVELS, PANEL_W, PANEL_H } from "./scenes.js";

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const PANELS = [
  { x: 36, y: 124 },
  { x: 676, y: 124 },
];
export { PANEL_W, PANEL_H };

/** Clickable buttons along the bottom bar, shared by render and input. */
export const BUTTONS = [
  { id: "hint", x: 36, y: 668, w: 168, h: 52, label: "Hint", key: "H" },
  { id: "pause", x: 218, y: 668, w: 150, h: 52, label: "Pause", key: "P" },
  { id: "restart", x: 382, y: 668, w: 168, h: 52, label: "Restart", key: "R" },
  { id: "sound", x: 564, y: 668, w: 150, h: 52, label: "Sound", key: "M" },
];

/** Level tabs on the right of the bottom bar (short names fit the tabs). */
const TAB_NAMES = ["Harbour", "Terraces", "Market"];
export const LEVEL_TABS = LEVELS.map((level, i) => ({
  id: `level-${i}`,
  level: i,
  x: 760 + i * 164,
  y: 668,
  w: 150,
  h: 52,
  label: TAB_NAMES[i],
}));

/** The big button on the win / lose / pause card. */
export const CARD_BUTTON = { x: 490, y: 496, w: 300, h: 58 };

const WRONG_TIME_PENALTY = 5;
const HINT_SCORE_COST = 30;
const HINTS_PER_LEVEL = 3;

export function createGame() {
  const state = {
    levelIndex: 0,
    status: "playing", // playing | paused | won | lost
    found: new Set(),
    foundAt: new Map(),
    score: 0,
    scoreAtLevelStart: 0,
    combo: 0,
    bestCombo: 0,
    mistakes: 0,
    hintsLeft: HINTS_PER_LEVEL,
    hintsUsed: 0,
    timeLeft: LEVELS[0].time,
    clock: 0,
    frozen: false, // screenshot staging freezes the timer
    muted: false,
    ripples: [], // {panel, x, y, born, good}
    toast: null, // {text, born, good}
    hintDiff: null,
    hintUntil: 0,
    shakeUntil: 0,
    hover: null, // {panel, x, y}
    reticle: { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
    stars: 0,
    timeBonus: 0,
    lastTickSecond: -1,
    events: [], // {type, ...} drained by main.js
  };
  return state;
}

export function level(state) {
  return LEVELS[state.levelIndex];
}

export function remaining(state) {
  return level(state).diffs.length - state.found.size;
}

export function startLevel(state, index, keepScore = true) {
  state.levelIndex = index;
  state.status = "playing";
  state.found = new Set();
  state.foundAt = new Map();
  if (!keepScore) state.score = 0;
  state.scoreAtLevelStart = state.score;
  state.combo = 0;
  state.bestCombo = 0;
  state.mistakes = 0;
  state.hintsLeft = HINTS_PER_LEVEL;
  state.hintsUsed = 0;
  state.timeLeft = LEVELS[index].time;
  state.ripples = [];
  state.hintDiff = null;
  state.stars = 0;
  state.timeBonus = 0;
  state.lastTickSecond = -1;
  state.reticle = { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false };
  showToast(state, `${LEVELS[index].name} — find ${LEVELS[index].diffs.length} differences`, true);
  state.events.push({ type: "level", level: index });
}

function showToast(state, text, good) {
  state.toast = { text, born: state.clock, good };
}

function addRipple(state, panel, x, y, good) {
  state.ripples.push({ panel, x, y, born: state.clock, good });
}

/** Advance timers and expire transient effects. */
export function tick(state, dt) {
  if (state.frozen) return; // screenshot staging holds one perfect frame
  state.clock += dt;
  state.ripples = state.ripples.filter((r) => state.clock - r.born < 0.7);
  if (state.toast && state.clock - state.toast.born > 2.6) state.toast = null;
  if (state.hintDiff && state.clock > state.hintUntil) state.hintDiff = null;

  if (state.status !== "playing" || state.frozen) return;
  state.timeLeft -= dt;
  const whole = Math.ceil(state.timeLeft);
  if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
    state.lastTickSecond = whole;
    state.events.push({ type: "tick" });
  }
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.status = "lost";
    state.events.push({ type: "lose" });
  }
}

function winLevel(state) {
  state.status = "won";
  state.timeBonus = Math.round(state.timeLeft) * 5;
  state.score += state.timeBonus;
  const clean = state.mistakes + state.hintsUsed;
  state.stars = clean === 0 ? 3 : clean <= 3 ? 2 : 1;
  state.events.push({ type: "win", stars: state.stars });
}

/** A click (or Enter press) at panel-local coordinates. */
export function guessAt(state, panel, x, y) {
  if (state.status !== "playing") return;
  const diffs = level(state).diffs;
  let nearest = null;
  let nearestDist = Infinity;
  for (const diff of diffs) {
    const dist = Math.hypot(diff.x - x, diff.y - y);
    if (dist < nearestDist) {
      nearest = diff;
      nearestDist = dist;
    }
  }
  if (nearest && nearestDist <= nearest.r && !state.found.has(nearest.id)) {
    state.found.add(nearest.id);
    state.foundAt.set(nearest.id, state.clock);
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const points = 100 + (state.combo - 1) * 25;
    state.score += points;
    addRipple(state, 0, nearest.x, nearest.y, true);
    addRipple(state, 1, nearest.x, nearest.y, true);
    if (state.hintDiff === nearest.id) state.hintDiff = null;
    showToast(state, `Found ${nearest.label}  +${points}`, true);
    state.events.push({ type: "find", combo: state.combo, label: nearest.label });
    if (remaining(state) === 0) winLevel(state);
    return;
  }
  if (nearest && nearestDist <= nearest.r && state.found.has(nearest.id)) {
    addRipple(state, panel, x, y, true); // already marked: no penalty
    return;
  }
  state.mistakes += 1;
  state.combo = 0;
  state.timeLeft = Math.max(0, state.timeLeft - WRONG_TIME_PENALTY);
  state.shakeUntil = state.clock + 0.35;
  addRipple(state, panel, x, y, false);
  showToast(state, `Not there — ${WRONG_TIME_PENALTY} seconds lost`, false);
  state.events.push({ type: "wrong" });
  if (state.timeLeft <= 0 && !state.frozen) {
    state.status = "lost";
    state.events.push({ type: "lose" });
  }
}

/** Spend a hint: pulse a ring around one unfound difference. */
export function useHint(state) {
  if (state.status !== "playing") return;
  const unfound = level(state).diffs.filter((d) => !state.found.has(d.id));
  if (unfound.length === 0) return;
  if (state.hintsLeft <= 0) {
    showToast(state, "No hints left on this level", false);
    state.events.push({ type: "wrong" });
    return;
  }
  // Rotate through the unfound list so repeat hints move around.
  const pick = unfound[state.hintsUsed % unfound.length];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.combo = 0;
  state.score = Math.max(state.scoreAtLevelStart, state.score - HINT_SCORE_COST);
  state.hintDiff = pick.id;
  state.hintUntil = state.clock + 2.8;
  showToast(state, `Hint: look near ${pick.label}  −${HINT_SCORE_COST}`, true);
  state.events.push({ type: "hint", label: pick.label });
}

export function togglePause(state) {
  if (state.status === "playing") state.status = "paused";
  else if (state.status === "paused") state.status = "playing";
  else return;
  state.events.push({ type: "click" });
}

export function restartLevel(state) {
  state.score = state.scoreAtLevelStart;
  startLevel(state, state.levelIndex, true);
  state.events.push({ type: "click" });
}

export function nextLevel(state) {
  const next = (state.levelIndex + 1) % LEVELS.length;
  startLevel(state, next, true);
  state.events.push({ type: "click" });
}

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

/** A click anywhere on the 1280x800 view. */
export function clickView(state, x, y) {
  if (state.status === "won" || state.status === "lost" || state.status === "paused") {
    if (inside(CARD_BUTTON, x, y)) {
      if (state.status === "won") nextLevel(state);
      else if (state.status === "lost") restartLevel(state);
      else togglePause(state);
    }
    return;
  }
  for (const button of BUTTONS) {
    if (!inside(button, x, y)) continue;
    if (button.id === "hint") useHint(state);
    else if (button.id === "pause") togglePause(state);
    else if (button.id === "restart") restartLevel(state);
    else if (button.id === "sound") {
      state.muted = !state.muted;
      state.events.push({ type: "click" });
    }
    return;
  }
  for (const tab of LEVEL_TABS) {
    if (inside(tab, x, y)) {
      if (tab.level !== state.levelIndex) startLevel(state, tab.level, false);
      return;
    }
  }
  for (let panel = 0; panel < 2; panel++) {
    const origin = PANELS[panel];
    const lx = x - origin.x;
    const ly = y - origin.y;
    if (lx >= 0 && lx <= PANEL_W && ly >= 0 && ly <= PANEL_H) {
      state.reticle = { panel, x: lx, y: ly, visible: false };
      guessAt(state, panel, lx, ly);
      return;
    }
  }
}

/** Keyboard control: arrows/WASD move the ring, Enter guesses. */
export function keyAction(state, key, shiftKey) {
  const step = shiftKey ? 56 : 20;
  const move = (dx, dy) => {
    state.reticle.visible = true;
    state.reticle.x = Math.min(PANEL_W, Math.max(0, state.reticle.x + dx));
    state.reticle.y = Math.min(PANEL_H, Math.max(0, state.reticle.y + dy));
  };
  switch (key) {
    case "ArrowLeft": case "a": move(-step, 0); return true;
    case "ArrowRight": case "d": move(step, 0); return true;
    case "ArrowUp": case "w": move(0, -step); return true;
    case "ArrowDown": case "s": move(0, step); return true;
    case "Tab":
      state.reticle.panel = state.reticle.panel === 0 ? 1 : 0;
      state.reticle.visible = true;
      return true;
    case "Enter": case " ":
      if (state.status === "won") nextLevel(state);
      else if (state.status === "lost") restartLevel(state);
      else if (state.status === "paused") togglePause(state);
      else guessAt(state, state.reticle.panel, state.reticle.x, state.reticle.y);
      return true;
    case "h": case "H": useHint(state); return true;
    case "p": case "P": case "Escape": togglePause(state); return true;
    case "r": case "R": restartLevel(state); return true;
    case "m": case "M":
      state.muted = !state.muted;
      state.events.push({ type: "click" });
      return true;
    case "1": case "2": case "3": {
      const index = Number(key) - 1;
      if (index !== state.levelIndex) startLevel(state, index, false);
      return true;
    }
    default: return false;
  }
}

/** Format seconds as m:ss for the HUD. */
export function formatTime(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}
