// Harbour Lights entry hand-in (Node 22, standard library only).
// Copies game/ and screenshots/ from beside this file to /output and
// writes /output/dossier.json with the kit's vendored buildDossier, so
// the judge reads exactly the screenshots and source shipped here.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";
import type { DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's caps: dossier text, screenshot count/size, and the size of
// game/ beside the output folder's own entry limit.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, "game"), join(out, "game"), { recursive: true });
  mkdirSync(join(out, "screenshots"), { recursive: true });
  const shots = join(here, "screenshots");
  if (existsSync(shots)) {
    cpSync(shots, join(out, "screenshots"), { recursive: true });
  }
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
}

try {
  handIn();
  console.log(`Harbour Lights handed in to ${out}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
