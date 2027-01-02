import assert from 'node:assert/strict';
import {moduleAt,scene,sheet} from './layer-scene.mjs';
import {checkPose,remedies,suggestSetup} from '../web/garment-advice.js';
import {preset} from '../web/garment-presets.js';
import {settingsFor,prepareSurface,contactSettings} from '../web/surface.js';
const wasm=moduleAt();
{
  const patch=i=>({...sheet(i*.003),role:'skirt'});
  const {r,layers}=scene(wasm,[patch(1),patch(2),patch(3),patch(4)]);
  const roles=['body','skirt','garment','garment','cape'];
  ['Skin','Skirt lining','Fitted top','Jacket','Heavy cape'].forEach((name,i)=>r.parts[i].name=name);
  const saved=structuredClone(layers.surface);
  const plan=suggestSetup(r,roles);
  assert.deepEqual(plan.layers.slice(1),[1,2,3,4]);
  assert.deepEqual(plan.choices.slice(1),[1,1,2,0]);
  const settings=settingsFor(r,roles,80,100,true,{mode:'correct',clearance:2,limit:25},
    roles.map((role,i)=>i?{...preset(role,plan.choices[i]),layer:plan.layers[i]}:undefined));
  const result=prepareSurface(r,settings);
  assert.equal(result.stats.styles[3].clearance,6);
  assert.equal(result.stats.styles[4].layer,4);
  assert.deepEqual(layers.surface,saved);
  const old=suggestSetup(r,roles,result.settings);
  assert(!old.layers.length && !old.choices.length);
  const input=['body','ignore','ignore','ignore','ignore'];
  r.parts[1].name='Frock';
  assert.equal(suggestSetup(r,input).roles[1],'skirt');
  assert.equal(suggestSetup(r,input,null,false).roles[1],'ignore');
  assert.equal(input[1],'ignore');
  for(let k=3*r.parts[4].begin;k<r.restPose.length;k+=3) r.restPose[k]+=5;
  assert.equal(suggestSetup(r,roles).layers[4],1);
  console.log('PASS  Reviewed outfit order, disconnected pieces, existing styles, material, manual roles and staged binding');
}
{
  const {r,layers,world}=scene(wasm,[{...sheet(.0002),pin:1},sheet(.002)],{body:{mode:'detect'},fabric:{mode:'detect'}});
  r.regions=layers;
  const positions=world.slice(),before=structuredClone(layers.surface);
  const result=checkPose(r);
  assert.deepEqual(positions,world);
  assert.deepEqual(before,layers.surface);
  assert.equal(result.rows.length,2);
  assert.equal(result.rows[0].i,1);
  assert.equal(result.rows[0].fixed,4);
  assert.equal(result.rows[0].near,4);
  assert.equal(result.rows[0].inside,0);
  let options=remedies(result,true,true);
  assert(options.some(x=>x.value.mode==='correct' && x.value.fabric.mode==='detect'));
  assert(options.some(x=>x.value.fabric.mode==='correct' && x.value.mode==='detect'));
  for(const opt of options)contactSettings(opt.value);
  const scenario={...result,pairs:1,c:{...result.c,mode:'correct'},contact:{capped:1}};
  options=remedies(scenario,false,true);
  assert(options.some(x=>x.value.swept));
  assert(!options.some(x=>x.value.limit>25));
  assert.equal(remedies(scenario,false,false).length,0);
  console.log('PASS  WASM pose audit, locked pins, shortfall vs penetration, capability gates and targeted adjustments');
}
