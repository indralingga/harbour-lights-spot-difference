// scenes.js — the three hand-drawn scenes and their differences.
// Each painter draws one 568x512 panel. The left panel is painted with an
// empty `changed` set; the right panel passes the level's difference ids,
// and the painter branches on them. Everything else is identical, including
// the seeded speckles, so the only differences are the ones listed.

import {
  seededRandom, gradientRect, glow, circle, ellipse, poly, roundRect,
  strokeLine, cloud, bird, star, starField, waterStreaks, house, sailboat,
  lampPost, crate, cat, palmTree, lantern, balloons, figure, duck, fruitPile,
} from "./paint.js";

export const PANEL_W = 568;
export const PANEL_H = 512;

/* ------------------------------------------------------------------ */
/* Level 1 — Harbour Lights: a fishing harbour at dusk.                */
/* ------------------------------------------------------------------ */

function paintHarbour(ctx, changed) {
  gradientRect(ctx, 0, 0, PANEL_W, 306, [
    [0, "#252c5c"], [0.45, "#6d4a7a"], [0.78, "#e07a5f"], [1, "#f2b880"],
  ]);
  starField(ctx, 0, 0, PANEL_W, 120, 46, 11);
  // Crescent moon, top left.
  circle(ctx, 66, 62, 20, "#f6ead2");
  circle(ctx, 77, 55, 17, "#2c3268");
  // Low sun and its glow.
  glow(ctx, 292, 296, 130, "rgba(255,170,90,0.95)", 0.75);
  circle(ctx, 292, 296, 42, "#ffd9a0");
  cloud(ctx, 118, 92, 1.05, "#8d6b9e", 0.75);
  cloud(ctx, 430, 66, 0.85, "#7a5c94", 0.7);
  cloud(ctx, 252, 138, 0.65, "#c98a8a", 0.55);
  cloud(ctx, 512, 150, 0.55, "#a9748f", 0.5);
  // Birds heading home. Difference: one bird is missing on the right.
  bird(ctx, 322, 84, 1, "#2b2f4e");
  if (!changed.has("birds")) bird(ctx, 356, 104, 0.85, "#2b2f4e");
  bird(ctx, 292, 112, 0.75, "#2b2f4e");
  bird(ctx, 392, 78, 0.7, "#2b2f4e");

  // Headlands on the horizon.
  poly(ctx, [[0, 306], [0, 268], [70, 252], [150, 282], [210, 306]], "#4a3f66");
  poly(ctx, [[380, 306], [452, 272], [568, 292], [568, 306]], "#54436e");

  // Harbour houses with lit windows.
  house(ctx, 12, 240, 72, 62, "#5d4a72", "#3c3358", new Set(["0,0", "1,1"]));
  // Difference: the upstairs window of the tall house goes dark.
  const tallLit = changed.has("window")
    ? new Set(["0,1"])
    : new Set(["1,0", "0,1"]);
  house(ctx, 92, 228, 66, 74, "#6b547e", "#443a63", tallLit);
  house(ctx, 164, 250, 54, 52, "#55456e", "#382f52", new Set(["0,0"]));
  // Flag on the first house. Difference: it vanishes on the right.
  strokeLine(ctx, 48, 212, 48, 176, "#2b2f4e", 3);
  if (!changed.has("flag")) {
    poly(ctx, [[48, 176], [76, 184], [48, 194]], "#e63946");
  }

  // Lighthouse on its rocks. Difference: the lamp is dark on the right.
  poly(ctx, [[446, 392], [472, 338], [528, 330], [562, 378], [568, 392]], "#3e3657");
  poly(ctx, [[486, 344], [492, 150], [520, 150], [528, 344]], "#f4f1de");
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(486, 344); ctx.lineTo(492, 150); ctx.lineTo(520, 150); ctx.lineTo(528, 344);
  ctx.closePath(); ctx.clip();
  for (const [y, h] of [[168, 30], [226, 30], [284, 30]]) {
    ctx.fillStyle = "#d64550";
    ctx.fillRect(484, y, 48, h);
  }
  ctx.restore();
  roundRect(ctx, 484, 140, 44, 12, 3, "#2b2f4e");
  const lampLit = !changed.has("lamp");
  if (lampLit) {
    glow(ctx, 506, 126, 58, "rgba(255,214,120,0.95)", 0.85);
    poly(ctx, [[500, 126], [392, 96], [392, 150]], "rgba(255,224,150,0.20)");
  }
  roundRect(ctx, 494, 112, 24, 28, 3, lampLit ? "#ffe3a3" : "#39406b");
  strokeLine(ctx, 506, 112, 506, 140, "#2b2f4e", 3);
  poly(ctx, [[490, 112], [522, 112], [506, 92]], "#2b2f4e");
  roundRect(ctx, 499, 306, 14, 38, 6, "#2b2f4e");

  // Water.
  gradientRect(ctx, 0, 306, PANEL_W, PANEL_H - 306, [
    [0, "#7a5a7e"], [0.25, "#4a4a7d"], [1, "#232a52"],
  ]);
  waterStreaks(ctx, 0, 316, PANEL_W, 180, 70, 23, "#ffb98a");
  waterStreaks(ctx, 0, 340, PANEL_W, 160, 50, 29, "#a8c8ec");
  // Sun reflection column.
  const rand = seededRandom(37);
  for (let i = 0; i < 26; i++) {
    const y = 312 + i * 7.4;
    const w = 14 + rand() * 46;
    ctx.save();
    ctx.globalAlpha = 0.5 - i * 0.014;
    strokeLine(ctx, 292 - w / 2 + (rand() - 0.5) * 22, y, 292 + w / 2, y, "#ffd9a0", 3);
    ctx.restore();
  }

  // Pier with posts, lamps and crates.
  for (let x = 14; x < 392; x += 46) {
    roundRect(ctx, x, 376, 9, 58, 3, "#3a2c3e");
  }
  roundRect(ctx, 0, 362, 398, 15, 4, "#5b4030");
  for (let x = 8; x < 398; x += 30) {
    strokeLine(ctx, x, 363, x, 376, "rgba(0,0,0,0.25)", 2);
  }
  lampPost(ctx, 64, 362, 60);
  lampPost(ctx, 196, 362, 60);
  lampPost(ctx, 332, 362, 60);
  crate(ctx, 112, 330, 32);
  crate(ctx, 146, 330, 32);
  // Difference: the top crate of the stack is gone on the right.
  if (!changed.has("crates")) crate(ctx, 129, 300, 30);
  // Barrels and rope coil.
  roundRect(ctx, 356, 332, 24, 30, 7, "#7a5636");
  strokeLine(ctx, 356, 342, 380, 342, "rgba(0,0,0,0.3)", 3);
  strokeLine(ctx, 356, 354, 380, 354, "rgba(0,0,0,0.3)", 3);
  ctx.strokeStyle = "#c9a876";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(88, 358, 15, 5, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(88, 355, 10, 3.6, 0, 0, Math.PI * 2); ctx.stroke();
  // Cat watching the boats. Difference: its coat changes colour.
  cat(ctx, 240, 362, 0.95, changed.has("cat") ? "#e07a3f" : "#232946");

  // Boats. Difference: the big boat's sail changes colour.
  ellipse(ctx, 292, 456, 74, 9, "rgba(10,14,36,0.35)");
  sailboat(ctx, 292, 430, 1.15, "#8c4a3c",
    changed.has("sail") ? "#2a9d8f" : "#f6ead2",
    changed.has("sail") ? "#f6ead2" : "#2a9d8f");
  ellipse(ctx, 424, 478, 48, 7, "rgba(10,14,36,0.35)");
  sailboat(ctx, 424, 456, 0.68, "#3c5a7d", "#fdf6e3", "#d64550");
  // Rowboat, bottom left.
  ellipse(ctx, 88, 484, 58, 8, "rgba(10,14,36,0.35)");
  poly(ctx, [[34, 462], [142, 462], [122, 484], [54, 484]], "#6b7f59");
  roundRect(ctx, 34, 456, 108, 8, 4, "#8a5a2b");
  strokeLine(ctx, 96, 458, 128, 438, "#8a5a2b", 4);
  ellipse(ctx, 132, 436, 9, 4, "#a9743f", -0.6);

  // Buoy. Difference: red becomes green.
  ellipse(ctx, 478, 484, 26, 6, "rgba(10,14,36,0.4)");
  poly(ctx, [[462, 482], [494, 482], [486, 448], [470, 448]], changed.has("buoy") ? "#2e9e62" : "#d64550");
  roundRect(ctx, 467, 462, 22, 8, 3, "#f4f1de");
  circle(ctx, 478, 444, 5, "#ffd166");
}

/* ------------------------------------------------------------------ */
/* Level 2 — Terrace Morning: rice terraces and a village hut.         */
/* ------------------------------------------------------------------ */

function terraceBand(ctx, y, height, colour, wobble, seed) {
  const rand = seededRandom(seed);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, y + rand() * wobble);
  for (let x = 0; x <= PANEL_W; x += 71) {
    ctx.quadraticCurveTo(x + 35, y - wobble + rand() * wobble * 2, x + 71, y + rand() * wobble);
  }
  ctx.lineTo(PANEL_W, y + height);
  ctx.lineTo(0, y + height);
  ctx.closePath();
  ctx.fill();
}

