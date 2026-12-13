// Duskwater Angler — entry hand-in program (Node 22, standard library only).
//
// The game itself is the static site under game/ (index.html plus its ES
// modules, no network requests, keyboard and mouse). This program copies
// game/ and screenshots/ beside it into the output directory and writes
// dossier.json there with the vendored make.fun library, which is the
// summary the judge reads. In the grader the output is /output; locally,
// MAKEFUN_OUTPUT_DIR stands in for it:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// To play locally instead: node serve.ts, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this competition: the dossier text budget shapes the
// bytes; the rest refuse an entry the scorer would refuse anyway (more than
// four screenshots or one over 256 KiB, an oversized game/ tree), so a local
// run fails loudly here instead of silently in the grader.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Count files and bytes under a directory, for the hand-in summary line. */
function measure(dir: string): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = measure(path);
      files += sub.files;
      bytes += sub.bytes;
    } else if (entry.isFile()) {
      files += 1;
      bytes += statSync(path).size;
    }
  }
  return { files, bytes };
}

function handIn(): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
  let dossier: string;
  try {
    dossier = buildDossier(out, caps);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
    return;
  }
  writeFileSync(join(out, 'dossier.json'), dossier);
  const game = measure(join(out, 'game'));
  const shots = measure(join(out, 'screenshots'));
  console.log(
    `Duskwater Angler handed in: game ${game.files} files/${game.bytes} bytes, ` +
    `screenshots ${shots.files} files/${shots.bytes} bytes, dossier ${Buffer.byteLength(dossier)} bytes.`,
  );
}

handIn();
