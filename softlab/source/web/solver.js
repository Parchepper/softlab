// A minimal module containing i32.const 0, i8x16.splat and drop.
// Detect SIMD before requesting the solver, including on local file URLs.
export function solverFile(wasm = WebAssembly) {
  const probe = new Uint8Array([
    0,97,115,109,1,0,0,0, 1,4,1,96,0,0, 3,2,1,0,
    10,9,1,7,0,65,0,253,15,26,11
  ]);
  return wasm.validate(probe) ? 'character.wasm' : 'character-scalar.wasm';
}
