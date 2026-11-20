#!/usr/bin/env node
// Converts the scriptlet library in third_party/scriptlets (GPLv3, fetched by
// scripts/fetch-scriptlets.sh) into adblock-rust `Resource` JSON:
//   - scriptlets (name ends in .js) -> kind application/javascript; content is
//     a `function name(...) {}` definition, which adblock-rust invokes with
//     the filter's arguments
//   - helpers (name ends in .fn)    -> kind fn/javascript, pulled in as dependencies
//   - requiresTrust                 -> permission bit 1 (only trusted lists may use it)
// Output: Resources/Adblock/scriptlets.json (bundled into Brick.app).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'third_party/scriptlets');
const outPath = join(root, 'Resources/Adblock/scriptlets.json');

const tag = readFileSync(join(srcDir, '.tag'), 'utf8').trim();
const { builtinScriptlets } = await import(pathToFileURL(join(srcDir, 'js/resources/scriptlets.js')).href);

const TRUSTED = 0b1;
const resources = [];
const skipped = [];
const names = new Set();

for (const s of builtinScriptlets) {
  const source = s.fn.toString();
  const isHelper = s.name.endsWith('.fn');
  // Helpers are pasted in verbatim (functions or classes); scriptlets are
  // invoked by name, so they must be named function declarations.
  if (!isHelper && !/^function\s+[^\s(){}]+\s*\(/.test(source)) {
    skipped.push(`${s.name} (not a named function)`);
    continue;
  }
  resources.push({
    name: s.name,
    aliases: s.aliases ?? [],
    kind: { mime: isHelper ? 'fn/javascript' : 'application/javascript' },
    content: Buffer.from(source).toString('base64'),
    dependencies: s.dependencies ?? [],
    permission: s.requiresTrust ? TRUSTED : 0,
  });
  names.add(s.name);
}

// Every dependency must resolve, or adblock-rust silently drops the scriptlet.
const missing = resources.flatMap((r) => r.dependencies.filter((d) => !names.has(d)).map((d) => `${r.name} -> ${d}`));
if (missing.length) {
  console.error('Unresolved dependencies:\n  ' + missing.join('\n  '));
  process.exit(1);
}

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(resources));
// GPLv3 obligations: ship the license text and point to the exact source.
const licenses = join(root, 'Resources/Licenses');
mkdirSync(licenses, { recursive: true });
writeFileSync(join(licenses, 'scriptlets-LICENSE.txt'), readFileSync(join(srcDir, 'LICENSE.txt')));
writeFileSync(join(licenses, 'scriptlets-SOURCE.txt'),
  `Scriptlet library: release ${tag}\n` +
  `Source (complete, unmodified): https://github.com/gorhill/uBlock/tree/${tag}/src/js/resources\n` +
  `Archive: https://codeload.github.com/gorhill/uBlock/tar.gz/refs/tags/${tag}\n` +
  `Converted by scripts/build-scriptlets.mjs (function source is base64-encoded verbatim).\n`);
const scriptlets = resources.filter((r) => !r.name.endsWith('.fn'));
console.log(`✓ ${scriptlets.length} scriptlets + ${resources.length - scriptlets.length} helpers ` +
  `(${scriptlets.filter((r) => r.permission).length} trusted-only) from release ${tag} → Resources/Adblock/scriptlets.json`);
if (skipped.length) console.log('  skipped: ' + skipped.join(', '));
