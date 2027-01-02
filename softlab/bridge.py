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
import zlib

APP = Path(__file__).resolve().parent / 'app'
STATIC = {
    '/': ('index.html', 'text/html; charset=utf-8'),
    '/app.js': ('app.js', 'text/javascript; charset=utf-8'),
    '/style.css': ('style.css', 'text/css; charset=utf-8'),
    '/inter.woff2': ('inter.woff2', 'font/woff2'),
    '/character.wasm': ('character.wasm', 'application/wasm'),
    '/character-scalar.wasm': ('character-scalar.wasm', 'application/wasm'),
    '/Mica.glb': ('Mica.glb', 'model/gltf-binary'),
    '/THIRD_PARTY.txt': ('THIRD_PARTY.txt', 'text/plain; charset=utf-8'),
}
MIB = 1024 * 1024
MAX_RESULT = 400 * MIB
MAX_PROJECT = 276 * MIB + 1024


def check_project(path):
    """Check the two-entry archive in place, without extracting files."""
    if not path.is_file() or not 220 <= path.stat().st_size <= MAX_PROJECT:
        raise ValueError('Choose a complete SoftLab project within the size limit.')
    error = 'Damaged or invalid SoftLab project. Choose a complete .softlab file.'
    with path.open('rb') as stream:
        directory = []
        for name, limit in ((b'project.json', 96 * MIB), (b'source.glb', 180 * MIB)):
            offset = stream.tell()
            header = stream.read(30)
            if len(header) != 30 or header[:4] != b'PK\x03\x04' or header[6:10] != bytes(4):
                raise ValueError(error)
            crc, size, raw, n, extra = struct.unpack_from('<IIIHH', header, 14)
            if not (0 < size == raw <= limit and n == len(name) and extra == 0 and stream.read(n) == name):
                raise ValueError(error)
            directory.append((header, offset, name))
            if name == b'project.json':
                data = stream.read(size)
                if len(data) != size or zlib.crc32(data) != crc:
                    raise ValueError(error)
                try:
                    doc = json.loads(data.decode('utf-8'))
                    if not isinstance(doc, dict) or doc.get('format') != 'softlab-project':
                        raise ValueError(error)
                    if type(doc.get('version')) is not int or doc['version'] != 1:
                        raise ValueError('Unsupported SoftLab project version.')
                    setup = doc['setup']
                    if (setup['format'] != 'myolab-regions-v2' or not isinstance(doc['clips'], list)
                            or not isinstance(doc['view'], dict) or not isinstance(doc['bake'], dict)
                            or not isinstance(setup['regions'], list) or not 1 <= len(setup['regions']) <= 16
                            or not 0 <= setup['active'] < len(setup['regions'])
                            or not 1 <= setup['vertices'] <= 1000000
                            or not re.fullmatch(r'[^/\\:\x00-\x1f]+\.glb', setup['file'], re.I)):
                        raise ValueError(error)
                except (KeyError, TypeError, UnicodeError, json.JSONDecodeError, RecursionError):
                    raise ValueError(error) from None
            else:
                h = stream.read(20)
                if (len(h) != 20 or h[:12] != struct.pack('<4sII', b'glTF', 2, size) or h[16:] != b'JSON'
                        or not 0 < int.from_bytes(h[12:16], 'little') <= size - 20
                        or not isinstance(setup.get('id'), str) or not setup['id'].startswith(str(size) + '-')):
                    raise ValueError(error)
                actual, left = zlib.crc32(h), size - len(h)
                while left:
                    block = stream.read(min(left, MIB))
                    if not block:
                        raise ValueError(error)
                    actual = zlib.crc32(block, actual)
                    left -= len(block)
                if actual != crc:
                    raise ValueError(error)
        start = stream.tell()
        for header, offset, name in directory:
            c = stream.read(46)
            if (c[:4] != b'PK\x01\x02' or c[6:32] != header[4:] or c[32:] != bytes(10) + struct.pack('<I', offset)
                    or stream.read(len(name)) != name):
                raise ValueError(error)
        end = struct.pack('<4sHHHHIIH', b'PK\x05\x06', 0, 0, 2, 2, stream.tell() - start, start, 0)
        if stream.read(23) != end:
            raise ValueError(error)
    return path

