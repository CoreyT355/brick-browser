#!/usr/bin/env node
// Bundles uBlock Origin's filtering engines (from third_party/ubo, fetched by
// scripts/fetch-ubo.sh) plus Brick's small shims into one self-contained script:
// Resources/Adblock/ubo-engine.js. Needs `npm install` in Native/ubo-engine.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { build, transform } = await import(pathToFileURL(join(root, 'Native/ubo-engine/node_modules/esbuild/lib/main.js')).href);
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

// Page-side procedural runtime: our vAPI shim + uBlock's unmodified contentscript-extra.js + the
// BrickProcedural entry, in one function scope, minified. entry.js embeds the result as text.
{
  const parts = [
    readFileSync(join(shim, 'contentscript-vapi.js'), 'utf8'),
    readFileSync(join(ubo, 'contentscript-extra.js'), 'utf8'),
    readFileSync(join(root, 'Native/ubo-engine/procedural.js'), 'utf8'),
  ];
  const source = `(function(){\n${parts.join('\n')}\nreturn { BrickProcedural: BrickProcedural };\n})()`;
  const out = await transform(source, { minify: !process.env.BRICK_UBO_DEBUG, target: 'es2022', legalComments: 'none' });
  mkdirSync(join(root, 'Native/ubo-engine/generated'), { recursive: true });
  writeFileSync(join(root, 'Native/ubo-engine/generated/procedural.runtime.js'), out.code.trim().replace(/;$/, ''));
}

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
