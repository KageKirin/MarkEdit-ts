// Bundles the app into dist/. Usage: node build.mjs [--serve]
import * as esbuild from 'esbuild';
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';

const serve = process.argv.includes('--serve');
const outdir = 'dist';

// Static files copied verbatim (skipped if not present).
const staticFiles = ['index.html', 'manifest.webmanifest', 'icons'];
// Bundled entry points (skipped if not present).
const entryPoints = ['src/main.ts', 'src/styles.css', 'src/sw.ts'].filter(existsSync);

rmSync(outdir, { recursive: true, force: true });
mkdirSync(outdir, { recursive: true });
for (const f of staticFiles) {
  const src = `src/${f}`;
  if (existsSync(src)) cpSync(src, `${outdir}/${f}`, { recursive: true });
}

/** @type {esbuild.BuildOptions} */
const options = {
  entryPoints,
  outdir,
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: !serve,
  sourcemap: serve,
  legalComments: 'none',
  define: { __PROD__: JSON.stringify(!serve) },
  logLevel: 'info',
};

if (serve) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: outdir, port: 8000 });
  console.log(`Serving on http://localhost:${port}`);
} else {
  await esbuild.build(options);
}