function paintTerraces(ctx, changed) {
  gradientRect(ctx, 0, 0, PANEL_W, 270, [
    [0, "#a8d8f0"], [0.6, "#d9eec9"], [1, "#fdf3c9"],
  ]);
  glow(ctx, 86, 78, 86, "rgba(255,224,138,0.95)", 0.8);
  circle(ctx, 86, 78, 33, "#ffe9a8");
  cloud(ctx, 210, 66, 0.9, "#ffffff", 0.95);
  cloud(ctx, 486, 128, 0.75, "#ffffff", 0.9);
  cloud(ctx, 120, 150, 0.6, "#ffffff", 0.8);
  bird(ctx, 300, 96, 0.8, "#4a6b8a");
  bird(ctx, 336, 116, 0.65, "#4a6b8a");

  // Kite with a bow tail. Difference: the kite changes colour.
  const kiteColour = changed.has("kite") ? "#7b5ea7" : "#e63946";
  strokeLine(ctx, 408, 118, 372, 210, "rgba(70,80,110,0.6)", 1.6);
  poly(ctx, [[408, 52], [436, 88], [408, 124], [380, 88]], kiteColour);
  poly(ctx, [[408, 52], [436, 88], [408, 88]], "rgba(255,255,255,0.35)");
  strokeLine(ctx, 380, 88, 436, 88, "rgba(0,0,0,0.2)", 2);
  const tailRand = seededRandom(41);
  for (let i = 0; i < 5; i++) {
    const tx = 408 - i * 7 + (tailRand() - 0.5) * 6;
    const ty = 130 + i * 17;
    poly(ctx, [[tx, ty], [tx - 9, ty - 5], [tx - 9, ty + 5]], "#f2a541");
    poly(ctx, [[tx, ty], [tx + 9, ty - 5], [tx + 9, ty + 5]], "#2a9d8f");
  }

  // Mountain ridges.
  poly(ctx, [[0, 268], [90, 178], [190, 238], [290, 168], [400, 242], [500, 186], [568, 236], [568, 268]], "#7fae8e");
  poly(ctx, [[0, 278], [120, 214], [250, 262], [380, 208], [568, 266], [568, 278]], "#5d9470");

  // Terraced fields, back to front.
  const bands = [
    [262, 34, "#8fce6e"], [292, 36, "#79c25e"], [324, 38, "#93d977"],
    [358, 40, "#6fb855"], [394, 42, "#86cc68"], [432, 44, "#74bd58"],
    [470, 46, "#8fce6e"],
  ];
  bands.forEach(([y, h, colour], i) => terraceBand(ctx, y, h, colour, 7, 100 + i));
  // Water sheen on each terrace. Difference: one sheen is missing.
  bands.forEach(([y], i) => {
    ctx.save();
    ctx.globalAlpha = 0.5;
    for (let s = 0; s < 4; s++) {
      const sx = 30 + s * 140 + (i % 2) * 46;
      if (changed.has("sheen") && i === 4 && s === 1) continue;
      strokeLine(ctx, sx, y + 16, sx + 74, y + 16, "#eaf7ff", 4);
    }
    ctx.restore();
  });
  // Seedling rows on the front terraces.
  const seedRand = seededRandom(53);
  ctx.strokeStyle = "#3f7d3a";
  ctx.lineWidth = 2;
  for (let i = 0; i < 130; i++) {
    const x = seedRand() * PANEL_W;
    const y = 400 + seedRand() * 104;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y - 8);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 3, y - 8);
    ctx.stroke();
  }

  // Village hut. Difference: the thatch roof changes colour.
  roundRect(ctx, 132, 262, 104, 62, 4, "#c9a876");
  for (let x = 142; x < 232; x += 14) {
    strokeLine(ctx, x, 264, x, 322, "rgba(120,84,44,0.45)", 3);
  }
  poly(ctx, [[118, 268], [184, 216], [250, 268]],
    changed.has("roof") ? "#2a7f7f" : "#a9743f");
  poly(ctx, [[118, 268], [184, 216], [196, 268]], "rgba(255,255,255,0.16)");
  roundRect(ctx, 168, 282, 30, 42, 4, "#6b4a2a");
  roundRect(ctx, 140, 280, 20, 20, 3, "#ffe9a8");
  roundRect(ctx, 208, 280, 20, 20, 3, "#5d7d8a");
  // Stilts and steps.
  strokeLine(ctx, 140, 324, 140, 344, "#7a5636", 6);
  strokeLine(ctx, 228, 324, 228, 344, "#7a5636", 6);

  // Palms. Difference: coconuts drop from three to one on the left palm.
  palmTree(ctx, 48, 356, 1.05, changed.has("coconuts") ? 1 : 3);
  palmTree(ctx, 516, 384, 0.9, 3);
  palmTree(ctx, 286, 330, 0.62, 2);

  // Farmer by the path. Difference: the shirt changes colour.
  ellipse(ctx, 272, 404, 26, 6, "rgba(40,70,40,0.3)");
  figure(ctx, 272, 402, 1.05, changed.has("shirt") ? "#d64550" : "#2a9d8f",
    "#b07a52", "#e8c87a");
  strokeLine(ctx, 288, 378, 300, 402, "#7a5636", 4); // walking stick

  // Scarecrow. Difference: its straw hat is gone on the right.
  strokeLine(ctx, 452, 398, 452, 306, "#7a5636", 6);
  strokeLine(ctx, 416, 330, 488, 322, "#7a5636", 5);
  poly(ctx, [[434, 372], [470, 372], [464, 322], [440, 322]], "#c95d63");
  for (const x of [440, 452, 464]) strokeLine(ctx, x, 324, x, 370, "rgba(255,255,255,0.4)", 3);
  circle(ctx, 452, 308, 14, "#e8c87a");
  circle(ctx, 447, 306, 2, "#4a3520");
  circle(ctx, 457, 306, 2, "#4a3520");
  if (!changed.has("hat")) {
    ellipse(ctx, 452, 296, 26, 6, "#e8c87a");
    ellipse(ctx, 452, 290, 14, 9, "#dcb95e");
  }
  bird(ctx, 486, 318, 0.7, "#3c3c3c"); // crow on the arm

  // Buffalo grazing. Difference: its coat turns pale.
  const coat = changed.has("buffalo") ? "#d8cbb8" : "#6e6259";
  ellipse(ctx, 378, 478, 62, 10, "rgba(40,70,40,0.3)");
  for (const lx of [336, 356, 402, 420]) roundRect(ctx, lx, 448, 11, 30, 5, coat);
  ellipse(ctx, 378, 438, 56, 30, coat);
  ellipse(ctx, 430, 446, 22, 17, coat);
  ctx.strokeStyle = "#e8e0cc";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(424, 428, 17, Math.PI * 0.95, Math.PI * 1.75); ctx.stroke();
  circle(ctx, 438, 442, 3, "#2b2b2b");
  ellipse(ctx, 446, 456, 10, 7, "rgba(0,0,0,0.18)");
  ctx.strokeStyle = coat;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(324, 428);
  ctx.quadraticCurveTo(310, 452, 318, 474);
  ctx.stroke();
  circle(ctx, 318, 478, 6, "rgba(0,0,0,0.35)");

  // Duck pond, bottom left. Difference: one duck is missing.
  ellipse(ctx, 112, 472, 108, 34, "#7fc4d8");
  ellipse(ctx, 112, 468, 96, 28, "#9fd4e4");
  waterStreaks(ctx, 24, 452, 176, 36, 16, 61, "#ffffff");
  duck(ctx, 62, 462, 0.95);
  if (!changed.has("ducks")) duck(ctx, 116, 478, 1.05);
  duck(ctx, 164, 458, 0.8, "#f2d492");

  // Flower patch, bottom right. Difference: pink blooms turn yellow.
  const flowerColour = changed.has("flowers") ? "#ffd166" : "#ef7aa5";
  const flowerRand = seededRandom(67);
  for (let i = 0; i < 26; i++) {
    const x = 452 + flowerRand() * 104;
    const y = 470 + flowerRand() * 34;
    strokeLine(ctx, x, y + 8, x, y, "#3f7d3a", 2);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(ctx, x + Math.cos(a) * 4, y + Math.sin(a) * 4, 3.4, flowerColour);
    }
    circle(ctx, x, y, 2.4, "#fff3c9");
  }
}

