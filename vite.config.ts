import { nativeEntryCss } from './scripts/nativeEntry.mjs';
import testCatalog from './test-themes/catalog.json';
import manifest from './manifest.json';
import pkg from './package.json';
import { controlGate } from './scripts/controlGate.mjs';
import { webkitMasks } from './scripts/webkitMasks';
import { paperMenu } from './scripts/paperMenu';
import { paperTablet } from './scripts/paperTablet';
import { transformWithEsbuild } from 'vite';
import { defineConfig } from 'vitest/config';
import { paperRules } from './scripts/paperRules';
import { paperGrain } from './scripts/paperGrain';

const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
const isPublicEdition = env?.STARMAP_EDITION === 'public';
// swap-dist writes this version after Vite runs. The manifest on disk may
// still point at the previous release during the build.
const buildVersion = (env?.STARMAP_PUBLIC_VERSION || pkg.version).trim();

// Builds a slim startup entry (dist/index.js) + deterministic lazy UI chunks (dist/chunk-*.js) + dist/style.css.
// SillyTavern's own modules (/scripts/...) are imported at runtime and must never be bundled.
export default defineConfig({
  define: {
    __STN_NATIVE_CSS__: JSON.stringify(nativeEntryCss()),
    __TEST_PAPERS__: JSON.stringify(buildVersion.includes('-test.') ? testCatalog : []),
    __STN_BUILD_MANIFEST__: JSON.stringify(isPublicEdition ? { version: buildVersion, homePage: manifest.homePage } : null),
    __PRIVATE_EDITION__: JSON.stringify(!isPublicEdition),
  },
  css: { postcss: { plugins: [paperGrain,paperMenu,paperTablet,webkitMasks,paperRules] } },
  plugins: [controlGate(), {
    // Vite 打 ES 库时不去空白（为了保留 /*#__PURE__*/ 注释）；整体压缩并开启原生 UTF-8，避免中文变成 6 字节 \uXXXX
    name: 'stn-minify-es',
    apply: 'build',
    renderChunk: {
      order: 'post',
      handler: (code, chunk) => transformWithEsbuild(code, chunk.fileName, {
        minify: true,
        charset: 'utf8',
        format: 'esm',
        target: 'es2022',
        sourcemap: !isPublicEdition,
        legalComments: 'none',
      }),
    },
  }],
  esbuild: {
    jsx: 'automatic',
    jsxImportSource: 'preact',
    charset: 'utf8',
  },
  // Keep inline Worker maps in the flat dist layout required by swap-dist.
  worker: { rollupOptions: { output: { inlineDynamicImports: true, entryFileNames: '[name]-[hash].js' } } },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2022',
    sourcemap: !isPublicEdition,
    minify: true,
    lib: {
      entry: 'src/index.tsx',
      formats: ['es'],
      fileName: () => 'index.js',
      cssFileName: 'style',
    },
    rollupOptions: {
      external: [/^\/scripts\//],
      output: {
        entryFileNames: 'index.js',
        chunkFileNames: 'chunk-[name]-[hash].js',
      },
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
});
