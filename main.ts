// Dawnline — Mirror Lake Fishing: hand-in program (Node 22, standard library only).
// Copies this repository's game/ and screenshots/ to /output (MAKEFUN_OUTPUT_DIR stands
// in outside the grader) and writes /output/dossier.json with the kit's buildDossier,
// so the judge reads exactly the lake, line, fish, catch count and log the screenshots show.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The gate's caps: only text_max_bytes shapes the dossier bytes; the rest refuse an
// entry the scorer would refuse (screenshot count/size, game file count/size/path).
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`Dawnline handed in: game/, screenshots/ and dossier.json (${dossier.length} bytes) in ${out}`);
