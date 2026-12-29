#!/usr/bin/env node
/**
 * Fails when what the browser downloads before the first page is larger than the
 * size saved in entry-size.json. When something is worth its size, raise the
 * number there in the same change and say why.
 *
 *   node scripts/entry-size.mjs dist
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

/** The scripts that every page of an export starts with. */
export async function entryScripts(dir) {
  const html = await readFile(path.join(dir, 'index.html'), 'utf8');
  const names = [...html.matchAll(/<script src="([^"]+)"/g)].map((match) => match[1]);
  return Promise.all(names.map(async (name) => ({ name, gzipBytes: gzipSync(await readFile(path.join(dir, name))).length })));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { maxGzipBytes } = JSON.parse(await readFile(new URL('./entry-size.json', import.meta.url), 'utf8'));
  const scripts = await entryScripts(process.argv[2] ?? 'dist');
  const total = scripts.reduce((sum, { gzipBytes }) => sum + gzipBytes, 0);
  console.log(`Entry scripts: ${total.toLocaleString('en')} bytes compressed, at most ${maxGzipBytes.toLocaleString('en')} allowed.`);
  // Finding none means that the export changed, not that it became light.
  process.exit(scripts.length > 0 && total <= maxGzipBytes ? 0 : 1);
}