/* ------------------------------------------------------------------ */
/* Level 3 — Night Market: lanterns, stalls and balloons.             */
/* ------------------------------------------------------------------ */

function marketStall(ctx, x, awningA, awningB) {
  // Posts and counter.
  roundRect(ctx, x + 6, 330, 8, 150, 3, "#4a3520");
  roundRect(ctx, x + 150, 330, 8, 150, 3, "#4a3520");
  roundRect(ctx, x, 404, 164, 76, 5, "#6b4a2a");
  roundRect(ctx, x, 404, 164, 14, 5, "#8a5a2b");
  for (let i = 0; i < 5; i++) {
    strokeLine(ctx, x + 18 + i * 32, 424, x + 18 + i * 32, 474, "rgba(0,0,0,0.25)", 3);
  }
  // Striped awning: a sloped canopy band with a scalloped valance.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 8, 342);
  ctx.lineTo(x + 14, 304);
  ctx.lineTo(x + 150, 304);
  ctx.lineTo(x + 172, 342);
  ctx.closePath();
  ctx.clip();
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 === 0 ? awningA : awningB;
    ctx.fillRect(x - 8 + i * 20, 300, 20, 46);
  }
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.fillRect(x - 8, 332, 180, 14);
  ctx.restore();
  for (let i = 0; i < 9; i++) {
    circle(ctx, x + 2 + i * 20, 344, 10, i % 2 === 0 ? awningA : awningB);
  }
  roundRect(ctx, x + 8, 298, 148, 9, 4, "#4a3520");
}

