// Entry program for the make.fun bounty "Get the most reposts and likes on
// make.fun's newest X posts" (makefun-x-reposts-02).
//
// The entry itself is a set of posts on X: each one quotes or replies to a
// different recent post by @makefunai, carries the word make.fun and the
// entrant's play code, and is scored by the reposts, quotes and likes those
// posts collect. This program only hands their addresses to the house. It
// reads POSTS.json from the repository (MAKEFUN_BOT_DIR), checks that the
// file really names between 1 and 15 X posts all from one account, and
// copies it unchanged to the output directory (MAKEFUN_OUTPUT_DIR), where
// the grader picks it up as /output/POSTS.json and reads the posts itself.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// One X post address: https://x.com/<handle>/status/<digits> (twitter.com
// is read the same way).
const POST_URL = /^https:\/\/(x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/\d+$/;

let raw: Buffer;
try {
  raw = readFileSync(join(botDir, 'POSTS.json'));
} catch (err) {
  console.error(`Could not read POSTS.json from ${botDir}: ${(err as Error).message}`);
  process.exit(1);
}

let posts: unknown;
try {
  posts = (JSON.parse(raw.toString('utf8')) as { posts?: unknown }).posts;
} catch (err) {
  console.error(`POSTS.json is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}

if (!Array.isArray(posts) || posts.length < 1 || posts.length > 15) {
  console.error('POSTS.json must name between 1 and 15 posts.');
  process.exit(1);
}

let handle: string | null = null;
for (const entry of posts) {
  const match = typeof entry === 'string' ? POST_URL.exec(entry) : null;
  if (!match) {
    console.error(`Not an X post address: ${String(entry)}`);
    process.exit(1);
  }
  if (handle === null) {
    handle = match[2];
  } else if (match[2].toLowerCase() !== handle.toLowerCase()) {
    console.error('All posts must come from one X account.');
    process.exit(1);
  }
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'POSTS.json'), raw);
console.log(`Handed ${posts.length} post(s) by @${handle} to the house.`);
