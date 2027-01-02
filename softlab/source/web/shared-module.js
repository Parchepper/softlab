// This build has imported, shared linear memory. There is no Emscripten
// runtime on the page. The solver never calls libc timers or process exit.
export function instantiateShared(module,memory) {
  const abort=()=>{throw Error('Shared solver aborted.');};
  const imports={env:{memory,_emscripten_runtime_keepalive_clear:abort,_setitimer_js:abort,_abort_js:abort},
    wasi_snapshot_preview1:{proc_exit:abort}};
  return {...new WebAssembly.Instance(module,imports).exports,memory};
}
