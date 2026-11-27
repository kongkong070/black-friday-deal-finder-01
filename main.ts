// Bargain Beacon — hand-in program (Node 22, standard library only).
//
// The site lives in app/ next to this file: plain static files, no build
// step, no network at run time. This program's only job is to hand it in:
// it copies app/ and screenshots/ into the output directory and writes
// dossier.json there, using the kit's vendored library so the scorer can
// rebuild the same dossier byte for byte. Outside the grader's container,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { buildDossier } from "./vendor/makefun-frontend.ts";
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The grader mounts the output directory, so never remove it itself —
// clear only what is inside it, then fill it from this repository.
mkdirSync(outDir, { recursive: true });
for (const child of readdirSync(outDir)) {
  rmSync(join(outDir, child), { recursive: true, force: true });
}

// Refuse to hand in a half-built site: the entry page must exist and the
// screenshots must be the 3 or 4 real renders the gate allows.
function validateHandIn(out: string): void {
  if (!existsSync(join(out, "app", "index.html"))) {
    throw new Error("hand-in is missing app/index.html");
  }
  const shotsDir = join(out, "screenshots");
  if (!existsSync(shotsDir)) throw new Error("hand-in is missing screenshots/");
  const shots = readdirSync(shotsDir).filter((f) => !f.startsWith("."));
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(`hand-in needs 3 or 4 screenshots, found ${shots.length}`);
  }
}

cpSync(join(here, "app"), join(outDir, "app"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(outDir, "screenshots"), { recursive: true });
}
validateHandIn(outDir);

writeFileSync(
  join(outDir, "dossier.json"),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
