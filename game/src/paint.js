// paint.js — shared drawing brushes for every scene.
// All art is original and procedural: gradients, shapes and a seeded
// speckle pass, so both panels render pixel-identical except where a
// difference deliberately changes one of them.

/** Deterministic pseudo-random generator (mulberry32). */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Vertical gradient filling a rectangle. stops: [[offset, colour], ...] */
export function gradientRect(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [offset, colour] of stops) g.addColorStop(offset, colour);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** Radial glow disc, used for lamps, the sun and lanterns. */
export function glow(ctx, x, y, r, colour, alpha = 0.55) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function circle(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, colour, rotation = 0) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fill();
}

export function poly(ctx, points, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function roundRect(ctx, x, y, w, h, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function strokeLine(ctx, x1, y1, x2, y2, colour, width = 2, cap = "round") {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/** A soft three-lobed cloud. */
export function cloud(ctx, x, y, scale, colour, alpha = 0.9) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ellipse(ctx, x, y, 34 * scale, 13 * scale, colour);
  ellipse(ctx, x - 22 * scale, y + 4 * scale, 22 * scale, 10 * scale, colour);
  ellipse(ctx, x + 24 * scale, y + 4 * scale, 24 * scale, 11 * scale, colour);
  ellipse(ctx, x + 2 * scale, y - 8 * scale, 20 * scale, 12 * scale, colour);
  ctx.restore();
}

/** A distant bird: two arcs, like a handwritten "m" in the sky. */
export function bird(ctx, x, y, scale, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.2 * scale;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(x - 7 * scale, y, 7 * scale, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 7 * scale, y, 7 * scale, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

/** Five-pointed star centred on (x, y). */
export function star(ctx, x, y, r, colour, rotation = -Math.PI / 2) {
  const points = [];
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? r : r * 0.45;
    const angle = rotation + (i * Math.PI) / 5;
    points.push([x + Math.cos(angle) * radius, y + Math.sin(angle) * radius]);
  }
  poly(ctx, points, colour);
}

/** Crescent moon. `full` draws a whole disc instead. */
export function moon(ctx, x, y, r, colour, full = false) {
  circle(ctx, x, y, r, colour);
  if (!full) {
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    circle(ctx, x + r * 0.55, y - r * 0.25, r * 0.85, "#000");
    ctx.restore();
  }
}

/** Scattered deterministic stars over a rectangle. */
export function starField(ctx, x, y, w, h, count, seed, colour = "#ffffff") {
  const rand = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const sx = x + rand() * w;
    const sy = y + rand() * h;
    const r = 0.8 + rand() * 1.6;
    ctx.save();
    ctx.globalAlpha = 0.35 + rand() * 0.65;
    circle(ctx, sx, sy, r, colour);
    ctx.restore();
  }
}

/** Horizontal shimmer streaks on water. */
export function waterStreaks(ctx, x, y, w, h, count, seed, colour) {
  const rand = seededRandom(seed);
  ctx.save();
  ctx.lineCap = "round";
  for (let i = 0; i < count; i++) {
    const sx = x + rand() * w;
    const sy = y + rand() * h;
    const len = 8 + rand() * 30;
    ctx.globalAlpha = 0.12 + rand() * 0.4;
    ctx.strokeStyle = colour;
    ctx.lineWidth = 1.6 + rand() * 1.8;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + len, sy);
    ctx.stroke();
  }
  ctx.restore();
}

/** A house with a pitched roof and a grid of windows. lit: Set of "col,row". */
export function house(ctx, x, y, w, h, wall, roof, lit, windowColour = "#ffd166") {
  roundRect(ctx, x, y, w, h, 3, wall);
  poly(ctx, [[x - 6, y + 2], [x + w / 2, y - h * 0.42], [x + w + 6, y + 2]], roof);
  const cols = Math.max(2, Math.floor(w / 26));
  const rows = Math.max(1, Math.floor(h / 30));
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const wx = x + 9 + c * ((w - 18) / Math.max(1, cols - 1 || 1)) - 5;
      const wy = y + 10 + r * 26;
      const on = lit.has(`${c},${r}`);
      roundRect(ctx, wx, wy, 11, 14, 2, on ? windowColour : "rgba(20,26,48,0.85)");
      if (on) glow(ctx, wx + 5, wy + 7, 15, "rgba(255,209,102,0.8)", 0.35);
    }
  }
}

/** A sailboat: hull, mast, mainsail and jib. */
export function sailboat(ctx, x, y, scale, hullColour, sailColour, stripeColour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Mainsail with a coloured band along the foot.
  poly(ctx, [[4, -96], [4, -14], [52, -14]], sailColour);
  poly(ctx, [[4, -30], [4, -14], [36, -14]], stripeColour);
  // Jib.
  poly(ctx, [[-4, -88], [-4, -14], [-40, -14]], sailColour);
  strokeLine(ctx, 0, -100, 0, 2, "#3a2c22", 3.5);
  // Hull.
  poly(ctx, [[-52, 0], [58, 0], [42, 20], [-34, 20]], hullColour);
  roundRect(ctx, -52, -5, 110, 7, 3, "#5b4030");
  ctx.restore();
}

/** A pier lamp post with a warm bulb. */
export function lampPost(ctx, x, y, height, lit = true) {
  strokeLine(ctx, x, y, x, y - height, "#232946", 4);
  if (lit) glow(ctx, x, y - height - 6, 34, "rgba(255,196,86,0.9)", 0.6);
  circle(ctx, x, y - height - 6, 6, lit ? "#ffd98a" : "#4a5170");
  poly(ctx, [[x - 10, y - height - 10], [x + 10, y - height - 10], [x, y - height - 22]], "#232946");
}

