# SPDX-License-Identifier: GPL-3.0-or-later
"""Run after installing the editor's development dependencies in source/."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import time

root = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(root))
from session import Session

config = tempfile.TemporaryDirectory()
layout = Path(config.name) / 'layout.json'
s = Session(root / 'app' / 'Mica.glb', layout_file=str(layout))
try:
    for _ in range(160):
        s.refresh()
        assert not s.error, s.error
        if s.url:
            break
        time.sleep(.1)
    assert s.url
    payload = dict(origin=s.url.split('/#')[0], key=s.key)
    subprocess.run(['node', str(Path(__file__).with_suffix('.mjs'))],
                   input=json.dumps(payload), text=True, check=True, timeout=75)
    s.refresh()
    assert s.result['clip'] == 'Hop_Baked' and s.result['loop']
    with s.pin_bake(s.result['id']) as (path, data):
        assert path.stat().st_size == data['size']
        assert data['fps'] == 30
    assert not path.exists()
finally:
    s.close()
assert not s.work.exists()
assert json.loads(layout.read_text('ascii')) == 'classic'
panels = json.loads(layout.with_name('sidebar.json').read_text('ascii'))
assert panels['clothing'] is False and panels['bodyFold'] is True
presets = json.loads(layout.with_name('presets.json').read_text('ascii'))
assert presets['presets'][0]['name'] == 'Waist – Walk' and presets['revision'] == 1
config.cleanup()
print('SoftLab local return and cleanup passed.')