MAX_REGIONS = 96 * MIB  # Shared with the project manifest cap. Includes clothing pins.


def _region_bytes(doc):
    return json.dumps(doc, ensure_ascii=False, allow_nan=False, separators=(',', ':')).encode('utf8')


def _merge_masks(doc, previous):
    """Restore omitted mask bytes from this session only, never from a client path."""
    setup = doc['setup']
    base = doc.get('baseRevision')
    if 'baseRevision' in doc:
        if (not previous or type(base) is not int or base != previous['revision']
                or previous['layout'] != doc['layout']
                or previous['setup']['vertices'] != setup['vertices']):
            return None
        old = previous['setup']
    else:
        old = {}
    extra = 0

    def merge(item, prior):
        nonlocal extra
        if not isinstance(item, dict):
            raise ValueError
        if 'reuse' not in item:
            if (item.get('encoding') not in ('full', 'pairs') or not isinstance(item.get('data'), str)
                    or len(item['data']) > 4 * math.ceil(setup['vertices'] * 4 / 3)
                    or not item['data'].isascii()):
                raise ValueError
            return item
        if (not prior or item['reuse'] is not True or 'data' in item or 'encoding' in item):
            raise ValueError
        copy = dict(item)
        del copy['reuse']
        copy.update(encoding=prior['encoding'], data=prior['data'])
        extra += len(copy['data']) + 40
        return copy

    before = old.get('regions', ())
    items = [merge(item, before[i] if i < len(before) else None)
             for i, item in enumerate(setup['regions'])]
    merged = dict(setup, regions=items)
    if 'clothingPins' in setup:
        merged['clothingPins'] = merge(setup['clothingPins'], old.get('clothingPins'))
    return dict(revision=doc['revision'], layout=doc['layout'], setup=merged), extra


def atomic_json(path, value):
    staging = path.with_suffix('.part')
    staging.write_text(json.dumps(value, ensure_ascii=True), encoding='ascii')
    os.replace(staging, path)


# Panel visibility is a local view preference, independent of any
# character or Blender project. Keep the layout.json format unchanged.
PANEL_KEYS = frozenset(('clothing', 'clothingClip', 'followPanel', 'bodyFold', 'fabricFold',
                        'fitPanel', 'loosePanel', 'pinPanel', 'mapPanel', 'clipSettings', 'bindOptions'))