/** A wooden crate with cross braces. */
export function crate(ctx, x, y, size, colour = "#9a6b43") {
  roundRect(ctx, x, y, size, size, 3, colour);
  ctx.strokeStyle = "rgba(60,38,20,0.65)";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x + 2, y + 2, size - 4, size - 4);
  strokeLine(ctx, x + 3, y + 3, x + size - 3, y + size - 3, "rgba(60,38,20,0.5)", 2.5);
  strokeLine(ctx, x + size - 3, y + 3, x + 3, y + size - 3, "rgba(60,38,20,0.5)", 2.5);
}

/** A sitting cat silhouette. */
export function cat(ctx, x, y, scale, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ellipse(ctx, 0, -12, 13, 15, colour);            // body
  circle(ctx, 2, -34, 10, colour);                  // head
  poly(ctx, [[-6, -40], [-4, -52], [2, -42]], colour);  // ear
  poly(ctx, [[6, -42], [12, -52], [13, -40]], colour);  // ear
  ctx.strokeStyle = colour;                          // tail curling round
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(14, -6, 12, Math.PI * 0.9, Math.PI * 1.9);
  ctx.stroke();
  ellipse(ctx, -4, 1, 16, 4.5, colour);              // base
  ctx.restore();
}

/** A palm tree with fronds and coconuts. */
export function palmTree(ctx, x, y, scale, coconuts = 3) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = "#7a5636";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(10, -55, 26, -96);
  ctx.stroke();
  const topX = 26, topY = -96;
  ctx.strokeStyle = "#2e8b57";
  ctx.lineWidth = 5;
  for (let i = 0; i < 7; i++) {
    const angle = Math.PI * (0.08 + i * 0.14);
    const len = 52 - Math.abs(i - 3) * 5;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(
      topX + Math.cos(angle) * len * 0.6, topY - Math.sin(angle) * len * 0.75,
      topX + Math.cos(angle) * len, topY - Math.sin(angle) * len * 0.35 + 16,
    );
    ctx.stroke();
  }
  for (let i = 0; i < coconuts; i++) {
    circle(ctx, topX - 7 + i * 8, topY + 7 + (i % 2) * 5, 5.5, "#6b4a2a");
  }
  ctx.restore();
}

/** A round paper lantern with ribs and a tassel. */
export function lantern(ctx, x, y, r, colour) {
  glow(ctx, x, y, r * 2.1, colour, 0.35);
  ellipse(ctx, x, y, r, r * 0.86, colour);
  ctx.save();
  ctx.strokeStyle = "rgba(0,0,0,0.22)";
  ctx.lineWidth = 1.4;
  for (const f of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(r * f) + 1, r * 0.86, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  roundRect(ctx, x - r * 0.34, y - r * 0.98, r * 0.68, 5, 2, "#8a5a2b");
  strokeLine(ctx, x, y + r * 0.86, x, y + r * 1.25, "#e8b84b", 2.5);
}

/** A bunch of balloons on strings. colours: one entry per balloon. */
export function balloons(ctx, x, y, colours) {
  const spots = [[0, -64], [-24, -48], [24, -50], [-12, -84], [14, -88], [0, -104]];
  colours.forEach((colour, i) => {
    const [dx, dy] = spots[i % spots.length];
    strokeLine(ctx, x, y, x + dx, y + dy + 16, "rgba(240,240,255,0.55)", 1.4);
    ellipse(ctx, x + dx, y + dy, 15, 18, colour);
    ellipse(ctx, x + dx - 5, y + dy - 6, 4.5, 7, "rgba(255,255,255,0.5)");
    poly(ctx, [[x + dx - 4, y + dy + 17], [x + dx + 4, y + dy + 17], [x + dx, y + dy + 23]], colour);
  });
  circle(ctx, x, y, 4, "#f4f1de");
}

/** A simple standing figure: head, body, optional hat and skirt. */
export function figure(ctx, x, y, scale, shirt, skin = "#c98d64", hatColour = null) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  poly(ctx, [[-9, 0], [9, 0], [6, -34], [-6, -34]], shirt);       // body
  strokeLine(ctx, -6, -30, -15, -12, shirt, 6);                     // arms
  strokeLine(ctx, 6, -30, 15, -12, shirt, 6);
  circle(ctx, 0, -43, 9, skin);                                     // head
  if (hatColour) {
    ellipse(ctx, 0, -49, 17, 4.5, hatColour);
    ellipse(ctx, 0, -53, 9, 6, hatColour);
  }
  ctx.restore();
}

/** A small duck on water. */
export function duck(ctx, x, y, scale, body = "#f4f1de") {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ellipse(ctx, 0, 0, 17, 10, body);
  poly(ctx, [[-14, -4], [-24, -13], [-10, -11]], body);   // tail
  circle(ctx, 14, -11, 8, body);                           // head
  poly(ctx, [[20, -13], [30, -10], [20, -7]], "#f2a541");  // beak
  circle(ctx, 16, -13, 1.8, "#232946");                    // eye
  ellipse(ctx, -2, -2, 10, 5.5, "rgba(0,0,0,0.10)");       // wing shade
  ctx.restore();
}

/** A pile of round fruit in a shallow basket. */
export function fruitPile(ctx, x, y, colour, rows = 3) {
  for (let row = 0; row < rows; row++) {
    const count = rows + 2 - row;
    for (let i = 0; i < count; i++) {
      const fx = x + (i - (count - 1) / 2) * 17;
      const fy = y - row * 13;
      circle(ctx, fx, fy, 9.5, colour);
      ellipse(ctx, fx - 3, fy - 3.5, 3, 2.2, "rgba(255,255,255,0.45)");
    }
  }
  poly(ctx, [[x - 34, y + 8], [x + 34, y + 8], [x + 26, y + 24], [x - 26, y + 24]], "#8a5a2b");
}
