import { resolve } from 'node:path';
import { transformSync } from '@nkzw/fbtee-compiler';
import { crawlFrameworkPkgs } from 'vitefu';

const fbteeSourcePattern = /fbt|fbs/;

const getLanguage = (id) => {
  const filename = id.split(/[#?]/, 1)[0];
  if (filename.endsWith('.tsx')) {
    return 'tsx';
  }
  if (filename.endsWith('.jsx')) {
    return 'jsx';
  }
  if (filename.endsWith('.ts')) {
    return 'ts';
  }
  return 'js';
};

const sourceFiles = '**/*.{js,jsx,ts,tsx}';

const dependsOnFbtee = (pkg) =>
  Object.hasOwn(pkg.dependencies ?? {}, 'fbtee') ||
  Object.hasOwn(pkg.peerDependencies ?? {}, 'fbtee');

const escapeRegExp = (value) => value.replaceAll(/[$()*+.?[\\\]^{|}]/g, String.raw`\$&`);

export const fbtee = (options = {}) => {
  const filter = {
    code: fbteeSourcePattern,
    id: {
      exclude: '**/node_modules/**',
      include: sourceFiles,
    },
  };
  let packages;

  return {
    // The compiler rewrites every `fbt` and `fbs` call, even ones unrelated to
    // fbtee, so dependencies are only compiled if they depend on fbtee.
    async config(config, { command }) {
      const result = await crawlFrameworkPkgs({
        isBuild: command === 'build',
        isFrameworkPkgByJson: dependsOnFbtee,
        root: resolve(config.root ?? ''),
        viteUserConfig: config,
      });
      const names = [...new Set([...result.optimizeDeps.exclude, ...result.ssr.noExternal])];
      if (names.length === 0) {
        return;
      }
      packages = result;
      const pattern = names.map(escapeRegExp).join('|');
      filter.id = {
        // Skip `node_modules` unless the innermost package depends on fbtee.
        exclude: new RegExp(`(?:^|/)node_modules/(?!(?:${pattern})/)(?!.*/node_modules/)`),
        include: [
          sourceFiles,
          new RegExp(`/node_modules/(?:${pattern})/[^?#]*\\.[jt]sx?(?:$|[?#])`),
        ],
      };
    },
    // Keep Vite from pre-bundling these packages in development or
    // externalizing them for SSR, which would bypass the transform.
    configEnvironment(name, config) {
      if (!packages) {
        return;
      }
      const isClient = (config.consumer ?? (name === 'client' ? 'client' : 'server')) === 'client';
      return isClient || config.resolve?.noExternal === true
        ? { optimizeDeps: packages.optimizeDeps }
        : {
            optimizeDeps: packages.optimizeDeps,
            resolve: { external: packages.ssr.external, noExternal: packages.ssr.noExternal },
          };
    },
    enforce: 'pre',
    name: 'vite-plugin-fbtee',
    transform: {
      filter,
      handler(source, id) {
        // Vite and Rolldown apply the hook filter before invoking this handler.
        // Keep the string check as a cheap fallback for compatible hosts that do
        // not yet support hook filters. False positives, including comments, are
        // harmless; every supported fbtee construct contains `fbt` or `fbs`.
        if (!source.includes('fbt') && !source.includes('fbs')) {
          return null;
        }

        const result = transformSync(id, source, {
          ...options,
          lang: getLanguage(id),
          sourcemap: true,
          sourceType: 'module',
        });
        if (result.errors.length > 0) {
          throw new Error(result.errors.map(({ message }) => message).join('\n'));
        }
        return { code: result.code, map: result.map };
      },
    },
  };
};

export default fbtee;
