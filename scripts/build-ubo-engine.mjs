#!/usr/bin/env node
// Bundles uBlock Origin's filtering engines (from third_party/ubo, fetched by
// scripts/fetch-ubo.sh) plus Brick's small shims into one self-contained script:
// Resources/Adblock/ubo-engine.js. Needs `npm install` in Native/ubo-engine.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { build } = await import(pathToFileURL(join(root, 'Native/ubo-engine/node_modules/esbuild/lib/main.js')).href);
const ubo = join(root, 'third_party/ubo/js');
const shim = join(root, 'Native/ubo-engine/shim');

// uBlock modules that talk to the extension environment are replaced by shims.
const replacements = {
  'background.js': 'background.js',
  'logger.js': 'logger.js',
  'filtering-engines.js': 'filtering-engines.js',
  'scriptlet-filtering.js': 'scriptlet-filtering.js',
  'publicsuffix.js': 'publicsuffix.js',
};

await build({
  entryPoints: [join(root, 'Native/ubo-engine/entry.js')],
  outfile: join(root, 'Resources/Adblock/ubo-engine.js'),
  bundle: true, format: 'iife', platform: 'neutral', target: 'es2022', minify: !process.env.BRICK_UBO_DEBUG,
  legalComments: 'inline', logLevel: 'info',
  plugins: [{
    name: 'brick-shims',
    setup(b) {
      b.onResolve({ filter: /\?text$/ }, a => ({ path: resolve(a.resolveDir, a.path.slice(0, -5)), namespace: 'text' }));
      b.onLoad({ filter: /.*/, namespace: 'text' }, a => ({ contents: readFileSync(a.path, 'utf8'), loader: 'text' }));
      b.onResolve({ filter: /^\.\/[\w-]+\.js$/ }, a => {
        const name = a.path.slice(2);
        if (a.importer.startsWith(ubo) && replacements[name]) return { path: join(shim, replacements[name]) };
      });
    },
  }],
});
