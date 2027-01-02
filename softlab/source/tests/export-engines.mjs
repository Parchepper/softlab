// Run after building the solver. The fixtures use only the bundled robot.
// BLENDER=/path/to/blender GODOT=/path/to/godot node tests/export-engines.mjs
import { readFileSync as read, writeFileSync as write, mkdtempSync, rmSync, copyFileSync, utimesSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import assert from 'node:assert/strict';
import { Rig } from '../web/rig.js';
import { Regions } from '../web/regions.js';
import { outfit, rolesFor } from './loose.mjs';
import { settingsFor, prepareSurface, defaultContact } from '../web/surface.js';
import { inspectClips, makeJob } from '../web/bake-queue.js';
import { bakeGLB } from '../web/bake.js';
import { bakeCombined } from '../web/combined.js';


const script = ext => fileURLToPath(new URL('./export-engines.'+ext, import.meta.url));
const app = (key, fallback) => {
  const exe = process.env[key] || fallback;
  return /[\\/]/.test(exe) ? resolve(exe) : exe;
};
function run(exe, args, marker) {
  const result = spawnSync(exe, args, {cwd:dir, timeout:180000, encoding:'utf8'});
  if (result.error) throw result.error;
  const out = result.stdout + '\n' + result.stderr;
  const lines = out.split('\n').filter(line=>line.startsWith('PASS '));
  // A GDScript assertion or failed import can leave a zero exit status.
  if (result.status !== 0 || /(?:SCRIPT )?ERROR:/.test(out) ||
      (marker && Object.keys(refs).some(name=>!lines.some(line=>line.startsWith('PASS '+marker+' ') && line.includes(' '+name+' ·'))))) {
    throw Error(exe+' failed\n'+out.slice(-5000));
  }
  for(const line of lines)console.log(line);
}
const bytes = name => Uint8Array.from(read(new URL('../'+name, import.meta.url))).buffer;
const wasm = new WebAssembly.Module(bytes('dist/character.wasm'));
const rig = await Rig.load(await outfit(bytes('web/Mica.glb'), ['cape']), 'Mica.glb', wasm);
const layers = new Regions(rig);
rig.partWeights('mesh:2','replace');
layers.setParameters(layers.current.parameters, 'abdomen');
layers.setSurface(prepareSurface(rig, settingsFor(rig, rolesFor(rig), 20, 100, true, defaultContact)));
const info = inspectClips(rig, true);
const jobs = info.clips.map(clip=>makeJob(rig,info,clip,30,'compressed',false));
const refs = {};
const dir = mkdtempSync(join(tmpdir(), 'softlab-check-'));
async function save(name, result) {
  const buf = await result.blob.arrayBuffer();
  write(join(dir, name+'.glb'),new Uint8Array(buf));
  const r = await Rig.load(buf, name+'.glb', wasm);
  const clips = refs[name]={};
  assert.deepEqual(r.clips.map(c=>c.name), name==='single' ?
    ['Hop_Baked','Wave','Hop'] : ['Wave_Baked','Hop_Baked','Wave','Hop']);
  for (const [idx,clip] of r.clips.entries()) {
    const frames = clips[clip.name]=[];
    r.changeMotion('clip-'+idx);
    const count = Math.ceil(clip.duration*30 - 1e-4);
    // Start each clip mid-motion, then scrub backwards and sample each
    // 30 fps frame, excluding the wrapped endpoint.
    const every = Array.from({length:count}, (_,i)=>i);
    for(const frame of [...every.slice(count>>1), ...every.slice(0,count>>1)]) {
      r.poseAt(frame/30);
      const parts = {};
      for (const p of r.morphParts) {
        // Probe the largest displacement instead of relying on vertex order
        // or recording a fixed pin that never moves. Use local coordinates
        // before skinning, so rest-bone conversions cannot hide morph errors.
        const {neutral, morphDest} = p;
        let max = -1, at = 0;
        for (let k=0; k<neutral.length; k+=3) {
          const delta = Math.hypot(...neutral.subarray(k,k+3).map((v,i)=>v-morphDest[k+i]));
          if(delta>max) { max=delta; at=k; }
        }
        parts[p.name] = {
          weights:[...p.mesh.morphTargetInfluences],
          rest:[...neutral.subarray(at,at+3)], pose:[...morphDest.subarray(at,at+3)], movement:max
        };
      }
      frames.push({frame,parts});
    }
  }
  assert.deepEqual(Object.keys(Object.values(clips)[0][0].parts).sort(), ['Belly','Cape','Cape trim']);
  for (const [label, frames] of Object.entries(clips)) {
    for (const part of ['Belly','Cape','Cape trim']) {
      const peak = Math.max(...frames.map(f=>f.parts[part].movement));
      assert(label.endsWith('_Baked') ? peak>1e-5 : peak===0, label+' '+part+' peak '+peak);
    }
  }
  r.dispose();
}
try {
  await save('single', await bakeGLB(rig,jobs[1].options));
  const independent = await bakeCombined(rig,jobs,{cap:96});
  assert(!independent.shared);
  await save('combined', independent);
  const shared = await bakeCombined(rig,jobs,{cap:56});
  assert(shared.shared);
  await save('shared', shared);
  write(join(dir,'samples.json'), JSON.stringify(refs));
  write(join(dir,'project.godot'), 'config_version=5\n[application]\nconfig/name="SoftLab playback"\n');
  copyFileSync(script('gd'),join(dir,'export-engines.gd'));
  const blender = app('BLENDER','blender'), godot = app('GODOT','godot');
  run(blender,['--background','--threads','4','--factory-startup','--python-exit-code','1','--python',script('py'),'--',dir],'Blender');
  run(godot,['--headless','--path',dir,'--import']);
  const check = ['--headless','--path',dir,'--quit-after','45','--script','res://export-engines.gd'];
  run(godot, check, 'Godot');
  // Repeat with the AnimationPlayer optimizer disabled. Change only the
  // import metadata of fixtures in this disposable test project.
  for (const name of Object.keys(refs)) {
    const file = join(dir,name+'.glb');
    const config = read(file+'.import','utf8');
    const options = {nodes:{'PATH:AnimationPlayer':{'optimizer/enabled':false}}};
    const strict = config.replace(/^_subresources=\{\}/m,'_subresources='+JSON.stringify(options));
    assert.notEqual(strict, config, 'Unexpected Godot scene import metadata');
    write(file+'.import',strict);
    const now = new Date();
    utimesSync(file, now, now);
  }
  run(godot,['--headless','--path',dir,'--import']);
  run(godot,[...check,'--','strict'],'Godot');
} finally {
  rig.dispose();
  rmSync(dir,{recursive:true, force:true});
}
