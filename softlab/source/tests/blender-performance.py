# SPDX-License-Identifier: GPL-3.0-or-later
"""Background Blender 5.3 test with the local extension enabled in user_default."""
from pathlib import Path
from types import SimpleNamespace as NS
from unittest.mock import patch
import http.client
import json
import time

import bpy
import numpy as np
import bl_ext.user_default.softlab as addon
from bl_ext.user_default.softlab import transfer, regions, bridge

assert bpy.app.background and not bpy.data.filepath
ctx = bpy.context
app = Path(addon.__file__).with_name('app')
assert bpy.ops.import_scene.gltf(filepath=str(app / 'Mica.glb')) == {'FINISHED'}
belly = ctx.scene.objects['Belly']
rig = belly.find_armature()
ctx.view_layer.objects.active = rig
rig.select_set(True)

# Two materials, a split seam, a point shared between parts and untouched points.
n = len(belly.data.vertices)
ids = [np.array([0, 0, 1, 2]), np.array([1, 2, 3])]
link = NS(indices=ids, inverse=np.array([[2.,0,0],[0,0,-.25],[0,1,0]]),
          mesh_id=addon.uid(belly.data),object_id=addon.uid(belly))
rng = np.random.default_rng(2204)
parts = [{'targets':[{'POSITION':rng.normal(size=(len(ix),3)).astype('f')} for _ in range(5)]} for ix in ids]
expected = []
base = transfer.points(belly.data)
for target in range(5):
    delta = np.zeros((n,3),dtype='d')
    for ix, part in zip(ids,parts):
        np.add.at(delta, ix, part['targets'][target]['POSITION'])
    expected.append(base + (delta / np.maximum(np.bincount(np.concatenate(ids),minlength=n),1)[:,None]) @ link.inverse)
maps = {}
for _ in range(2):
    result = transfer._coordinates(NS(floats=lambda data,*_:data), belly.data, link, parts, 0, 5, maps)
    np.testing.assert_array_equal(result, np.asarray(expected,dtype='f'))
assert len(maps) == 1
print('PASS  Seam remap, shared material point, isolated points and mapping reuse')

assert bpy.ops.softlab.send_selected() == {'FINISHED'}
s = addon._session
for _ in range(200):
    addon._tick()
    if s.url:
        break
    time.sleep(.05)
assert s.url and s.binding.regions and not s.binding.regions.warning
for size in (1,20,100):
    index = addon._DrawIndex()
    info = {'source_index':0,'clip':s.binding.clips[0][0]+'_Baked'}
    selection = NS(results={str(i): info for i in range(size)}, binding=s.binding, unchecked=set())
    with patch.object(addon.playback,'choices',wraps=addon.playback.choices) as choices:
        index.choices(rig)
        assert all(row[2]=='New' for row in addon._review_results(ctx,selection,index))
        addon._apply_target(ctx,s.binding,info,index)
        assert choices.call_count == 1
print('PASS  One sidebar lookup for 1, 20 and 100 results')

# The large cache rolls to disk before writing. Overflow clips use the normal path.
batch = transfer.BatchPlans()
try:
    batch.memory = 1
    frames = np.array([1,2],dtype='f')
    weights = np.arange(12,dtype='f').reshape((2,6))[:,1:]
    batch.store(s.source,s.source,s.binding,[(belly,result,frames,weights)])
    objects = {addon.uid(obj):obj for obj in ctx.scene.objects}
    recovered, = batch.read(s.source,s.source,s.binding,objects,rig)
    assert recovered[0] == belly
    for a,b in zip(recovered[1:],(result,frames,weights)):
        np.testing.assert_array_equal(a,b)
    batch.limit = 0
    batch.store(s.source,s.source,s.binding,[(belly,result,frames,weights)])
    assert batch.read(s.source,s.source,s.binding,objects,rig) is None
finally:
    batch.close()
print('PASS  Bounded batch plans and noncontiguous shape weights')

origin = s.url.split('/#')[0]
def call(body=None,status=200):
    con=http.client.HTTPConnection(origin.split('//')[1],timeout=10)
    try:
        con.request('POST' if body else 'GET','/regions',
                    json.dumps(body) if body else None,
                    headers={'X-SoftLab-Session':s.key,'Content-Type':'application/json','Origin':origin})
        response=con.getresponse()
        data=json.loads(response.read())
        assert response.status == status, data
        return data
    finally:
        con.close()

layout = call()['layout']
count = sum(row[2] for row in layout)
pins = np.zeros(count,dtype='f')
pins[layout[0][2]] = .35
values = np.ones(count,dtype='f') * .55
surface = dict(version=1,enabled=True,gap=10,strength=90,
               parts=[[*layout[0][:2],'body'],[*layout[1][:2],'garment']])
cfg = dict(brushSize=38,brushWeight=100,brushFalloff=40,brushSymmetry=False,smoothStrength=50,
           rigStiffness=28,rigDamping=22,rigCohesion=48,rigGravity=.45,rigTravel=5)
def doc(rev,patch_masks=False):
    mask = {'reuse':True} if patch_masks else regions._encode(values)
    anchor = {'reuse':True} if patch_masks else regions._encode(pins)
    item = dict(name='Layer '+str(rev),color=regions.COLORS[0],enabled=True,parameters=cfg,**mask)
    setup = dict(format=regions.FORMAT,vertices=count,active=0,enabled=True,regions=[item],
                 surface=surface,clothingPins=anchor)
    msg = dict(revision=rev,layout=layout,setup=setup)
    if patch_masks:
        msg['baseRevision']=rev-1
    return msg

assert bridge.MAX_REGIONS == 96 * 1024**2
assert call(doc(1))['maskPatches'] == 1
assert call(doc(2,True)) == {'full':True}  # Previous save not acknowledged yet.
addon._tick()
sync=s.binding.regions
assert not sync.error, sync.error
before=json.loads(rig.softlab_region_store)['blocks']
assert call(doc(2,True))['revision'] == 2
with patch.object(regions,'_decode',side_effect=AssertionError('Wrongly decoded unchanged data')):
    addon._tick()
assert not sync.error, sync.error
assert json.loads(rig.softlab_region_store)['blocks']==before
assert call()==doc(2)
assert 'Another tab' in call(doc(2,True),409)['error']
changed=doc(3,True)
values.fill(.2)
changed['setup']['regions'][0].update(regions._encode(values))
del changed['setup']['regions'][0]['reuse']
assert call(changed)['revision']==3
addon._tick()
assert not sync.error and call()==doc(3)
after=json.loads(rig.softlab_region_store)['blocks']
assert before[0]['layers'] != after[0]['layers']
assert before[1]['clothingPins'] == after[1]['clothingPins']
bad=json.loads(json.dumps(doc(4,True)))
bad['setup']['surface']['parts'][1][-1]='body'
saved=rig.softlab_region_store
assert call(bad)['revision']==4
addon._tick()
assert sync.error and saved==rig.softlab_region_store
assert call(doc(5,True))=={'full':True}
assert call(doc(5))['revision']==5
addon._tick()
assert not sync.error and call()==doc(5)
assert bpy.ops.softlab.end_session()=={'FINISHED'}
print('PASS  Full and incremental region sync, pins, Reopen, stale writer and resync after error')