def sidebar_settings(data):
    values = json.loads(data)
    if not isinstance(values, dict) or not PANEL_KEYS.issuperset(values) or any(
            type(value) is not bool for value in values.values()):
        raise ValueError('Invalid panel preferences.')
    return values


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
        self.recovery = self.layout_file.with_name('recovery.softlab') if self.layout_file else None
        self.recovery_lock = threading.Lock()
        self.can_apply = bool(config.get('can_apply'))
        self.target = config.get('target') if self.can_apply else None
        self.regions = (work / 'regions.json').is_file()
        self.region_lock = threading.Lock()
        self.region_upload = threading.Lock()
        self.current_regions = None  # At most one reconstructed snapshot, for Reopen.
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
        # Give this local tab access to shared WASM memory for collision jobs.
        self.send_header('Cross-Origin-Opener-Policy', 'same-origin')
        self.send_header('Cross-Origin-Embedder-Policy', 'require-corp')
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

    @staticmethod
    def recovery_stat(path):
        try:
            st = path.lstat()
        except FileNotFoundError:
            return None
        if path.is_symlink() or not path.is_file():
            raise ValueError('Invalid recovery location.')
        return dict(stamp=f'{st.st_mtime_ns}-{st.st_size}-{st.st_ino}', at=st.st_mtime_ns // 1000000,
                    size=st.st_size)

    def recovery_info(self):
        path = self.server.recovery
        current = self.recovery_stat(path)
        older = self.recovery_stat(path.with_name('recovery.previous.softlab'))
        if current and older:
            # A stale read must never silently switch to the older slot.
            older['stamp'] = current['stamp'] + ':' + older['stamp']
            current['previous'] = older
        return current

    @staticmethod
    def rotate_recovery(pending, current, older):
        # Preserve the last valid revision if an external edit or a disk
        # error damaged the current file. Never move the live slot away.
        try:
            check_project(current)
        except ValueError:
            os.replace(pending, current)
            return
        with tempfile.TemporaryDirectory(dir=current.parent) as tmp:
            backup = Path(tmp) / 'previous'
            try:
                os.link(current, backup)
            except OSError:
                # Filesystems without hard links need a temporary copy.
                shutil.copy2(current, backup)
            os.replace(pending, current)
            try:
                os.replace(backup, older)
            except OSError:
                os.replace(backup, current)
                raise

    def handle_recovery(self, writing=False):
        """Only the fixed backup slots can be accessed, never arbitrary paths."""
        s = self.server
        if not s.recovery:
            return self.reply(503, {'error': 'Local recovery unavailable. Download a project backup.'})
        pending = None
        try:
            if not writing and self.path == '/recovery':
                with s.recovery_lock:
                    return self.reply(200, self.recovery_info())
            if writing:
                if 'Transfer-Encoding' in self.headers or self.headers.get_content_type() != 'application/octet-stream':
                    return self.reply(415, {'error': 'Expected a project file.'})
                length = int(self.headers.get('Content-Length', '0'))
                if self.path == '/recovery':
                    if not 220 <= length <= MAX_PROJECT:
                        raise ValueError
                    with tempfile.NamedTemporaryFile(dir=s.recovery.parent, delete=False) as out:
                        pending = Path(out.name)
                        while length:
                            block = self.rfile.read(min(MIB, length))
                            if not block:
                                raise ValueError
                            out.write(block)
                            length -= len(block)
                    check_project(pending)
                elif length:
                    raise ValueError
            with s.recovery_lock:
                info = self.recovery_info()
                older = s.recovery.with_name('recovery.previous.softlab')
                requested = self.headers.get('X-SoftLab-Revision')
                previous = not writing and info and info.get('previous') and requested == info['previous']['stamp']
                if not previous and requested != (info['stamp'] if info else 'empty'):
                    return self.reply(409, {'error': 'The recovery copy changed. Reopen to check the latest copy.'})
                if writing:
                    if pending:
                        if info:
                            self.rotate_recovery(pending, s.recovery, older)
                        else:
                            os.replace(pending, s.recovery)
                        pending = None
                    else:
                        older.unlink(missing_ok=True)
                        s.recovery.unlink(missing_ok=True)
                    return self.reply(200, self.recovery_info())
                if not info:
                    return self.reply(404, {'error': 'No local recovery copy.'})
                with (older if previous else s.recovery).open('rb') as stream:
                    self.headers_for(200, 'application/octet-stream', os.fstat(stream.fileno()).st_size)
                    shutil.copyfileobj(stream, self.wfile, length=MIB)
        except ValueError:
            return self.reply(409, {'error': 'Recovery file failed validation. Check your project and use Save project.'})
        except OSError:
            return self.reply(507, {'error': 'Check disk space and Blender profile permissions. Download a backup.'})
        finally:
            if pending:
                pending.unlink(missing_ok=True)

    def do_GET(self):
        s = self.server
        private = self.path in ('/session', '/panel', '/source.glb', '/project.softlab', '/regions', '/presets',
                                '/recovery', '/recovery.softlab')
        if not self.allowed(private):
            return self.reply(403, {'error': 'Open this editor from Blender.'})
        if self.path in ('/recovery', '/recovery.softlab'):
            return self.handle_recovery()
        if self.path == '/presets' and s.presets_file:
            try:
                return self.reply(200, read_presets(s.presets_file))
            except (OSError, ValueError, RecursionError):
                return self.reply(409, {'error': 'Cannot read the preset library. Existing presets are protected.'})
        if self.path == '/panel':
            # Serve the fixed, packaged UI fragment after the local session check.
            try:
                panel = (APP.parent / 'source' / 'web' / 'character.html').read_bytes()
            except OSError:
                return self.reply(404, {'error': 'Missing editor panel. Reinstall the Blender add-on.'})
            self.headers_for(200, 'text/html; charset=utf-8', len(panel))
            self.wfile.write(panel)
            return
        if self.path == '/session':
            status = dict(name=s.source.name, size=s.size, canApply=s.can_apply, regions=s.regions)
            if s.source.suffix.lower() == '.softlab':
                status['project'] = True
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
                    with s.layout_file.with_name('sidebar.json').open('rb') as prefs:
                        status['sidebar'] = sidebar_settings(prefs.read(513))
                except (OSError, ValueError, RecursionError):
                    status['sidebar'] = {}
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
                data = (_region_bytes(s.current_regions) if s.current_regions is not None
                        else (s.work / 'regions.json').read_bytes())
            self.headers_for(200, 'application/json', len(data))
            self.wfile.write(data)
            return
        if self.path == '/project.softlab' and s.source.suffix.lower() == '.softlab':
            path, kind = s.source, 'application/octet-stream'
        elif self.path == '/source.glb' and s.source.suffix.lower() == '.glb':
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
                return self.reply(409, {'error': 'The source file changed. Choose it again in Blender.'})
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
                    or not isinstance(setup['regions'], list) or type(setup['vertices']) is not int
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
                if 'baseRevision' in doc:
                    # Blender may still be processing an older revision. A full
                    # snapshot can safely supersede it, a patch cannot.
                    try:
                        ack = json.loads((s.work / 'regions-ack.json').read_text('ascii'))
                    except (OSError, ValueError):
                        ack = {}
                    if (ack.get('revision') != s.revision or ack.get('error') or not s.current_regions):
                        return self.reply(200, {'full': True})
                merged = _merge_masks(doc, s.current_regions)
                if merged is None:
                    return self.reply(200, {'full': True})
                snapshot, extra = merged
                if length + extra > MAX_REGIONS and len(_region_bytes(snapshot)) > MAX_REGIONS:
                    return self.reply(413, {'error': 'Region data exceeds the transfer limit.'})
            except (ValueError, TypeError, KeyError, RecursionError):
                return self.reply(422, {'error': 'Invalid mask update. Sync again to send all masks.'})
            try:
                tmp = s.work / 'regions.part'
                tmp.write_bytes(body)
                os.replace(tmp, s.work / 'regions.json')
                atomic_json(s.work / 'regions-revision.json', dict(revision=revision))
                s.revision = revision
                s.current_regions = snapshot
            except OSError:
                return self.reply(507, {'error': 'Cannot stage regions. Use Save setup for a backup.'})
        self.reply(200, {'revision': revision, 'maskPatches': 1})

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
                and not (self.path in ('/view', '/sidebar', '/presets', '/recovery', '/recovery/discard') and s.layout_file)):
            return self.reply(404, {})
        if not self.allowed(True) or self.headers.get('Origin') != s.origin:
            return self.reply(403, {'error': 'Open the editor from Blender.'})
        if self.path in ('/recovery', '/recovery/discard'):
            return self.handle_recovery(writing=True)
        if self.path == '/presets':
            return self.put_presets()
        if self.path == '/sidebar':
            try:
                length = int(self.headers.get('Content-Length', ''))
                if not 2 <= length <= 512 or 'Transfer-Encoding' in self.headers:
                    raise ValueError
                data = self.rfile.read(length)
                if len(data) != length:
                    raise ValueError
                values = sidebar_settings(data)
            except (ValueError, RecursionError):
                return self.reply(400, {'error': 'Invalid panel preferences.'})
            try:
                with s.layout_lock:
                    atomic_json(s.layout_file.with_name('sidebar.json'), values)
            except OSError:
                return self.reply(507, {'error': 'Could not save panel preferences.'})
            return self.reply(200, {})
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
            # Limit large concurrent uploads. Revision checks are still
            # performed under region_lock before an edit becomes visible.
            if not s.region_upload.acquire(blocking=False):
                return self.reply(409, {'error': 'Another sync is arriving. Retry shortly.'})
            try:
                return self.put_regions()
            finally:
                s.region_upload.release()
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
