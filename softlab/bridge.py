# SPDX-License-Identifier: GPL-3.0-or-later
"""Local-only companion process. No bpy imports or background Blender threads."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import math
import os
from pathlib import Path
import re
import secrets
import shutil
import struct
import sys
import threading
import tempfile

APP = Path(__file__).resolve().parent / 'app'
STATIC = {
    '/': ('index.html', 'text/html; charset=utf-8'),
    '/app.js': ('app.js', 'text/javascript; charset=utf-8'),
    '/style.css': ('style.css', 'text/css; charset=utf-8'),
    '/inter.woff2': ('inter.woff2', 'font/woff2'),
    '/character.wasm': ('character.wasm', 'application/wasm'),
    '/Mica.glb': ('Mica.glb', 'model/gltf-binary'),
    '/THIRD_PARTY.txt': ('THIRD_PARTY.txt', 'text/plain; charset=utf-8'),
}
MIB = 1024 * 1024
MAX_RESULT = 400 * MIB
MAX_REGIONS = 84 * MIB  # 16 full Float32 masks, base64 encoded, plus metadata


def atomic_json(path, value):
    staging = path.with_suffix('.part')
    staging.write_text(json.dumps(value, ensure_ascii=True), encoding='ascii')
    os.replace(staging, path)


PRESET_FORMAT = 'softlab-physics-presets-v1'
MAX_PRESETS_BYTES = 512 * 1024
PHYSICS = dict(rigStiffness=(0, 100, .01), rigDamping=(0, 100, .01), rigCohesion=(0, 100, .01),
               rigGravity=(0, 2, .0005), rigTravel=(.5, 15, .005))


def validate_presets(doc):
    """Only allow names and the five portable solver parameters in user storage."""
    if (not isinstance(doc, dict) or doc.keys() != {'format', 'revision', 'presets'}
            or doc['format'] != PRESET_FORMAT or type(doc['revision']) is not int
            or not 0 <= doc['revision'] < 2**53 or not isinstance(doc['presets'], list)
            or len(doc['presets']) > 256):
        raise ValueError
    names = set()
    for item in doc['presets']:
        if not isinstance(item, dict) or item.keys() != {'name', 'settings'}:
            raise ValueError
        name, values = item['name'], item['settings']
        if (not isinstance(name, str) or not name or name != name.strip() or
                len(name.encode('utf-16-le')) > 96 or min(map(ord, name)) < 32 or
                name.lower() in names or not isinstance(values, dict) or values.keys() != PHYSICS.keys()):
            raise ValueError
        names.add(name.lower())
        for key, (lo, hi, step) in PHYSICS.items():
            v = values[key]
            if (type(v) not in (float, int) or not lo <= v <= hi or not math.isfinite(v)
                    or abs(v / step - round(v / step)) > 1e-5):
                raise ValueError
    return doc


def read_presets(path):
    try:
        with path.open('rb') as stream:
            raw = stream.read(MAX_PRESETS_BYTES + 1)
    except FileNotFoundError:
        return dict(format=PRESET_FORMAT, revision=0, presets=[])
    if len(raw) > MAX_PRESETS_BYTES:
        raise ValueError
    return validate_presets(json.loads(raw))


def inspect_bake(path, size):
    """Require a self-contained SoftLab result before staging it in Blender."""
    with path.open('rb') as stream:
        magic, version, total, n, chunk = struct.unpack('<4sIII4s', stream.read(20))
        if (magic, version, total, chunk) != (b'glTF', 2, size, b'JSON') or n % 4 or n > min(16*MIB, size-28):
            raise ValueError
        doc = json.loads(stream.read(n).decode('utf-8'))
        binary, kind = struct.unpack('<I4s', stream.read(8))
        if kind != b'BIN\0' or binary + n + 28 != size or binary % 4:
            raise ValueError
    if doc['asset']['version'] != '2.0' or len(doc['buffers']) != 1:
        raise ValueError
    if 'uri' in doc['buffers'][0] or not 0 < doc['buffers'][0]['byteLength'] <= binary:
        raise ValueError
    for image in doc.get('images', ()):
        if 'uri' in image and not re.match(r'^data:image/(png|jpeg|avif|webp);base64,', image['uri'], re.I):
            raise ValueError
    clip = doc['animations'][0]
    name = clip['name']
    if not re.search(r'_Baked(?:_[0-9]+)?$', name):
        raise ValueError
    for channel in clip['channels']:
        target = channel['target']
        if target.get('path') != 'weights':
            continue
        node = doc['nodes'][target['node']]
        mesh = doc['meshes'][node['mesh']]
        if not any(t.startswith('SoftLab_') for t in mesh.get('extras', {}).get('targetNames', [])):
            continue
        sampler = clip['samplers'][channel['sampler']]
        duration = float(doc['accessors'][sampler['input']]['max'][0])
        if not 0 < duration <= 3600:
            raise ValueError
        return name, duration
    raise ValueError


class LocalServer(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = False

    def __init__(self, config, work):
        self.work = work
        self.source = Path(config['source'])
        self.key = config['key']
        self.layout_file = Path(config['layout_file']) if config.get('layout_file') else None
        self.layout_lock = threading.Lock()
        self.presets_file = self.layout_file.with_name('presets.json') if self.layout_file else None
        self.presets_lock = threading.Lock()
        self.can_apply = bool(config.get('can_apply'))
        self.target = config.get('target') if self.can_apply else None
        self.regions = (work / 'regions.json').is_file()
        self.region_lock = threading.Lock()
        self.revision = 0
        self.upload = threading.Lock()
        self.receipts = {}
        st = self.source.stat()
        self.size = st.st_size
        self.modified = st.st_mtime_ns
        super().__init__(('127.0.0.1', 0), Request)
        self.host = '127.0.0.1:' + str(self.server_port)
        self.origin = 'http://' + self.host

    def accept_bake(self, stream, length, fps, loop, source_index=None):
        # Neither the destination nor the filename comes from the browser.
        pending = self.work / 'upload.part'
        try:
            with pending.open('wb') as out:
                left = length
                while left:
                    chunk = stream.read(min(left, MIB))
                    if not chunk:
                        raise ValueError
                    out.write(chunk)
                    left -= len(chunk)
            clip, duration = inspect_bake(pending, length)
            serial = secrets.token_hex(12)
            dest = self.work / (serial + '.glb')
            os.replace(pending, dest)
            receipt = dict(id=serial, clip=clip, duration=duration, size=length,
                           fps=fps, loop=loop, source_index=source_index)
            # One local result per source clip. Publish a complete manifest
            # atomically so even rapid consecutive sends reach the sidebar.
            key = ('clip', source_index) if source_index is not None and source_index >= 0 else ('name', clip)
            revised = self.receipts.copy()
            old = revised.pop(key, None)
            revised[key] = receipt
            try:
                atomic_json(self.work / 'bake.json', dict(**receipt, bakes=list(revised.values())))
            except Exception:
                dest.unlink(missing_ok=True)
                raise
            self.receipts = revised
            if old:
                try:
                    (self.work / (old['id'] + '.glb')).unlink(missing_ok=True)
                except OSError:
                    pass
            return receipt
        finally:
            pending.unlink(missing_ok=True)


class Request(BaseHTTPRequestHandler):
    server_version = 'SoftLab'
    sys_version = ''
    timeout = 45

    def log_message(self, *args):
        pass

    def headers_for(self, status, kind, size):
        self.send_response(status)
        self.send_header('Content-Type', kind)
        self.send_header('Content-Length', str(size))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Referrer-Policy', 'no-referrer')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Cross-Origin-Resource-Policy', 'same-origin')
        self.send_header('X-Frame-Options', 'DENY')
        self.send_header('Content-Security-Policy',
            "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; "
            "style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; "
            "connect-src 'self' blob: data:; worker-src 'self' blob:; "
            "object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
        self.end_headers()

    def reply(self, code, payload):
        body = json.dumps(payload, ensure_ascii=True).encode('ascii')
        self.headers_for(code, 'application/json', len(body))
        self.wfile.write(body)

    def allowed(self, private=False):
        s = self.server
        if self.headers.get('Host') != s.host:
            return False
        origin = self.headers.get('Origin')
        if origin is not None and origin != s.origin:
            return False
        if private:
            auth = self.headers.get('X-SoftLab-Session', '')
            return auth.isascii() and secrets.compare_digest(auth, s.key)
        return True

    def do_GET(self):
        s = self.server
        private = self.path in ('/session', '/source.glb', '/regions', '/presets')
        if not self.allowed(private):
            return self.reply(403, {'error': 'Open this editor from Blender.'})
        if self.path == '/presets' and s.presets_file:
            try:
                return self.reply(200, read_presets(s.presets_file))
            except (OSError, ValueError, RecursionError):
                return self.reply(409, {'error': 'Cannot read the preset library. Existing presets are protected.'})
        if self.path == '/session':
            status = dict(name=s.source.name, size=s.size, canApply=s.can_apply, regions=s.regions)
            if s.target:
                status['target'] = s.target
            if s.receipts:
                status['staged'] = [key[1] for key in s.receipts]
                status['receipts'] = {str(k[1]): v['id'] for k, v in s.receipts.items() if k[0] == 'clip'}
            # A customer's own file may have the same name as an example.
            if s.source == APP / 'Mica.glb':
                status['sample'] = 'mica'
            if s.layout_file:
                status['presets'] = True
                status['layout'] = 'blender'
                try:
                    if json.loads(s.layout_file.read_text('ascii')) == 'classic':
                        status['layout'] = 'classic'
                except (OSError, ValueError):
                    pass
            if s.regions:
                try:
                    status['sync'] = json.loads((s.work / 'regions-ack.json').read_text('ascii'))
                except (OSError, ValueError):
                    status['sync'] = dict(revision=0, error='')
                if (s.work / 'regions-detached').exists():
                    status['sync']['error'] = 'The Blender project changed. Send the character again.'
                    status['detached'] = True
            return self.reply(200, status)
        if self.path == '/regions' and s.regions:
            with s.region_lock:
                data = (s.work / 'regions.json').read_bytes()
            self.headers_for(200, 'application/json', len(data))
            self.wfile.write(data)
            return
        if self.path == '/source.glb':
            path, kind = s.source, 'model/gltf-binary'
        elif self.path in STATIC:
            filename, kind = STATIC[self.path]
            path = APP / filename
        else:
            return self.reply(404, {})
        try:
            stream = path.open('rb')
        except OSError:
            return self.reply(404, {'error': 'The file is unavailable. Choose it again in Blender.'})
        with stream:
            st = os.fstat(stream.fileno())
            if private and (st.st_size != s.size or st.st_mtime_ns != s.modified):
                return self.reply(409, {'error': 'The GLB changed. Choose it again in Blender.'})
            self.headers_for(200, kind, st.st_size)
            try:
                shutil.copyfileobj(stream, self.wfile, length=512*1024)
            except (BrokenPipeError, ConnectionError, TimeoutError):
                pass

    def put_regions(self):
        s = self.server
        if (s.work / 'regions-detached').exists():
            return self.reply(409, {'error': 'The Blender project changed. Send the character again.'})
        if self.headers.get_content_type() != 'application/json' or 'Transfer-Encoding' in self.headers:
            return self.reply(415, {'error': 'Expected SoftLab region data.'})
        try:
            length = int(self.headers.get('Content-Length', '0'))
            if not 2 <= length <= MAX_REGIONS:
                return self.reply(413, {'error': 'Region data exceeds the transfer limit.'})
            body = self.rfile.read(length)
            doc = json.loads(body)
            revision = doc['revision']
            setup = doc['setup']
            if (len(body) != length or type(revision) is not int or not isinstance(doc['layout'], list)
                    or len(doc['layout']) > 4096 or setup['format'] != 'myolab-regions-v2'
                    or not 0 < setup['vertices'] <= 1000000 or not 1 <= len(setup['regions']) <= 16):
                raise ValueError
        except (ValueError, KeyError, TypeError, RecursionError):
            return self.reply(422, {'error': 'Invalid SoftLab region data.'})
        # A stale tab must never overwrite edits made in a newer tab.
        with s.region_lock:
            if revision != s.revision + 1:
                return self.reply(409, {'error': 'Another tab synced regions. Save a JSON backup and reopen.'})
            try:
                tmp = s.work / 'regions.part'
                tmp.write_bytes(body)
                os.replace(tmp, s.work / 'regions.json')
                atomic_json(s.work / 'regions-revision.json', dict(revision=revision))
                s.revision = revision
            except OSError:
                return self.reply(507, {'error': 'Cannot stage regions. Use Save setup for a backup.'})
        self.reply(200, {'revision': revision})

    def put_presets(self):
        s = self.server
        if self.headers.get_content_type() != 'application/json' or 'Transfer-Encoding' in self.headers:
            return self.reply(415, {'error': 'Expected a preset library.'})
        try:
            length = int(self.headers.get('Content-Length', '0'))
            if not 2 <= length <= MAX_PRESETS_BYTES:
                return self.reply(413, {'error': 'Preset library is too large.'})
            body = self.rfile.read(length)
            if len(body) != length:
                raise ValueError
            doc = validate_presets(json.loads(body))
        except (ValueError, TypeError, RecursionError):
            return self.reply(422, {'error': 'Invalid physics presets.'})
        with s.presets_lock:
            staging = None
            try:
                current = read_presets(s.presets_file)
                if doc['revision'] != current['revision'] + 1:
                    return self.reply(409, {'error': 'Presets changed in another tab. Check My presets and try again.'})
                # The profile persists outside the temporary session and the extension package.
                with tempfile.NamedTemporaryFile(dir=s.presets_file.parent, delete=False) as stream:
                    staging = Path(stream.name)
                    stream.write(json.dumps(doc, ensure_ascii=True).encode('ascii'))
                os.replace(staging, s.presets_file)
            except (OSError, ValueError, RecursionError):
                if staging is not None:
                    try:
                        staging.unlink(missing_ok=True)
                    except OSError:
                        pass
                return self.reply(507, {'error': 'Cannot save the preset library. Existing presets are protected.'})
        self.reply(200, {'revision': doc['revision']})

    def do_POST(self):
        s = self.server
        if (self.path != '/bake' and not (self.path == '/regions' and s.regions)
                and not (self.path in ('/view', '/presets') and s.layout_file)):
            return self.reply(404, {})
        if not self.allowed(True) or self.headers.get('Origin') != s.origin:
            return self.reply(403, {'error': 'Open the editor from Blender.'})
        if self.path == '/presets':
            return self.put_presets()
        if self.path == '/view':
            # Both supported layout names are exactly seven ASCII bytes.
            if self.headers.get('Content-Length') != '7' or 'Transfer-Encoding' in self.headers:
                return self.reply(400, {'error': 'Invalid layout.'})
            name = self.rfile.read(7)
            if name not in (b'classic', b'blender'):
                return self.reply(400, {'error': 'Unknown layout.'})
            try:
                with s.layout_lock:
                    atomic_json(s.layout_file, name.decode('ascii'))
            except OSError:
                return self.reply(507, {'error': 'Could not save the layout preference.'})
            return self.reply(200, {})
        if self.path == '/regions':
            return self.put_regions()
        if self.headers.get('Content-Type') != 'model/gltf-binary' or 'Transfer-Encoding' in self.headers:
            return self.reply(415, {'error': 'Expected a GLB file.'})
        try:
            length = int(self.headers.get('Content-Length', ''))
            fps = int(self.headers.get('X-SoftLab-Fps', ''))
            loop = self.headers.get('X-SoftLab-Loop', '')
            raw_index = self.headers.get('X-SoftLab-Source')
            source_index = int(raw_index) if raw_index is not None else None
            if source_index is not None and source_index < -1:
                raise ValueError
            if fps not in (5, 10, 15, 24, 30, 60) or loop not in ('0', '1'):
                raise ValueError
        except ValueError:
            return self.reply(400, {'error': 'Invalid bake settings.'})
        if not 28 <= length <= MAX_RESULT:
            return self.reply(413, {'error': 'The GLB exceeds the local transfer limit.'})
        if not s.upload.acquire(blocking=False):
            return self.reply(409, {'error': 'Another bake is arriving. Try again in a moment.'})
        try:
            receipt = s.accept_bake(self.rfile, length, fps, loop == '1', source_index)
        except (AttributeError, IndexError, KeyError, TypeError, ValueError, OverflowError, RecursionError, struct.error):
            return self.reply(422, {'error': 'Blender needs a self-contained SoftLab bake.'})
        except OSError:
            return self.reply(507, {'error': 'Check free space in your temporary folder.'})
        finally:
            s.upload.release()
        self.reply(200, {'clip': receipt['clip'], 'id': receipt['id']})


def main():
    # Blender owns the only writer of this pipe. Closing Blender also
    # stops the helper when the extension's normal teardown cannot run.
    work = Path.cwd()
    try:
        config = json.loads(sys.stdin.buffer.readline())
        server = LocalServer(config, work)
    except Exception as exc:
        atomic_json(work / 'ready.json', {'error': str(exc)})
        return 1
    with server:
        runner = threading.Thread(target=server.serve_forever, args=(.12,), daemon=True)
        runner.start()
        atomic_json(work / 'ready.json', {'port': server.server_port})
        try:
            sys.stdin.buffer.read(1)
        finally:
            server.shutdown()
            runner.join(1)
    return 0


if __name__ == '__main__':
    sys.exit(main())
