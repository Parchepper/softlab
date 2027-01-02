import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { readFileSync as read, writeFileSync as write, mkdirSync, copyFileSync as copy } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
mkdirSync('dist', { recursive: true });
if (!process.argv.includes('--web-only')) {
  const cmd = process.env.EMXX || (process.platform === 'win32' ? 'em++.bat' : 'em++');
  // Use the same source and precision settings on both paths.
  for (const simd of [true, false]) execFileSync(
    cmd,
    [
      'src/character.cpp',
      '-std=c++17',
      '-O3',
      '-flto',
      ...(simd ? ['-msimd128'] : []),
      '-fno-exceptions',
      '-fno-rtti',
      '-Wall',
      '-Wextra',
      '--no-entry',
      '-sFILESYSTEM=0',
      '-sALLOW_MEMORY_GROWTH=1',
      '-sMAXIMUM_MEMORY=536870912',
      '-sINITIAL_MEMORY=2097152',
      '-sSTACK_SIZE=262144',
      '-o',
      simd ? 'dist/character.wasm' : 'dist/character-scalar.wasm',
    ],
    { stdio: 'inherit', shell: process.platform === 'win32' },
  );
}
const scalar = read('dist/character-scalar.wasm');
const binary = read('dist/character.wasm');
if (WebAssembly.Module.imports(new WebAssembly.Module(scalar)).length) throw Error('Unexpected scalar imports.');
const module = new WebAssembly.Module(binary);
if (WebAssembly.Module.imports(module).length)
  throw Error('Unexpected dependencies: ' + JSON.stringify(WebAssembly.Module.imports(module)));
console.log('Character WebAssembly:', binary.length, 'bytes');
if (process.argv.includes('--wasm-only')) process.exit(0);
const licenses = [
  ['Three.js', 'node_modules/three/LICENSE'],
  ['Meshoptimizer', 'web/MESHOPT-LICENSE.txt'],
  ['Meshoptimizer simplifier', 'node_modules/meshoptimizer/LICENSE.md'],
  ['Inter', 'web/fonts/OFL.txt'],
  ['Emscripten', 'web/EMSCRIPTEN-LICENSE.txt'],
]
  .map(([name, path]) => name + '\n\n' + read(path, 'utf8'))
  .join('\n\n');
write('dist/THIRD_PARTY.txt', licenses);
await build({
  entryPoints: ['web/main.js'],
  bundle: true,
  loader: { '.softlab': 'binary' },
  format: 'iife',
  target: 'es2020',
  minify: true,
  outfile: 'dist/app.js',
  legalComments: 'none',
  banner: { js: '/*! Licenses in THIRD_PARTY.txt */' },
});
// The editor panel is served only to the connected Blender session.
copy('web/index.html', 'dist/index.html');
const css = ['style', 'character', 'blender'].map((name) => read('web/' + name + '.css', 'utf8')).join('\n');
write('dist/style.css', css);
copy('web/Mica.glb', 'dist/Mica.glb');
copy('web/fonts/inter.woff2', 'dist/inter.woff2');