function paintMarket(ctx, changed) {
  gradientRect(ctx, 0, 0, PANEL_W, 360, [
    [0, "#171d3d"], [0.55, "#2c2a55"], [1, "#4a3560"],
  ]);
  starField(ctx, 0, 0, PANEL_W, 210, 90, 71);
  // Moon. Difference: crescent on the left, full on the right.
  glow(ctx, 492, 70, 62, "rgba(246,234,210,0.8)", 0.55);
  circle(ctx, 492, 70, 26, "#f6ead2");
  if (!changed.has("moon")) circle(ctx, 506, 61, 22, "#1d2447");
  circle(ctx, 484, 78, 4, "rgba(180,165,140,0.5)");
  circle(ctx, 498, 56, 3, "rgba(180,165,140,0.45)");

  // Rooftops behind the stalls.
  poly(ctx, [[0, 330], [0, 262], [60, 232], [128, 262], [196, 238], [272, 268],
    [348, 240], [428, 266], [500, 242], [568, 268], [568, 330]], "#232046");
  const winRand = seededRandom(73);
  for (let i = 0; i < 26; i++) {
    const x = 14 + winRand() * 532;
    const y = 272 + winRand() * 44;
    roundRect(ctx, x, y, 10, 13, 2, winRand() > 0.4 ? "#ffd98a" : "#33305e");
  }

  // Two strings of lanterns. Difference: one lantern changes colour.
  const lanternColours = ["#e63946", "#f2a541", "#2a9d8f", "#ef7aa5", "#ffd166"];
  const strings = [
    { y: 64, sag: 52, count: 7, seed: 0 },
    { y: 128, sag: 44, count: 8, seed: 2 },
  ];
  for (const s of strings) {
    ctx.strokeStyle = "rgba(240,230,255,0.4)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, s.y);
    ctx.quadraticCurveTo(PANEL_W / 2, s.y + s.sag * 2, PANEL_W + 6, s.y - 8);
    ctx.stroke();
    for (let i = 0; i < s.count; i++) {
      const t = (i + 0.5) / s.count;
      const x = -6 + t * (PANEL_W + 12);
      const y = (1 - t) * (1 - t) * s.y + 2 * (1 - t) * t * (s.y + s.sag * 2)
        + t * t * (s.y - 8);
      let colour = lanternColours[(i + s.seed) % lanternColours.length];
      // The third lantern of the lower string: gold becomes blue.
      if (changed.has("lantern") && s.seed === 2 && i === 2) colour = "#4a7de0";
      strokeLine(ctx, x, y, x, y + 12, "rgba(240,230,255,0.5)", 2);
      lantern(ctx, x, y + 30, 17, colour);
    }
  }

  // Ground.
  gradientRect(ctx, 0, 452, PANEL_W, 60, [[0, "#3a2c4e"], [1, "#241c38"]]);
  ellipse(ctx, 284, 492, 270, 16, "rgba(255,200,120,0.10)");

  // Three stalls. Difference: the middle awning changes its stripes.
  marketStall(ctx, 16, "#2a9d8f", "#f4f1de");
  marketStall(ctx, 202, changed.has("awning") ? "#7b5ea7" : "#d64550", "#f4f1de");
  marketStall(ctx, 388, "#f2a541", "#f4f1de");

  // Stall 1: fruit. Difference: the oranges turn green.
  fruitPile(ctx, 62, 382, changed.has("fruit") ? "#8fce6e" : "#f28c38");
  fruitPile(ctx, 112, 382, "#b565a7");
  fruitPile(ctx, 152, 386, "#d64550", 2);
  // Hanging lamp over the fruit. Difference: it is dark on the right.
  const stallLampLit = !changed.has("stall-lamp");
  strokeLine(ctx, 98, 346, 98, 356, "#2b2f4e", 3);
  if (stallLampLit) glow(ctx, 98, 366, 40, "rgba(255,205,110,0.95)", 0.7);
  circle(ctx, 98, 366, 8, stallLampLit ? "#ffe3a3" : "#454b73");
  poly(ctx, [[84, 362], [112, 362], [98, 348]], "#2b2f4e");

  // Stall 2: a steaming pot and jars. Difference: one jar is missing.
  ellipse(ctx, 248, 398, 30, 10, "#3c3c4e");
  roundRect(ctx, 222, 372, 52, 28, 8, "#565670");
  ellipse(ctx, 248, 372, 26, 8, "#e8b84b");
  ctx.strokeStyle = "rgba(255,255,255,0.65)";
  ctx.lineWidth = 3.5;
  ctx.lineCap = "round";
  for (const dx of [-12, 0, 12]) {
    ctx.beginPath();
    ctx.moveTo(248 + dx, 360);
    ctx.quadraticCurveTo(242 + dx, 346, 250 + dx, 334);
    ctx.stroke();
  }
  const jarColours = ["#2a9d8f", "#e63946", "#f2a541", "#7b5ea7"];
  jarColours.forEach((colour, i) => {
    if (changed.has("jars") && i === 2) return;
    const x = 296 + i * 21;
    roundRect(ctx, x, 376, 17, 26, 5, colour);
    roundRect(ctx, x + 3, 370, 11, 7, 3, "#8a5a2b");
    ellipse(ctx, x + 5, 386, 3, 6, "rgba(255,255,255,0.4)");
  });

  // Stall 3: hanging cloth and a sign. Difference: star becomes a moon.
  const clothColours = ["#ef7aa5", "#4a7de0", "#ffd166", "#2a9d8f", "#b565a7"];
  clothColours.forEach((colour, i) => {
    const x = 404 + i * 27;
    roundRect(ctx, x, 352, 21, 48, 3, colour);
    for (let d = 0; d < 3; d++) {
      circle(ctx, x + 10, 364 + d * 14, 3, "rgba(255,255,255,0.55)");
    }
  });
  // Round sign board mounted above the awning.
  strokeLine(ctx, 470, 300, 470, 288, "#8a5a2b", 4);
  glow(ctx, 470, 268, 40, "rgba(255,205,110,0.8)", 0.45);
  circle(ctx, 470, 268, 21, "#3c3358");
  ctx.strokeStyle = "#e8b84b";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(470, 268, 21, 0, Math.PI * 2); ctx.stroke();
  if (changed.has("sign")) {
    circle(ctx, 470, 268, 12, "#ffd98a");
    circle(ctx, 477, 264, 10, "#3c3358");
  } else {
    star(ctx, 470, 268, 13, "#ffd98a");
  }
  fruitPile(ctx, 438, 388, "#ffd166", 2);
  fruitPile(ctx, 502, 388, "#8fce6e", 2);

  // Shoppers. Difference: one shopper's shirt changes colour.
  ellipse(ctx, 182, 500, 24, 6, "rgba(0,0,0,0.35)");
  figure(ctx, 182, 498, 1.1, "#e8b84b", "#b07a52", "#d64550");
  ellipse(ctx, 368, 502, 24, 6, "rgba(0,0,0,0.35)");
  figure(ctx, 368, 500, 1.1, changed.has("shopper") ? "#2a9d8f" : "#7b5ea7",
    "#8a5a3c", null);
  roundRect(ctx, 380, 462, 16, 20, 3, "#c95d63"); // shopping bag

  // Cat on a crate. Difference: the cat is gone on the right.
  crate(ctx, 30, 470, 40);
  if (!changed.has("cat")) cat(ctx, 50, 470, 0.9, "#2b2f4e");

  // Balloons for sale. Difference: one balloon is missing.
  const balloonColours = changed.has("balloons")
    ? ["#e63946", "#2a9d8f", "#ffd166", "#ef7aa5"]
    : ["#e63946", "#2a9d8f", "#ffd166", "#ef7aa5", "#4a7de0"];
  balloons(ctx, 534, 500, balloonColours);
}

