// Entry program for a make.fun bounty whose entry is a set of posts on X.
//
// The posts themselves live on X; this program's only job is to hand their
// addresses to the grader. It reads POSTS.json from the bot directory
// (MAKEFUN_BOT_DIR, default /bot), checks that the file names between 1 and
// 15 posts and that every address is a well-formed X post URL from a single
// account, and then copies the file exactly as it is into the output
// directory (MAKEFUN_OUTPUT_DIR, default /output), where the grader reads
// /output/POSTS.json and scores the posts it finds there.
//
// Run it the way the grader does:
//   MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// A single X post address: https://x.com/<handle>/status/<id>, where the
// handle is letters, digits or underscores and the id is all digits.
// twitter.com addresses are accepted and read the same way.
const POST_URL = /^https:\/\/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/;

function fail(message) {
  console.error(`POSTS.json: ${message}`);
  process.exit(1);
}

let raw;
try {
  raw = readFileSync(join(botDir, 'POSTS.json'));
} catch (err) {
  fail(`could not be read from ${botDir} (${err.message})`);
}

let parsed;
try {
  parsed = JSON.parse(raw.toString('utf8'));
} catch (err) {
  fail(`is not valid JSON (${err.message})`);
}

const posts = parsed?.posts;
if (!Array.isArray(posts)) {
  fail('must be an object with a "posts" array');
}
if (posts.length < 1 || posts.length > 15) {
  fail(`must name between 1 and 15 posts, but names ${posts.length}`);
}

let handle = null;
for (const [index, entry] of posts.entries()) {
  const match = typeof entry === 'string' ? POST_URL.exec(entry) : null;
  if (!match) {
    fail(`entry ${index + 1} of ${posts.length} is not an X post URL: ${JSON.stringify(entry)}`);
  }
  if (handle === null) {
    handle = match[1];
  } else if (match[1] !== handle) {
    fail(`all posts must be from one account, but entry ${index + 1} (${entry}) is from @${match[1]} while the rest are from @${handle}`);
  }
}

// The file passed every check: hand it over exactly as it was given.
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'POSTS.json'), raw);
console.log(`Handed ${posts.length} post(s) from @${handle} to ${join(outputDir, 'POSTS.json')}`);
