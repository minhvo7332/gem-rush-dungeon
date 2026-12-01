// Gem Rush Dungeon — make.fun entry program (Node 22, standard library only).
//
// The entry itself is the X post: an AI agent builds a tiny browser dungeon
// game from one prompt while you watch, and the video of it is posted on X.
// This program has exactly one job: hand POST.json — the post's address — to
// the grader. It copies POST.json from the repository root to
// /output/POST.json, after checking it is a small JSON object naming an X
// post. Nothing this program writes about the post is scored: the house reads
// the post itself from X.
//
// The one prompt that built the game (see index.html):
//   "Build a tiny browser dungeon game: a torch-lit hero moves with WASD or
//   arrow keys, collects all 8 gems, dodges 3 slimes, and reaches the exit
//   before the 60-second torch burns out. Score, particles, win/lose
//   screens, WebAudio bleeps."
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const ONE_PROMPT =
  'Build a tiny browser dungeon game: a torch-lit hero moves with WASD or ' +
  'arrow keys, collects all 8 gems, dodges 3 slimes, and reaches the exit ' +
  'before the 60-second torch burns out. Score, particles, win/lose ' +
  'screens, WebAudio bleeps.';

const POST_URL =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/[^/]+\/status\/\d+([/?#].*)?$/;

function fail(message: string): never {
  console.error(`gem-rush-dungeon: ${message}`);
  process.exit(1);
}

console.log('gem-rush-dungeon — one prompt, one dungeon');
console.log(`prompt: "${ONE_PROMPT}"`);

const postPath = join(BOT_DIR, 'POST.json');
let size: number;
try {
  size = statSync(postPath).size;
} catch {
  fail(`POST.json not found in ${BOT_DIR}`);
}
if (size > 16384) {
  fail(`POST.json is ${size} bytes, over the 16384-byte limit`);
}

let post: unknown;
try {
  post = JSON.parse(readFileSync(postPath, 'utf8'));
} catch (err) {
  fail(`POST.json does not parse: ${(err as Error).message}`);
}
if (typeof post !== 'object' || post === null || Array.isArray(post)) {
  fail('POST.json must be a JSON object');
}
const url = (post as { url?: unknown }).url;
if (typeof url !== 'string' || !POST_URL.test(url)) {
  fail('POST.json must name an X post: https://x.com/<handle>/status/<id>');
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(postPath, join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  fail(`POST.json could not be copied to ${OUTPUT_DIR}: ${(err as Error).message}`);
}

console.log(`post: ${url}`);
console.log(`POST.json copied to ${join(OUTPUT_DIR, 'POST.json')}`);
