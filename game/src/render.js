// render.js — draws the whole 1280x800 view from game state:
// HUD with the remaining counter and timer bar, the two pictures with
// found markers, hint pulse and ripples, the bottom button bar, toasts
// and the pause / win / lose cards.

import {
  PANELS, PANEL_W, PANEL_H, VIEW_W, VIEW_H, BUTTONS, LEVEL_TABS,
  CARD_BUTTON, level, remaining, formatTime,
} from "./game.js";
import { circle, ellipse, glow, roundRect, star, strokeLine } from "./paint.js";

const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
const INK = "#f4f1de";
const MUTED = "#a9b4d8";
const ACCENT = "#ffd166";
const GOOD = "#3ddc84";
const BAD = "#ff6b6b";

function text(ctx, value, x, y, size, colour = INK, align = "left", weight = 700) {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, y);
}

function pill(ctx, x, y, w, h, fill, stroke) {
  roundRect(ctx, x, y, w, h, h / 2, fill);
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, h / 2);
    ctx.stroke();
  }
}

/** Timer bar across the very top: green, amber, then pulsing red. */
function drawTimerBar(ctx, state) {
  const total = level(state).time;
  const fraction = Math.max(0, Math.min(1, state.timeLeft / total));
  ctx.fillStyle = "rgba(255,255,255,0.10)";
  ctx.fillRect(0, 0, VIEW_W, 8);
  let colour = GOOD;
  if (fraction < 0.18) colour = BAD;
  else if (fraction < 0.4) colour = "#f2a541";
  if (state.timeLeft <= 10 && state.status === "playing") {
    ctx.save();
    ctx.globalAlpha = 0.65 + 0.35 * Math.sin(state.clock * 10);
    ctx.fillStyle = colour;
    ctx.fillRect(0, 0, VIEW_W * fraction, 8);
    ctx.restore();
  } else {
    ctx.fillStyle = colour;
    ctx.fillRect(0, 0, VIEW_W * fraction, 8);
  }
}

function drawHud(ctx, state) {
  const current = level(state);
  // Title block, top left.
  text(ctx, "HARBOUR LIGHTS", 38, 40, 30, INK);
  text(ctx, `${current.name} · ${current.subtitle}`, 38, 74, 18, MUTED, "left", 600);
  text(ctx, `Level ${state.levelIndex + 1} of 3`, 38, 100, 15, ACCENT, "left", 700);

  // Centre counter pill: the number still to find, huge and readable.
  const left = remaining(state);
  pill(ctx, 452, 22, 376, 84, "rgba(16,22,46,0.88)", "rgba(255,209,102,0.55)");
  text(ctx, String(left), 560, 64, 58, ACCENT, "center", 800);
  text(ctx, left === 1 ? "difference" : "differences", 640, 48, 21, INK, "left", 700);
  text(ctx, "left to find", 640, 76, 21, MUTED, "left", 600);
  // Progress dots under the counter.
  const total = current.diffs.length;
  const dotGap = 22;
  const dotsX = 692 - ((total - 1) * dotGap) / 2;
  current.diffs.forEach((diff, i) => {
    const found = state.found.has(diff.id);
    circle(ctx, dotsX + i * dotGap, 96, 6, found ? GOOD : "rgba(255,255,255,0.22)");
    if (found) {
      ctx.strokeStyle = "#10301f";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(dotsX + i * dotGap - 3, 96);
      ctx.lineTo(dotsX + i * dotGap - 1, 99);
      ctx.lineTo(dotsX + i * dotGap + 3.5, 93);
      ctx.stroke();
    }
  });
  if (state.combo >= 2 && state.status === "playing") {
    text(ctx, `Combo ×${state.combo}`, 640, 117, 16, "#ffb98a", "center", 800);
  }

  // Score and clock, top right.
  text(ctx, "SCORE", 1242, 34, 14, MUTED, "right", 700);
  text(ctx, String(state.score), 1242, 62, 34, INK, "right", 800);
  const lowTime = state.timeLeft <= 30;
  text(ctx, `⏱ ${formatTime(state.timeLeft)}`, 1242, 96, 24,
    lowTime ? BAD : ACCENT, "right", 800);
}

