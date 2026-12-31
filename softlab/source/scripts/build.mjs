import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { readFileSync as read, writeFileSync as write, mkdirSync, copyFileSync as copy } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
mkdirSync('dist', { recursive: true });
if (!process.argv.includes('--web-only')) {
  const cmd = process.env.EMXX || (process.platform === 'win32' ? 'em++.bat' : 'em++');
  execFileSync(
    cmd,
    [
      'src/character.cpp',
      '-std=c++17',
      '-O3',
      '-flto',
      '-fno-exceptions',
      '-fno-rtti',
      '-Wall',
      '-Wextra',
      '--no-entry',
      '-sSTANDALONE_WASM=1',
      '-sFILESYSTEM=0',
      '-sALLOW_MEMORY_GROWTH=1',
      '-sMAXIMUM_MEMORY=536870912',
      '-sINITIAL_MEMORY=2097152',
      '-sSTACK_SIZE=262144',
      '-o',
      'dist/character.wasm',
    ],
    { stdio: 'inherit', shell: process.platform === 'win32' },
  );
}
const binary = read('dist/character.wasm');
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
  format: 'iife',
  target: 'es2020',
  minify: true,
  outfile: 'dist/app.js',
  legalComments: 'none',
  banner: { js: '/*! Licenses in THIRD_PARTY.txt */' },
});
const page = read('web/index.html', 'utf8').replace('<!-- CHARACTER_EDITOR -->', () =>
  read('web/character.html', 'utf8'),
);
const css = ['style', 'character', 'blender'].map((name) => read('web/' + name + '.css', 'utf8')).join('\n');
write('dist/index.html', page);
write('dist/style.css', css);
copy('web/Mica.glb', 'dist/Mica.glb');
copy('web/fonts/inter.woff2', 'dist/inter.woff2');
// A second, portable delivery uses exactly the same WASM and script bytes.
const html = page
  .replace(
    '<link rel="stylesheet" href="style.css">',
    () =>
      '<style>' +
      css.replace(
        'url(inter.woff2)',
        'url(data:font/woff2;base64,' + read('web/fonts/inter.woff2').toString('base64') + ')',
      ) +
      '</style>',
  )
  .replace(
    '<script src="app.js" defer></script>',
    () =>
      '<script type="module">window.rigWasm="' +
      binary.toString('base64') +
      '";window.exampleGLB="' +
      read('web/Mica.glb').toString('base64') +
      '";\n' +
      read('dist/app.js', 'utf8').replaceAll(/<\/script/gi, '<\\/script') +
      '\n</script>',
  )
  .replace(
    '</body>',
    () =>
      '<template id="third-party-licenses">' +
      licenses.replaceAll('&', '&amp;').replaceAll('<', '&lt;') +
      '</template></body>',
  );
write('SoftLab.html', html);
