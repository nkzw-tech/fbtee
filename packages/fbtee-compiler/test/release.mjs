import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageDirectory = fileURLToPath(new URL('../', import.meta.url));
const temporaryDirectory = mkdtempSync(join(tmpdir(), 'fbtee-release-test-'));
const sourceDirectory = join(temporaryDirectory, 'source');
const outputDirectory = join(temporaryDirectory, 'output');
const packageJson = JSON.parse(readFileSync(join(packageDirectory, 'package.json'), 'utf8'));
const loader = readFileSync(join(packageDirectory, 'index.js'), 'utf8');

assert.match(loader, /const packageVersion = require\('\.\/package\.json'\)\.version/);
assert.ok(loader.includes('__napiStripBuildMetadata(bindingPackageVersion) !== packageVersion'));
const version = packageJson.version.split('+')[0];
assert.equal(loader.includes(`!== '${version}'`), false);
assert.equal(loader.includes(`expected ${version} but got`), false);

for (const entry of readdirSync(join(packageDirectory, 'npm'), { withFileTypes: true })) {
  if (!entry.isDirectory()) {
    continue;
  }
  const platformPackage = JSON.parse(
    readFileSync(join(packageDirectory, 'npm', entry.name, 'package.json'), 'utf8'),
  );
  assert.equal(platformPackage.version, packageJson.version);
  assert.deepEqual(platformPackage.bin, {
    'fbtee-native': entry.name.startsWith('win32-') ? 'fbtee.exe' : 'fbtee',
  });
}

const download = (source) =>
  spawnSync(process.execPath, [join(packageDirectory, 'scripts/download-artifacts.mjs')], {
    encoding: 'utf8',
    env: {
      ...process.env,
      FBTEE_NATIVE_ARTIFACTS_DIRECTORY: source,
      FBTEE_NATIVE_ARTIFACTS_OUTPUT_DIRECTORY: outputDirectory,
    },
  });

try {
  mkdirSync(sourceDirectory);
  const expected = readdirSync(join(packageDirectory, 'npm'), {
    withFileTypes: true,
  })
    .filter((entry) => entry.isDirectory())
    .map((entry) =>
      JSON.parse(readFileSync(join(packageDirectory, 'npm', entry.name, 'package.json'), 'utf8')),
    )
    .flatMap((packageJson) => {
      const platform = packageJson.name.replace('@nkzw/oxc-transform-fbtee-binding-', '');
      return [packageJson.main, `fbtee.${platform}${platform.startsWith('win32-') ? '.exe' : ''}`];
    })
    .sort((a, b) => (a < b ? -1 : Number(a > b)));
  for (const name of expected) {
    writeFileSync(join(sourceDirectory, name), name);
  }

  const result = download(sourceDirectory);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(readdirSync(outputDirectory).sort(), expected);

  const preservedBinding = expected[0];
  const preservedContents = readFileSync(join(outputDirectory, preservedBinding), 'utf8');
  rmSync(join(sourceDirectory, preservedBinding));
  const incompleteResult = download(sourceDirectory);
  assert.notEqual(incompleteResult.status, 0);
  assert.match(incompleteResult.stderr, /Downloaded artifacts are incomplete/);
  assert.equal(readFileSync(join(outputDirectory, preservedBinding), 'utf8'), preservedContents);
} finally {
  rmSync(temporaryDirectory, { force: true, recursive: true });
}
