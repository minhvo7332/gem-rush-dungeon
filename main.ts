// main.ts — Gem Rush Dungeon entry point for the make.fun bounty.
// Job: read POST.json (the X post URL for this entry), validate it, and
// copy it into the output directory so the bounty harness can find it.
// Node 22, standard library only — no dependencies.
import { readFileSync, writeFileSync, mkdirSync, chmodSync } from "node:fs";
import { join } from "node:path";

const GAME_PROMPT =
  "Build a tiny browser dungeon game: a torch-lit hero moves with WASD or arrow keys, " +
  "collects all 8 gems, dodges 3 slimes, and reaches the exit before the 60-second torch " +
  "burns out. Score, particles, win/lose screens, WebAudio bleeps.";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const postPath = join(botDir, "POST.json");

let raw: string;
try {
  raw = readFileSync(postPath, "utf8");
} catch (err) {
  console.error(`main.ts: cannot read ${postPath}: ${(err as Error).message}`);
  process.exit(1);
}

let post: unknown;
try {
  post = JSON.parse(raw);
} catch (err) {
  console.error(`main.ts: POST.json is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}

if (typeof post !== "object" || post === null || Array.isArray(post)) {
  console.error("main.ts: POST.json must be a JSON object with a url field");
  process.exit(1);
}

const rawUrl = (post as Record<string, unknown>).url;
if (typeof rawUrl !== "string" || rawUrl.length === 0) {
  console.error("main.ts: POST.json url must be a non-empty string");
  process.exit(1);
}

// A URL pasted in by hand often carries a trailing newline or space;
// trim it before the placeholder and shape checks below.
const url = rawUrl.trim();
if (url.length === 0) {
  console.error("main.ts: POST.json url must be a non-empty string");
  process.exit(1);
}

if (url.includes("REPLACE_AFTER_POSTING")) {
  console.error(
    "main.ts: POST.json still holds the placeholder URL — post the video on X first, " +
      "then put the real post URL in POST.json",
  );
  process.exit(1);
}

const postPattern = /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/\d+$/;
if (!postPattern.test(url)) {
  console.error(`main.ts: POST.json url is not an X post address: ${url}`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "POST.json");
writeFileSync(outPath, raw, { mode: 0o644 });
// writeFileSync's mode only applies at creation and is still masked by
// umask, so force 0644 explicitly to match the harness expectation.
chmodSync(outPath, 0o644);

console.log(`Game prompt: ${GAME_PROMPT}`);
console.log(`Post URL: ${url}`);
console.log(`main.ts: wrote ${outPath}`);
