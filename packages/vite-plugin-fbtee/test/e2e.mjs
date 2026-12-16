import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, createServer } from 'vite';
import fbtee, { fbtee as namedFbtee } from '../index.js';

assert.equal(fbtee, namedFbtee);

const plugin = fbtee();
assert.equal(plugin.name, 'vite-plugin-fbtee');
assert.equal(plugin.enforce, 'pre');
assert.equal(plugin.transform.filter.code.test(`const value = fbt('A', 'd');`), true);
assert.equal(plugin.transform.filter.code.test(`// fbs can be used here`), true);
assert.equal(plugin.transform.filter.code.test(`const value = 'plain';`), false);
assert.equal(plugin.transform.handler(`const value = 'plain';`, 'source.ts'), null);

const transformed = plugin.transform.handler(
  `const value = <fbt desc="vite test">Hello</fbt>;`,
  'source.tsx?v=1',
);
assert.match(transformed.code, /fbt\._\("Hello"/);
assert.equal(transformed.map.version, 3);
assert.deepEqual(transformed.map.sources, ['source.tsx?v=1']);

const bundle = await build({
  build: {
    minify: false,
    rollupOptions: {
      external: ['fbtee'],
      input: 'virtual-entry.tsx',
    },
    write: false,
  },
  logLevel: 'silent',
  plugins: [
    {
      load(id) {
        if (id === 'virtual-entry.tsx') {
          return `export const value = <fbt desc="Vite integration">Hello</fbt>;`;
        }
      },
      name: 'virtual-entry',
      resolveId(id) {
        if (id === 'virtual-entry.tsx') {
          return id;
        }
      },
    },
    fbtee(),
  ],
});
assert.match(bundle.output[0].code, /\._\("Hello"/);
assert.match(bundle.output[0].code, /hk:/);

const browserEntry = fileURLToPath(new URL('../../fbtee/test/browser-entry.tsx', import.meta.url));
const browserBundle = await build({
  build: {
    minify: false,
    rollupOptions: { input: browserEntry },
    write: false,
  },
  logLevel: 'silent',
  plugins: [
    {
      load(id) {
        if (id === browserEntry) {
          return `
            import { fbs, setupFbtee } from 'fbtee/server';
            setupFbtee({ translations: {} });
            document.title = fbs('Browser server entry', 'Browser server entry');
          `;
        }
      },
      name: 'browser-entry',
      resolveId(id) {
        if (id === browserEntry) {
          return id;
        }
      },
    },
    fbtee(),
  ],
});
const browserCode = browserBundle.output.map((chunk) => chunk.code || '').join('\n');
assert.match(browserCode, /Browser server entry/);
assert.doesNotMatch(browserCode, /node:|AsyncLocalStorage/);

// Installed packages that depend on fbtee are compiled; other packages are not,
// even if they call a function named `fbt`. `@acme/ui` uses pnpm's layout.
const root = mkdtempSync(join(tmpdir(), 'vite-plugin-fbtee-'));
const write = (path, content) => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), content);
};
const acme = 'node_modules/.pnpm/@acme+ui@1.0.0/node_modules/@acme/ui';
write(
  'package.json',
  JSON.stringify({ dependencies: { '@acme/ui': '1.0.0', 'fbt-lib': '1.0.0' } }),
);
write(
  'entry.js',
  `import acme from '@acme/ui';\nimport lib from 'fbt-lib';\nexport default [acme, lib];`,
);
write(
  `${acme}/package.json`,
  JSON.stringify({ dependencies: { fbtee: '1.0.0' }, name: '@acme/ui' }),
);
write(`${acme}/index.js`, `import { fbs } from 'fbtee';\nexport default fbs('Acme', 'Acme');`);
mkdirSync(join(root, 'node_modules/@acme'));
symlinkSync(join(root, acme), join(root, 'node_modules/@acme/ui'));
write('node_modules/fbt-lib/package.json', JSON.stringify({ name: 'fbt-lib' }));
write(
  'node_modules/fbt-lib/index.js',
  `const fbt = (text) => text;\nexport default fbt('Unrelated');`,
);
write('node_modules/fbtee/package.json', JSON.stringify({ name: 'fbtee', type: 'module' }));
write('node_modules/fbtee/index.js', `export const fbs = { _: (text) => text };`);

try {
  const { output } = await build({
    build: {
      minify: false,
      rollupOptions: {
        external: ['fbtee'],
        input: join(root, 'entry.js'),
        preserveEntrySignatures: 'strict',
      },
      write: false,
    },
    configFile: false,
    logLevel: 'silent',
    plugins: [fbtee()],
    root,
  });
  assert.match(output[0].code, /fbs\._\("Acme"/);
  assert.match(output[0].code, /fbt\("Unrelated"\)/);

  const server = await createServer({
    configFile: false,
    logLevel: 'silent',
    plugins: [fbtee()],
    root,
    server: { hmr: false, middlewareMode: true, ws: false },
  });
  try {
    assert.deepEqual((await server.ssrLoadModule('/entry.js')).default, ['Acme', 'Unrelated']);
    const entry = await server.transformRequest('/entry.js');
    const acmeUrl = entry.code.match(/"([^"]+@acme\/ui\/index\.js\?v=\w+)"/)[1];
    assert.match((await server.transformRequest(acmeUrl)).code, /fbs\._\("Acme"/);
  } finally {
    await server.close();
  }
} finally {
  rmSync(root, { force: true, recursive: true });
}
