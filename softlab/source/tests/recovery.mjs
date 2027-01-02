import assert from 'node:assert/strict';
import {bindRecovery, manifestMark, recoveryAdvice} from '../web/recovery.js';
import {readFileSync} from 'node:fs';
import {packProject, unpackProject} from '../web/project.js';

const first = new Blob([readFileSync(new URL('../web/Mica-Cape.softlab', import.meta.url))]);
const {source, project} = await unpackProject(first);
const second = await packProject(source, project);
project.view.grid = !project.view.grid;
const third = await packProject(source, project);
assert.notEqual(await manifestMark(second), await manifestMark(third));
assert.match(recoveryAdvice({name:'QuotaExceededError'}), /free some space/);
assert.match(recoveryAdvice(Error('Revision changed')), /another tab/);
assert.match(recoveryAdvice(Error('Blender is unavailable')), /Download/);

const nodes = new Map();
class Element {
  set id(id) { nodes.set(id, this); }
  addEventListener() {}
  removeEventListener() {}
  after() {}
  setAttribute() {}
  replaceChildren() { this.value=''; }
  add(option) { this.value ||= option.value; }
  querySelectorAll() { return []; }
}
const get = id => {
  if(!nodes.has(id)) nodes.set(id, new Element());
  return nodes.get(id);
};
globalThis.Option = class {constructor(label,value){this.value=value;}};
globalThis.document = {getElementById:get, createElement:()=>new Element(), addEventListener() {}};
globalThis.window = {confirm:()=>true};
let copy, selected, saves = 0, fail = false, value = second;
const run = async (action,stamp,blob)=>{
  if(action==='info')return copy;
  if(action==='read')return stamp === copy.previous?.stamp ? second : third;
  if(action==='save'){
    if(fail)throw Error('Revision changed');
    assert.equal(stamp, copy?.stamp || '');
    copy={at:Date.now(),stamp:String(++saves),size:blob.size,previous:copy};
    return copy;
  }
  if(action==='discard')copy=null;
};
const editor={rig:{},view:{},load:async()=>null,notify(){},status(){}};
const controls=bindRecovery(editor, {archive:()=>value,consent:()=>true,download:blob=>{selected=blob;}});
await controls.connect(run);
const toggle=get('autoRecover');
toggle.checked=true;
toggle.onchange();
const save=get('saveRecoveryNow').onclick;
await save();
await save();
assert.equal(saves,1);
value=third;
await save();
assert.equal(saves,2);
assert.equal(get('recoveryVersion').hidden,false);
get('importBox').open=true;
controls.edited();
window.confirm = () => false;
await get('restoreRecovery').onclick();
assert(controls.unsaved && toggle.checked);
assert(await controls.settle());
assert.equal(saves, 2);
window.confirm = () => true;
await get('restoreRecovery').onclick();
assert.match(get('recoveryHelp').textContent,/previous/);
assert.equal(toggle.checked,false);
get('recoveryVersion').value='previous';
await get('downloadRecovery').onclick();
assert.equal(selected,second);
toggle.checked=true;
toggle.onchange();
fail=true;
await save();
assert.equal(toggle.checked,false);
assert.match(get('recoveryState').textContent,/another tab/);
assert.equal(get('backupNow').hidden,false);
await get('discardRecovery').onclick();
assert.equal(copy,null);
assert.equal(controls.available,false);
console.log('PASS  Recovery deduplication, previous revision, restore failure, conflict and download guidance');

fail=false;
editor.busy=true;
toggle.checked=true;
toggle.onchange();
assert(controls.unsaved);
assert(await controls.settle());
assert(!controls.unsaved);
assert.equal(saves,3);
value=second;
controls.edited();
fail=true;
assert(!await controls.settle());
assert(!toggle.checked);
console.log('PASS  Recovery flushes queued edits before character replacement and reports failed writes');
