// main.js — Harbour Lights boot and input wiring.
// Owns the canvas, the animation loop, pointer/keyboard translation into
// game actions, and draining game events into sound and the live status
// line for screen readers.

import {
  createGame, startLevel, tick, clickView, keyAction,
  PANELS, PANEL_W, PANEL_H, VIEW_W, VIEW_H, remaining,
} from "./game.js";
import { render } from "./render.js";
import { playSound, unlockAudio } from "./audio.js";
import { applyShot } from "./shots.js";

const canvas = document.getElementById("game");
const statusLine = document.getElementById("status");
const ctx = canvas.getContext("2d");

const state = createGame();
const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");
if (!shot || !applyShot(state, shot)) {
  const startAt = Math.min(2, Math.max(0, Number(params.get("level") ?? 1) - 1));
  startLevel(state, Number.isNaN(startAt) ? 0 : startAt, false);
  state.events = [];
}

/** Translate a pointer event into 1280x800 view coordinates. */
function viewPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function updateHover(event) {
  const { x, y } = viewPoint(event);
  state.hover = null;
  for (let panel = 0; panel < 2; panel++) {
    const lx = x - PANELS[panel].x;
    const ly = y - PANELS[panel].y;
    if (lx >= 0 && lx <= PANEL_W && ly >= 0 && ly <= PANEL_H) {
      state.hover = { panel, x: lx, y: ly };
    }
  }
}

canvas.addEventListener("pointermove", updateHover);
canvas.addEventListener("pointerleave", () => { state.hover = null; });
canvas.addEventListener("pointerdown", (event) => {
  unlockAudio();
  canvas.focus();
  const { x, y } = viewPoint(event);
  clickView(state, x, y);
});

window.addEventListener("keydown", (event) => {
  unlockAudio();
  if (keyAction(state, event.key, event.shiftKey)) {
    event.preventDefault();
  }
});

/** Turn queued game events into sound and spoken status updates. */
function drainEvents() {
  for (const event of state.events) {
    if (event.type === "find") {
      playSound("find", state.muted, event.combo);
      statusLine.textContent =
        `Found ${event.label}. ${remaining(state)} left to find.`;
    } else if (event.type === "wrong") {
      playSound("wrong", state.muted);
      statusLine.textContent = "Not a difference. Five seconds lost.";
    } else if (event.type === "hint") {
      playSound("hint", state.muted);
      statusLine.textContent = `Hint: look near ${event.label}.`;
    } else if (event.type === "win") {
      playSound("win", state.muted);
      statusLine.textContent = `Level complete with ${event.stars} stars.`;
    } else if (event.type === "lose") {
      playSound("lose", state.muted);
      statusLine.textContent = "Time is up.";
    } else if (event.type === "tick") {
      playSound("tick", state.muted);
    } else if (event.type === "click") {
      playSound("click", state.muted);
    }
  }
  state.events = [];
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  tick(state, dt);
  drainEvents();
  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
canvas.focus();
