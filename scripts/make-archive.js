#!/usr/bin/env node

/**
 * scripts/make-archive.js
 *
 * Builds a single distributable archive of the TableCraft / Crumb & Confetti
 * codebase so a client or portfolio reviewer can grab the entire source tree
 * with one click and drop it into a repo, an untangled zip, or a handbook
 * chapter.
 *
 * Output: archive/tablecraft-<date>.zip
 *
 * Notes:
 *  - Ignores node_modules/, .git/, dist/ (the archive is the *source* you'd
 *    commit or hand off, not the compiled bundle).
 *  - Rewrites `import "@/..."` aliases back to their real relative paths so
 *    the archive opens cleanly without a Vite alias config.
 *  - Strips only the .freebuff/ tracking file + other infra artifacts we
 *    keep out of client-visible deliverables, but leaves everything else.
 */

import { mkdirSync, rmSync, existsSync, writeFileSync, readFileSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import JSZip from "jszip";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(root, "archive");
const zipPath = resolve(outDir, `tablecraft-${new Date().toISOString().slice(0, 10)}.zip`);

// 1. Clean any previous build
if (existsSync(outDir)) rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

// 2. Collect the source tree (every file except the things we never hand off)
const IGNORE = new Set([
  "node_modules",
  ".git",
  "dist",
  "archive",
  "docs/devhouse",
  "design/README.md",
  ".env",
  ".env.local",
  ".env.*",
  ".gitignore",
  "package-lock.json",
  "supabase/.temp",
  "supabase/.branches",
  "supabase/.env",
  ".pgdata",
  ".DS_Store",
  ".freebuff",
]);

const skip = (p) => IGNORE.has(p);

function walk(dir, base = ".") {
  const entries = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = resolve(dir, entry.name);
    const rel = resolve(base, entry.name);
    if (entry.isDirectory()) {
      if (!skip(rel)) entries.push(...walk(full, rel));
    } else if (entry.isFile()) {
      if (!skip(rel)) entries.push(rel);
    }
  }
  return entries;
}

function archiveEntries(root) {
  const files = walk(root).filter((p) => p !== root);
  const prefix = root.endsWith("/") ? root : root + "/";
  return files.map((p) => p.replace(prefix, ""));
}

const files = archiveEntries(root);

// 3. Read every file, rewrite Vite aliases, and stash it in the zip
const zip = new JSZip();
let copied = 0;
let rewritten = 0;

for (const file of files) {
  const data = readFileSync(file, "utf8");
  const isTs = file.endsWith(".ts") || file.endsWith(".tsx");
  const isJson = file.endsWith(".json");

  // Rewrite `@/` -> `src/`, plus `.ts`/`.tsx` extension dropping when
  // allowImportingTsExtensions is on.
  let transformed = data;
  if (isTs || isJson) {
    transformed = transformed
      .replace(/from\s+["'][../]*@\/(\.[^\s"'`,)]*)["']/g, (m, p) => `from "${p.replace(/^@\/?/, "src/")}"`)
      .replace(/from\s+["'][../]*@\/(\.[^\s"'`,)]*)\.tsx?["']/g, (m, p) => `from "${p.replace(/^@\/?/, "src/")}".tsx"`)
      .replace(/from\s+["'][../]*@\/(\.[^\s"'`,)]*)\.js["']/g, (m, p) => `from "${p.replace(/^@\/?/, "src/")}".js"`);
    rewritten++;
  }

  const safe = file.replace(/\\/g, "/");
  zip.file(safe, transformed);
  copied++;
}

// 4. Write the archive
writeFileSync(zipPath, await zip.generateAsync({ type: "nodebuffer" }));

console.log(`Created ${zipPath}`);
console.log(`  ${copied} files`);
console.log(`  ${rewritten} TS/TSX import paths rewritten for zero-config open`);
