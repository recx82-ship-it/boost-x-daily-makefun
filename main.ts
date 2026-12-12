// Boost make.fun's newest posts on X — entry program.
// Copies POSTS.json (the quote-post URLs from @rexibeh8) into the output
// directory so the house scorer can read each post's reposts, quotes and
// likes. Node 22, standard library only.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const source = join(botDir, "POSTS.json");
if (!existsSync(source)) {
  throw new Error(`POSTS.json not found in ${botDir}`);
}

const parsed = JSON.parse(readFileSync(source, "utf8"));
if (!Array.isArray(parsed.posts) || parsed.posts.length === 0) {
  throw new Error("POSTS.json must hold a non-empty posts array");
}
for (const url of parsed.posts) {
  if (typeof url !== "string" || !/^https:\/\/x\.com\/rexibeh8\/status\/\d+$/.test(url)) {
    throw new Error(`unexpected post URL: ${url}`);
  }
}

mkdirSync(outputDir, { recursive: true });
const destination = join(outputDir, "POSTS.json");
copyFileSync(source, destination);

// Verify the copy landed byte-for-byte; the scorer reads this file, so a
// truncated or altered copy must fail loudly here rather than score zero.
const before = readFileSync(source);
const after = readFileSync(destination);
if (!before.equals(after)) {
  throw new Error("POSTS.json copy does not match the source bytes");
}
