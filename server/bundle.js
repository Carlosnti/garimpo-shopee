// Versão 1.0.0
// Criado por Carlos Encarnação

import esbuild from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function bundleOptions() {
  const production = process.env.NODE_ENV === 'production';
  return {
    absWorkingDir: root,
    entryPoints: [path.join(root, 'src', 'main.jsx')],
    bundle: true,
    outdir: path.join(root, 'dist'),
    entryNames: 'app',
    format: 'esm',
    jsx: 'automatic',
    sourcemap: !production,
    minify: production,
    loader: { '.css': 'css' },
    define: {
      'process.env.NODE_ENV': JSON.stringify(production ? 'production' : 'development'),
    },
    logLevel: 'warning',
  };
}

export async function buildClient() {
  await esbuild.build(bundleOptions());
}

export async function watchClient() {
  const context = await esbuild.context(bundleOptions());
  await context.watch();
  return context;
}
