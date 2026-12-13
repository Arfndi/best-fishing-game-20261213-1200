// Emberfin Lake — entry hand-in program for the make.fun fishing game bounty.
//
// Copies the playable game/ tree and the screenshots/ renders from this
// repository into the output directory (MAKEFUN_OUTPUT_DIR outside the
// grader, /output inside it), then writes dossier.json with the kit's
// buildDossier so the handed-in dossier matches the gate's rebuild exactly.
// The copy is sorted and content-only: no timestamps, no randomness, no
// network, so two runs over the same repository are byte-identical.

import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_DIR = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// The caps the scorer hands buildDossier for this bounty (see kit RULES):
// dossier text at most 160 KiB, at most 4 screenshots of at most 256 KiB,
// game/ at most 993 entries and 48 MiB in all.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
} as const;

function copyTreeSorted(sourceDir: string, targetDir: string): number {
  let copied = 0;
  mkdirSync(targetDir, { recursive: true });
  const names = readdirSync(sourceDir).sort();
  for (const name of names) {
    const sourcePath = join(sourceDir, name);
    const targetPath = join(targetDir, name);
    const info = statSync(sourcePath);
    if (info.isDirectory()) {
      copied += copyTreeSorted(sourcePath, targetPath);
    } else if (info.isFile()) {
      copyFileSync(sourcePath, targetPath);
      copied += 1;
    } else {
      throw new Error(`refusing to hand in a non-regular file: ${sourcePath}`);
    }
  }
  return copied;
}

function requireDirectory(path: string, label: string): void {
  if (!existsSync(path) || !statSync(path).isDirectory()) {
    throw new Error(`missing ${label} directory: ${path}`);
  }
}

function validateEntry(gameDir: string, shotsDir: string): void {
  // Fail loudly here, with a named cause, rather than handing the gate a
  // tree it would refuse: the page must exist and the renders must be
  // 3 or 4 PNG/JPEG files inside the per-image byte cap.
  const indexHtml = join(gameDir, 'index.html');
  if (!existsSync(indexHtml) || !statSync(indexHtml).isFile()) {
    throw new Error(`missing game page: ${indexHtml}`);
  }
  const shots = readdirSync(shotsDir)
    .filter((name) => !name.startsWith('.'))
    .sort();
  if (shots.length < 3 || shots.length > DOSSIER_CAPS.screenshots.max) {
    throw new Error(`screenshots/ must hold 3 or 4 renders, found ${shots.length}`);
  }
  for (const name of shots) {
    if (!/\.(png|jpe?g)$/i.test(name)) {
      throw new Error(`screenshot is not PNG or JPEG: ${name}`);
    }
    const bytes = statSync(join(shotsDir, name)).size;
    if (bytes > DOSSIER_CAPS.screenshots.max_bytes) {
      throw new Error(`screenshot ${name} is ${bytes} bytes, over the 262144 cap`);
    }
  }
}

function main(): void {
  const gameDir = join(REPO_DIR, 'game');
  const shotsDir = join(REPO_DIR, 'screenshots');
  requireDirectory(gameDir, 'game');
  requireDirectory(shotsDir, 'screenshots');
  validateEntry(gameDir, shotsDir);

  // Start from a clean output so a stale file can never ride along.
  rmSync(join(OUTPUT_DIR, 'game'), { recursive: true, force: true });
  rmSync(join(OUTPUT_DIR, 'screenshots'), { recursive: true, force: true });
  rmSync(join(OUTPUT_DIR, 'dossier.json'), { force: true });
  mkdirSync(OUTPUT_DIR, { recursive: true });

  const gameFiles = copyTreeSorted(gameDir, join(OUTPUT_DIR, 'game'));
  const shotFiles = copyTreeSorted(shotsDir, join(OUTPUT_DIR, 'screenshots'));
  const dossier = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);

  console.log(`handed in ${gameFiles} game files, ${shotFiles} screenshots, dossier ${dossier.length} bytes`);
}

main();
