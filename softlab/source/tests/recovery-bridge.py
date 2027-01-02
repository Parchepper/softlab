# SPDX-License-Identifier: GPL-3.0-or-later
"""Exercise the fixed recovery slots using the actual local helper process."""
import json
from pathlib import Path
import sys
import tempfile
import time
from urllib.request import Request, urlopen
from urllib.error import HTTPError

root = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(root))
from session import Session

sample = root / 'source' / 'web' / 'Mica-Cape.softlab'
archive = sample.read_bytes()
with tempfile.TemporaryDirectory() as home:
    layout = Path(home) / 'layout.json'
    latest, earlier = (Path(home) / name for name in ('recovery.softlab', 'recovery.previous.softlab'))
    # A pre-upgrade profile has only a single file.
    latest.write_bytes(archive)
    session = Session(root / 'app' / 'Mica.glb', layout_file=str(layout))
    try:
        for _ in range(160):
            session.refresh()
            assert not session.error, session.error
            if session.url:
                break
            time.sleep(.1)
        assert session.url
        origin = session.url.split('/#')[0]

        def call(path='/recovery', stamp='', body=None, status=200, key=None):
            headers = {'Origin': origin, 'X-SoftLab-Session': key or session.key,
                       'X-SoftLab-Revision': stamp or 'empty', 'Content-Type': 'application/octet-stream'}
            try:
                with urlopen(Request(origin + path, body, headers), timeout=10) as response:
                    assert response.status == status
                    return response.read() if path.endswith('.softlab') else json.load(response)
            except HTTPError as exc:
                assert exc.code == status, exc

        old = call()
        assert 'previous' not in old and old['size'] == len(archive)
        info = call(stamp=old['stamp'], body=archive)
        assert info['stamp'] != old['stamp'] and earlier.read_bytes() == archive
        previous = info['previous']['stamp']
        read = '/recovery.softlab'
        discard = '/recovery/discard'
        call(read, previous, key='wrong', status=403)
        call(read, old['stamp'], status=409)
        call(discard, previous, b'', 409)
        call(stamp=previous, body=archive, status=409)
        call(stamp=info['stamp'], body=archive[:-17], status=409)
        assert call() == info and call(read, previous) == archive
        # A partial external write must not displace the last valid revision.
        latest.write_bytes(archive[:-17])
        damaged = call()
        assert call(read, damaged['previous']['stamp']) == archive
        repaired = call(stamp=damaged['stamp'], body=archive)
        assert call(read, repaired['previous']['stamp']) == archive
        assert call(read, repaired['stamp']) == archive
        snapshot = Session(earlier, project=True, layout_file=str(layout))
        try:
            assert snapshot.source != earlier and snapshot.source.read_bytes() == archive
            assert call(discard, repaired['stamp'], b'') is None
            assert snapshot.source.read_bytes() == archive
        finally:
            snapshot.close()
        assert not latest.exists() and not earlier.exists() and call() is None
    finally:
        session.close()
print('PASS  Recovery migration, rotation, both revisions, stale and incomplete writes, repair and discard')
