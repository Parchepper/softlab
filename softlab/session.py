# SPDX-License-Identifier: GPL-3.0-or-later
"""Small, non-blocking Blender-side session manager. Uses only the standard library."""
from contextlib import contextmanager
import json
import os
from pathlib import Path
import re
import secrets
import shutil
import struct
import subprocess
import sys
import tempfile
import time


def check_glb(filename):
    path = Path(filename).expanduser().resolve(strict=True)
    if not path.is_file() or path.suffix.lower() != '.glb':
        raise ValueError('Choose a binary glTF (.glb) file.')
    size = path.stat().st_size
    if size > 180 * 1024 * 1024:
        raise ValueError('Choose a GLB of 180 MiB or less.')
    with path.open('rb') as stream:
        header = stream.read(20)
    if len(header) != 20:
        raise ValueError('That file is incomplete.')
    magic, version, total, n, chunk = struct.unpack('<4sIII4s', header)
    if (magic, version, total, chunk) != (b'glTF', 2, size, b'JSON') or not 0 < n <= size-20:
        raise ValueError('Choose a valid binary glTF 2.0 file.')
    return path


def interpreter():
    root = Path(sys.prefix) / 'bin'
    version = f'python{sys.version_info.major}.{sys.version_info.minor}'
    for path in (Path(sys.executable or ''), root / 'python.exe', root / version, root / 'python3'):
        if path.is_file() and path.name.lower().startswith('python'):
            return str(path)
    raise RuntimeError('Blender’s bundled Python interpreter could not be found.')


class Session:
    def __init__(self, filename=None, *, snapshot=None, binding=None, layout_file=None, project=False):
        self.from_scene = snapshot is not None
        self.binding = binding
        self.applied = ''
        self.key = secrets.token_urlsafe(32)
        self.url = ''
        self.error = ''
        self.result = None
        self.results = {}
        self.latest = ''
        self.applied_ids = set()
        self.unchecked = set()
        self.imported_ids = set()
        self.imported = ''
        self.process = None
        self.temp = tempfile.TemporaryDirectory(prefix='softlab-', ignore_cleanup_errors=True)
        self.work = Path(self.temp.name)
        try:
            if self.from_scene:
                # Keep exported inputs apart from the helper's receipts and return files.
                folder = self.work / 'character'
                folder.mkdir()
                filename = snapshot(folder)
            if project:
                if self.from_scene or binding:
                    raise ValueError('A project opens without a link to a scene rig.')
                if __package__:
                    from .bridge import check_project
                else:
                    from bridge import check_project
                path = Path(filename).expanduser().resolve(strict=True)
                if path.suffix.lower() != '.softlab':
                    raise ValueError('Choose a .softlab project.')
                self.source = check_project(path)
                if layout_file and path in {Path(layout_file).with_name(name).resolve()
                                            for name in ('recovery.softlab', 'recovery.previous.softlab')}:
                    # Discarding or replacing the backup must not break Reopen.
                    self.source = self.work / 'Recovered.softlab'
                    shutil.copyfile(path, self.source)
            else:
                self.source = check_glb(filename)
            self.started = time.monotonic()
            script = Path(__file__).resolve().with_name('bridge.py')
            options = {}
            if os.name == 'nt':
                options['creationflags'] = subprocess.CREATE_NO_WINDOW
            self.process = subprocess.Popen(
                [interpreter(), '-I', '-B', '-u', str(script)],
                stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                cwd=self.work, **options)
            config = json.dumps(dict(source=str(self.source), key=self.key, layout_file=layout_file,
                                     can_apply=bool(binding and binding.nodes),
                                     target=getattr(binding, 'target', None)), ensure_ascii=True)
            self.process.stdin.write(config.encode('ascii') + b'\n')
            self.process.stdin.flush()
        except Exception:
            self.close()
            raise

    def read(self, name):
        try:
            return json.loads((self.work / name).read_text(encoding='ascii'))
        except (OSError, ValueError):
            return None

    def refresh(self):
        """Poll only small, atomically published receipts, never the model."""
        if self.error:
            return
        if not self.url:
            data = self.read('ready.json')
            if data and data.get('error'):
                self.error = data['error']
            elif data and 0 < data.get('port', 0) < 65536:
                self.url = f"http://127.0.0.1:{data['port']}/#{self.key}"
            elif time.monotonic() - self.started > 15:
                self.error = 'Local editor startup timed out. Send the character or open the GLB again.'
        receipt = self.read('bake.json')
        if isinstance(receipt, dict) and receipt.get('id') != self.latest:
            incoming = {}
            for info in receipt.get('bakes', [receipt]):
                identifier = info.get('id', '')
                if not re.fullmatch(r'[0-9a-f]{24}', identifier):
                    return
                candidate = self.work / (identifier + '.glb')
                try:
                    if candidate.stat().st_size != info['size']:
                        return
                except FileNotFoundError:
                    return  # A newer manifest will be available on the next tick.
                incoming[identifier] = info
            if receipt.get('id') in incoming:
                self.results = incoming
                self.latest = receipt['id']
                self.result = incoming[self.latest]
                self.applied_ids.intersection_update(incoming)
                self.imported_ids.intersection_update(incoming)
                self.unchecked.intersection_update(incoming)
        if not self.error and (self.process is None or self.process.poll() is not None):
            self.error = 'Local editor stopped. Send the character or open the GLB again.'

    @contextmanager
    def pin_bake(self, expected, *, batch=False):
        # Keep a stable filename throughout glTF loading, even if the user
        # exports another bake from a different browser tab during import.
        self.refresh()
        receipt = self.results.get(expected)
        if not receipt:
            raise ValueError('A different bake arrived. Review it in the SoftLab sidebar and try again.')
        source = self.work / (receipt['id'] + '.glb')
        pinned = self.work / (('review-' + expected + '.glb') if batch else 'SoftLab-Baked.glb')
        try:
            try:
                os.link(source, pinned)
            except OSError:
                shutil.copyfile(source, pinned)
            if pinned.stat().st_size != receipt['size']:
                raise ValueError('Incomplete bake. Please bake again.')
            yield pinned, receipt
        finally:
            pinned.unlink(missing_ok=True)

    def close(self):
        p, self.process = self.process, None
        if p is not None:
            try:
                p.stdin.close()
            except OSError:
                pass
            try:
                p.wait(timeout=.8)
            except subprocess.TimeoutExpired:
                p.kill()
                p.wait()
        self.temp.cleanup()
        self.url = ''
