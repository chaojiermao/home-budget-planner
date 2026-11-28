// HomeLedger hand-in program (Node 22, standard library only).
//
// What this does: it gathers the entry — the site in app/, the screenshots in
// screenshots/ — into the output directory, then writes dossier.json there
// with the make.fun library vendored at vendor/makefun-frontend.ts. The
// dossier is the summary the judge reads: the screenshots, the files the
// first load fetches and their sizes, and the site's own source.
//
// The grader runs this program in a fresh container with no network, a
// read-only copy of this repository, and a writable /output. Outside the
// grader, MAKEFUN_OUTPUT_DIR stands in for /output, so a local check is:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// To look at the site itself instead, run `node serve.ts` and open
// http://localhost:8080 in a browser.
//
// The library file vendor/makefun-frontend.ts must stay exactly as the kit
// shipped it: the scorer rebuilds the dossier with its own copy and requires
// the two to match byte for byte.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The repository root is the directory this file lives in.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });

// The whole site, as plain static files.
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });

// The maker's screenshots of the site running (the first by name is the cover).
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The caps mirror the gate's own limits, so a build that passes here is one
// the gate accepts: at most 4 screenshots of 256 KiB each, at most 993 files
// and directories totalling 16 MiB under app/, and a dossier text of at most
// 160 KiB (only that cap shapes the bytes; the others refuse outright).
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