/* ------------------------------------------------------------------ */
/* Level catalogue: names, timers and the difference lists.            */
/* Coordinates are panel-local (568x512); r is the click radius.       */
/* ------------------------------------------------------------------ */

export const LEVELS = [
  {
    id: "harbour",
    name: "Harbour Lights",
    subtitle: "A fishing harbour at dusk",
    time: 180,
    paint: paintHarbour,
    diffs: [
      { id: "lamp", x: 506, y: 126, r: 40, label: "the lighthouse lamp" },
      { id: "sail", x: 318, y: 366, r: 48, label: "the big boat's sail" },
      { id: "flag", x: 60, y: 186, r: 32, label: "the harbour flag" },
      { id: "window", x: 149, y: 245, r: 26, label: "the upstairs window" },
      { id: "crates", x: 144, y: 315, r: 34, label: "the stacked crate" },
      { id: "cat", x: 240, y: 336, r: 32, label: "the harbour cat" },
      { id: "buoy", x: 478, y: 464, r: 34, label: "the buoy" },
      { id: "birds", x: 352, y: 98, r: 40, label: "the homeward birds" },
    ],
  },
  {
    id: "terraces",
    name: "Terrace Morning",
    subtitle: "Rice terraces after sunrise",
    time: 210,
    paint: paintTerraces,
    diffs: [
      { id: "kite", x: 408, y: 88, r: 44, label: "the kite" },
      { id: "roof", x: 184, y: 238, r: 46, label: "the hut roof" },
      { id: "coconuts", x: 80, y: 240, r: 34, label: "the coconuts" },
      { id: "hat", x: 452, y: 296, r: 36, label: "the scarecrow's hat" },
      { id: "shirt", x: 272, y: 368, r: 36, label: "the farmer's shirt" },
      { id: "buffalo", x: 378, y: 440, r: 50, label: "the buffalo" },
      { id: "ducks", x: 116, y: 472, r: 38, label: "the ducks" },
      { id: "flowers", x: 498, y: 478, r: 38, label: "the flower patch" },
      { id: "sheen", x: 214, y: 410, r: 42, label: "the terrace sheen" },
    ],
  },
  {
    id: "market",
    name: "Night Market",
    subtitle: "Lanterns, stalls and balloons",
    time: 240,
    paint: paintMarket,
    diffs: [
      { id: "moon", x: 492, y: 70, r: 42, label: "the moon" },
      { id: "lantern", x: 178, y: 196, r: 36, label: "the paper lantern" },
      { id: "awning", x: 284, y: 326, r: 46, label: "the middle awning" },
      { id: "fruit", x: 62, y: 378, r: 40, label: "the fruit pile" },
      { id: "stall-lamp", x: 98, y: 362, r: 32, label: "the stall lamp" },
      { id: "jars", x: 346, y: 388, r: 36, label: "the spice jars" },
      { id: "sign", x: 470, y: 268, r: 36, label: "the stall sign" },
      { id: "shopper", x: 368, y: 464, r: 38, label: "the shopper" },
      { id: "cat", x: 50, y: 442, r: 34, label: "the market cat" },
      { id: "balloons", x: 534, y: 424, r: 50, label: "the balloons" },
    ],
  },
];