/** One picture panel with its markers, hint pulse and ripples. */
function drawPanel(ctx, state, panel) {
  const origin = PANELS[panel];
  const current = level(state);
  const shaking = state.clock < state.shakeUntil;
  const shakeX = shaking ? Math.sin(state.clock * 90) * 4 : 0;

  ctx.save();
  ctx.translate(origin.x + shakeX, origin.y);
  // Drop shadow and frame.
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  roundRect(ctx, 0, 0, PANEL_W, PANEL_H, 16, "#10162e");
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(0, 0, PANEL_W, PANEL_H, 16);
  ctx.clip();
  const changed = panel === 1
    ? new Set(current.diffs.map((d) => d.id))
    : new Set();
  current.paint(ctx, changed);
  // Gentle vignette so the picture sits in its frame.
  const vignette = ctx.createRadialGradient(
    PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.42,
    PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.95);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(8,10,28,0.28)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // Hint pulse: expanding rings around one unfound difference.
  if (state.hintDiff) {
    const diff = current.diffs.find((d) => d.id === state.hintDiff);
    if (diff) {
      for (let i = 0; i < 3; i++) {
        const phase = (state.clock * 1.4 + i / 3) % 1;
        ctx.save();
        ctx.globalAlpha = (1 - phase) * 0.9;
        ctx.strokeStyle = ACCENT;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(diff.x, diff.y, 14 + phase * 44, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      circle(ctx, diff.x, diff.y, 5, ACCENT);
    }
  }

  // Found markers: a green ring and tick badge on both pictures.
  for (const diff of current.diffs) {
    if (!state.found.has(diff.id)) continue;
    const age = state.clock - (state.foundAt.get(diff.id) ?? 0);
    const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.35 : 1;
    const r = Math.min(diff.r, 40) * pop;
    ctx.save();
    ctx.strokeStyle = "rgba(10,40,24,0.55)";
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = GOOD;
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2); ctx.stroke();
    const bx = diff.x + r * 0.72;
    const by = diff.y - r * 0.72;
    circle(ctx, bx, by, 13, GOOD);
    ctx.strokeStyle = "#0d2b1a";
    ctx.lineWidth = 3.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(bx - 6, by);
    ctx.lineTo(bx - 2, by + 4.5);
    ctx.lineTo(bx + 6.5, by - 4.5);
    ctx.stroke();
    ctx.restore();
  }

  // Click ripples: green burst or red cross.
  for (const ripple of state.ripples) {
    if (ripple.panel !== panel) continue;
    const age = state.clock - ripple.born;
    const phase = age / 0.7;
    ctx.save();
    ctx.globalAlpha = 1 - phase;
    if (ripple.good) {
      ctx.strokeStyle = GOOD;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(ripple.x, ripple.y, 10 + phase * 42, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        circle(ctx,
          ripple.x + Math.cos(a) * (16 + phase * 40),
          ripple.y + Math.sin(a) * (16 + phase * 40),
          3.2, ACCENT);
      }
    } else {
      ctx.strokeStyle = BAD;
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      const s = 13;
      ctx.beginPath();
      ctx.moveTo(ripple.x - s, ripple.y - s);
      ctx.lineTo(ripple.x + s, ripple.y + s);
      ctx.moveTo(ripple.x + s, ripple.y - s);
      ctx.lineTo(ripple.x - s, ripple.y + s);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Hover ring (mouse) and keyboard reticle.
  if (state.hover && state.hover.panel === panel && state.status === "playing") {
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(state.hover.x, state.hover.y, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    circle(ctx, state.hover.x, state.hover.y, 2.6, "#ffffff");
  }
  if (state.reticle.visible && state.reticle.panel === panel) {
    const { x, y } = state.reticle;
    ctx.save();
    ctx.strokeStyle = ACCENT;
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.stroke();
    strokeLine(ctx, x - 30, y, x - 14, y, ACCENT, 3.5);
    strokeLine(ctx, x + 14, y, x + 30, y, ACCENT, 3.5);
    strokeLine(ctx, x, y - 30, x, y - 14, ACCENT, 3.5);
    strokeLine(ctx, x, y + 14, x, y + 30, ACCENT, 3.5);
    ctx.restore();
  }
  ctx.restore(); // unclip

  // Frame line and picture tag.
  ctx.strokeStyle = "rgba(255,255,255,0.28)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(1, 1, PANEL_W - 2, PANEL_H - 2, 16);
  ctx.stroke();
  pill(ctx, 14, 14, 118, 32, "rgba(10,14,34,0.72)", null);
  text(ctx, panel === 0 ? "PICTURE A" : "PICTURE B", 73, 31, 15, INK, "center", 800);
  ctx.restore();
}

function drawButton(ctx, rect, label, sub, active) {
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 14,
    active ? "#ffd166" : "rgba(255,255,255,0.10)");
  ctx.strokeStyle = active ? "#ffd166" : "rgba(255,255,255,0.30)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 14);
  ctx.stroke();
  text(ctx, label, rect.x + rect.w / 2, rect.y + 21, 19,
    active ? "#3a2c10" : INK, "center", 800);
  text(ctx, sub, rect.x + rect.w / 2, rect.y + 41, 13,
    active ? "#6b5518" : MUTED, "center", 600);
}

function drawBottomBar(ctx, state) {
  const labels = {
    hint: [`Hint (${state.hintsLeft})`, "press H"],
    pause: [state.status === "paused" ? "Resume" : "Pause", "press P"],
    restart: ["Restart", "press R"],
    sound: [state.muted ? "Sound off" : "Sound on", "press M"],
  };
  for (const button of BUTTONS) {
    const [label, sub] = labels[button.id];
    drawButton(ctx, button, label, sub, false);
  }
  LEVEL_TABS.forEach((tab, i) => {
    drawButton(ctx, tab, `${i + 1}. ${tab.label}`, `press ${i + 1}`,
      i === state.levelIndex);
  });
  text(ctx,
    "Click a difference in either picture · Arrows + Enter · Tab switches picture · Wrong click −5s",
    VIEW_W / 2, 752, 17, MUTED, "center", 600);
  text(ctx, `Mistakes ${state.mistakes} · Best combo ×${Math.max(1, state.bestCombo)}`,
    VIEW_W / 2, 778, 15, "rgba(169,180,216,0.75)", "center", 600);
}

function drawToast(ctx, state) {
  if (!state.toast) return;
  const age = state.clock - state.toast.born;
  const alpha = age < 0.18 ? age / 0.18 : age > 2.1 ? Math.max(0, (2.6 - age) / 0.5) : 1;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `700 21px ${FONT}`;
  const w = ctx.measureText(state.toast.text).width + 56;
  const x = (VIEW_W - w) / 2;
  pill(ctx, x, 584, w, 46,
    state.toast.good ? "rgba(16,54,34,0.92)" : "rgba(74,22,28,0.92)",
    state.toast.good ? GOOD : BAD);
  text(ctx, state.toast.text, VIEW_W / 2, 608, 21, INK, "center", 700);
  ctx.restore();
}

function drawCard(ctx, state) {
  ctx.fillStyle = "rgba(8,10,26,0.62)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const card = { x: 390, y: 196, w: 500, h: 372 };
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 40;
  roundRect(ctx, card.x, card.y, card.w, card.h, 24, "#1b2347");
  ctx.restore();
  ctx.strokeStyle = "rgba(255,209,102,0.6)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(card.x, card.y, card.w, card.h, 24);
  ctx.stroke();

  if (state.status === "paused") {
    text(ctx, "Paused", VIEW_W / 2, 300, 52, INK, "center", 800);
    text(ctx, `${remaining(state)} differences still hiding`, VIEW_W / 2, 356, 22, MUTED, "center", 600);
    text(ctx, `Time left ${formatTime(state.timeLeft)}`, VIEW_W / 2, 396, 22, ACCENT, "center", 700);
  } else if (state.status === "won") {
    text(ctx, "Level complete!", VIEW_W / 2, 258, 46, INK, "center", 800);
    for (let i = 0; i < 3; i++) {
      const earned = i < state.stars;
      if (earned) glow(ctx, 566 + i * 74, 330, 44, "rgba(255,209,102,0.9)", 0.6);
      star(ctx, 566 + i * 74, 330, 30, earned ? ACCENT : "rgba(255,255,255,0.18)");
    }
    text(ctx, `Time bonus +${state.timeBonus}`, VIEW_W / 2, 392, 22, MUTED, "center", 600);
    text(ctx, `Score ${state.score} · Mistakes ${state.mistakes} · Hints ${state.hintsUsed}`,
      VIEW_W / 2, 428, 22, INK, "center", 700);
  } else {
    text(ctx, "Time's up", VIEW_W / 2, 272, 52, INK, "center", 800);
    text(ctx, `${remaining(state)} differences were still hiding`,
      VIEW_W / 2, 338, 23, MUTED, "center", 600);
    text(ctx, `Score ${state.score}`, VIEW_W / 2, 392, 26, ACCENT, "center", 800);
  }

  const label = state.status === "won"
    ? (state.levelIndex < 2 ? "Next level →" : "Play again →")
    : state.status === "lost" ? "Try again" : "Resume";
  roundRect(ctx, CARD_BUTTON.x, CARD_BUTTON.y, CARD_BUTTON.w, CARD_BUTTON.h, 16, ACCENT);
  text(ctx, label, VIEW_W / 2, CARD_BUTTON.y + 30, 25, "#3a2c10", "center", 800);
}

/** Draw one frame. */
export function render(ctx, state) {
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, "#1c2650");
  bg.addColorStop(0.6, "#141b3a");
  bg.addColorStop(1, "#0d1229");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ellipse(ctx, 640, -60, 620, 150, "rgba(110,130,220,0.14)");

  drawPanel(ctx, state, 0);
  drawPanel(ctx, state, 1);
  drawHud(ctx, state);
  drawBottomBar(ctx, state);
  drawToast(ctx, state);
  drawTimerBar(ctx, state);
  if (state.status !== "playing") drawCard(ctx, state);
}
