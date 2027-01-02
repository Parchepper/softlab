# SPDX-License-Identifier: GPL-3.0-or-later
"""SoftLab. All Blender data and UI access stays on Blender's main thread."""
import atexit
from contextlib import ExitStack
import math
from pathlib import Path
import shutil
import textwrap
import webbrowser

import bpy
from bpy.props import BoolProperty, EnumProperty, StringProperty
from bpy_extras.io_utils import ExportHelper, ImportHelper

from . import playback
from .apply import apply_bake, preflight_bake, refresh_bakes
from .transfer import BatchPlans
from .binding import ACTION_LINKS, Origin, SceneBinding, glTF2ExportUserExtension, managed_tracks, uid
from .character import _rig, selected_rig, snapshot
from .regions import RegionSync
from .session import Session


_session = None
_browser_failed = False
_ROOT = Path(__file__).resolve().parent


def _layout_file():
    """Locate the user directory for the layout and shared physics presets."""
    try:
        root = bpy.utils.extension_path_user(__package__, create=True)
        if root:
            return str(Path(root) / 'layout.json')
    except (AttributeError, OSError, RuntimeError, ValueError):
        pass
    return None


def _redraw():
    wm = bpy.context.window_manager
    if wm:
        for win in wm.windows:
            for area in win.screen.areas:
                if area.type == 'VIEW_3D':
                    area.tag_redraw()


def _recovery_file(revision='LATEST'):
    layout = _layout_file()
    if layout:
        path = Path(layout).with_name('recovery.previous.softlab' if revision == 'PREVIOUS' else 'recovery.softlab')
        if path.is_file() and not path.is_symlink():
            return path
    return None


@bpy.app.handlers.persistent
def _forget_binding(_unused):
    # Session UIDs are meaningful only in the .blend that sent the source.
    if _session:
        if _session.binding:
            try:
                (_session.work / 'regions-detached').touch()
            except OSError:
                pass
        _session.binding = None
        _session.applied = ''


def _flush_regions(mark_dirty=False):
    s = _session
    sync = s and s.binding and s.binding.regions
    if not sync:
        return
    try:
        if not sync.flush():
            return
        # A timer edit alone does not always prompt for a save on close.
        if (mark_dirty and not sync.error and not bpy.app.background and not bpy.data.is_dirty
                and bpy.ops.ed.undo_push.poll()):
            bpy.ops.ed.undo_push(message='SoftLab regions')
    except Exception:
        sync.error = 'Unable to sync regions. Use Save setup to keep a JSON backup.'
    _redraw()


@bpy.app.handlers.persistent
def _before_save(_unused):
    _flush_regions()


def _launch():
    global _browser_failed
    try:
        _browser_failed = not webbrowser.open_new_tab(_session.url)
    except Exception:
        _browser_failed = True


def _tick():
    s = _session
    if s is None:
        return None
    _flush_regions(mark_dirty=True)
    before = (s.url, s.error, s.result)
    try:
        s.refresh()
    except Exception as exc:
        s.error = str(exc)
    if s.url and not before[0] and not s.error and not bpy.app.background:
        _launch()
    if before != (s.url, s.error, s.result):
        _redraw()
    if s.error:
        return None
    return (.3 if s.binding else .6) if s.url else .1


def _stop():
    global _session, _browser_failed
    _flush_regions()
    s, _session = _session, None
    _browser_failed = False
    if s is not None:
        s.close()


def _start(session):
    global _session
    _stop()
    _session = session
    if not bpy.app.timers.is_registered(_tick):
        bpy.app.timers.register(_tick, first_interval=.1, persistent=True)
    _redraw()


class SOFTLAB_OT_send_selected(bpy.types.Operator):
    """Open a temporary copy of the active rig and all its visible meshes in SoftLab"""
    bl_idname = 'softlab.send_selected'
    bl_label = 'Send Selected Character'

    @classmethod
    def poll(cls, context):
        if not selected_rig(context):
            cls.poll_message_set('Select an armature or a rigged mesh in Object Mode or Pose Mode.')
            return False
        return True

    def invoke(self, context, event):
        if _session:
            return context.window_manager.invoke_confirm(
                self, event, title='Replace the current SoftLab session?',
                message='Apply or download the clips you want to keep. The previous session will close.',
                confirm_text='Send Character')
        return self.execute(context)

    def execute(self, context):
        rig = selected_rig(context)
        if not rig:
            self.report({'ERROR'}, 'Select a character armature or one of its skinned meshes.')
            return {'CANCELLED'}
        motion = context.window_manager.softlab_motion
        window = context.window
        if window:
            window.cursor_set('WAIT')
        try:
            _flush_regions()
            binding = SceneBinding(context, rig, motion)

            def export(folder):
                path = snapshot(context, rig, motion, folder, binding)
                _flush_regions()
                binding.regions = RegionSync(binding, folder.parent)
                previous = playback.choices(rig)
                binding.target = dict(
                    rig=rig.name, fps=binding.rate,
                    clips=binding.clip_targets(rig, previous),
                    tests=[k[0][5:] for k in previous if k[0].startswith('TEST:')])
                return path

            session = Session(binding=binding, snapshot=export, layout_file=_layout_file())
        except Exception as exc:
            self.report({'ERROR'}, 'Could not send character. ' + str(exc))
            return {'CANCELLED'}
        finally:
            if window:
                window.cursor_set('DEFAULT')
        _start(session)
        self.report({'INFO'}, f'Opening {rig.name} in SoftLab.')
        return {'FINISHED'}


class SOFTLAB_OT_clear_regions(bpy.types.Operator):
    """Remove the saved paint and region settings from this rig. Keep applied physics keys"""
    bl_idname = 'softlab.clear_regions'
    bl_label = 'Clear Saved Regions'
    bl_options = {'UNDO'}

    @classmethod
    def poll(cls, context):
        rig = selected_rig(context)
        if not rig or not rig.is_property_set('softlab_region_store') or rig.library:
            return False
        if _session and _session.binding and _session.binding.rig_id == uid(rig):
            cls.poll_message_set('End the active session before clearing saved regions.')
            return False
        return True

    def invoke(self, context, event):
        return context.window_manager.invoke_confirm(
            self, event, title='Clear saved regions on ' + selected_rig(context).name + '?',
            message='This removes saved paint and settings. Applied physics keys stay in place.',
            confirm_text='Clear Regions')

    def execute(self, context):
        rig = selected_rig(context)
        rig.property_unset('softlab_region_store')
        if ACTION_LINKS in rig:
            del rig[ACTION_LINKS]
        _redraw()
        return {'FINISHED'}


class SOFTLAB_OT_open(bpy.types.Operator, ImportHelper):
    """Open a GLB in the local SoftLab editor without adding objects to the scene"""
    bl_idname = 'softlab.open_glb'
    bl_label = 'Open GLB in SoftLab'
    filename_ext = '.glb'
    filter_glob: StringProperty(default='*.glb;*.GLB', options={'HIDDEN'})

    def draw(self, context):
        layout = self.layout
        layout.label(text='Opens in your browser', icon='URL')
        if _session:
            layout.label(text='Replaces the current session.', icon='INFO')
            layout.label(text='Save edits in the existing tab first.')

    def execute(self, context):
        try:
            next_session = Session(bpy.path.abspath(self.filepath), layout_file=_layout_file())
        except (OSError, ValueError, RuntimeError) as exc:
            self.report({'ERROR'}, str(exc))
            return {'CANCELLED'}
        _start(next_session)
        self.report({'INFO'}, 'Starting SoftLab. Open the SoftLab sidebar to import your bake.')
        return {'FINISHED'}


class SOFTLAB_OT_open_project(bpy.types.Operator, ImportHelper):
    """Reopen an editable SoftLab project with its embedded character and animations"""
    bl_idname = 'softlab.open_project'
    bl_label = 'Open SoftLab Project'
    filename_ext = '.softlab'
    filter_glob: StringProperty(default='*.softlab;*.SOFTLAB', options={'HIDDEN'})

    def draw(self, context):
        self.layout.label(text='Opens in your browser', icon='URL')
        self.layout.label(text='Bakes can be imported as new copies.')
        if _session:
            self.layout.label(text='Replaces the current session.', icon='INFO')
            self.layout.label(text='Save edits and bakes first.')

    def execute(self, context):
        try:
            session = Session(bpy.path.abspath(self.filepath), project=True, layout_file=_layout_file())
        except (OSError, ValueError, RuntimeError) as exc:
            self.report({'ERROR'}, str(exc))
            return {'CANCELLED'}
        _start(session)
        self.report({'INFO'}, 'Opening project in SoftLab. Use Import as New Copy for bakes.')
        return {'FINISHED'}


class SOFTLAB_OT_recover_project(bpy.types.Operator):
    """Open a local recovery revision as a separate project"""
    bl_idname = 'softlab.recover_project'
    bl_label = 'Recover SoftLab Project'
    revision: EnumProperty(
        name='Recovery revision', options={'SKIP_SAVE'}, default='LATEST',
        items=[('LATEST', 'Latest', 'Most recent local recovery save'),
               ('PREVIOUS', 'Previous', 'Restore the recovery save before the latest edit')])

    @classmethod
    def poll(cls, context):
        return _recovery_file() is not None or _recovery_file('PREVIOUS') is not None

    def invoke(self, context, event):
        if _session:
            return context.window_manager.invoke_confirm(
                self, event, title='Open recovery and replace the current session?',
                message='Save your project and download any finished bakes first.',
                confirm_text='Recover Project')
        return self.execute(context)

    def execute(self, context):
        path = _recovery_file(self.revision)
        if not path:
            self.report({'ERROR'}, 'No recovery copy is available.')
            return {'CANCELLED'}
        return bpy.ops.softlab.open_project('EXEC_DEFAULT', filepath=str(path))


class SOFTLAB_OT_open_sample(bpy.types.Operator):
    """Try Mica with body motion or a layered cape"""
    bl_idname = 'softlab.open_sample'
    bl_label = 'Open SoftLab Sample'
    sample: EnumProperty(
        name='Sample', options={'SKIP_SAVE'},
        items=[('MICA', 'Mica', 'Robot with a selected belly, Wave and Hop'),
               ('CAPE', 'Mica · Layered cape', 'Try fabric collisions on a moving shell and lining')])

    def invoke(self, context, event):
        if _session:
            return context.window_manager.invoke_confirm(
                self, event, title='Switch to a sample character?',
                message='Save your setup and keep any bakes you need. This closes the current session.',
                confirm_text='Open Sample')
        return self.execute(context)

    def execute(self, context):
        if self.sample == 'CAPE':
            path = _ROOT / 'source' / 'web' / 'Mica-Cape.softlab'
            return bpy.ops.softlab.open_project('EXEC_DEFAULT', filepath=str(path))
        try:
            path = _ROOT / 'app' / 'Mica.glb'
            sample = Session(path, layout_file=_layout_file())
        except (OSError, ValueError, RuntimeError) as exc:
            self.report({'ERROR'}, 'Could not open sample. ' + str(exc))
            return {'CANCELLED'}
        _start(sample)
        self.report({'INFO'}, 'Opening Mica in SoftLab.')
        return {'FINISHED'}


class SOFTLAB_OT_save_source(bpy.types.Operator, ExportHelper):
    """Keep the exact scene snapshot for reopening a saved region setup later"""
    bl_idname = 'softlab.save_source'
    bl_label = 'Save Source GLB'
    filename_ext = '.glb'
    filter_glob: StringProperty(default='*.glb', options={'HIDDEN'})

    @classmethod
    def poll(cls, context):
        return bool(_session and _session.from_scene)

    def invoke(self, context, event):
        self.filepath = bpy.path.abspath('//' + _session.source.name)
        return ExportHelper.invoke(self, context, event)

    def execute(self, context):
        path = Path(bpy.path.abspath(self.filepath))
        if path.suffix.lower() != '.glb':
            self.report({'ERROR'}, 'Choose a .glb filename.')
            return {'CANCELLED'}
        try:
            shutil.copyfile(_session.source, path)
        except (OSError, shutil.Error) as exc:
            self.report({'ERROR'}, str(exc))
            return {'CANCELLED'}
        self.report({'INFO'}, 'Saved source GLB. Reopen it with the matching SoftLab setup.')
        return {'FINISHED'}


class SOFTLAB_OT_reopen(bpy.types.Operator):
    """Open a new tab with the original GLB. Save edits in the existing tab first"""
    bl_idname = 'softlab.reopen'
    bl_label = 'Reopen Editor'

    @classmethod
    def poll(cls, context):
        return bool(_session and _session.url and not _session.error)

    def execute(self, context):
        _launch()
        if _browser_failed:
            self.report({'WARNING'}, 'Use Copy Link and paste it into your browser.')
        return {'FINISHED'}


class SOFTLAB_OT_copy(bpy.types.Operator):
    """Copy this private session link for use in a browser on the same computer"""
    bl_idname = 'softlab.copy_link'
    bl_label = 'Copy Link'

    @classmethod
    def poll(cls, context):
        return bool(_session and _session.url and not _session.error)

    def execute(self, context):
        context.window_manager.clipboard = _session.url
        self.report({'INFO'}, 'Private link copied. Paste it into your browser on this computer.')
        return {'FINISHED'}


class SOFTLAB_OT_end(bpy.types.Operator):
    """Stop local file access and clear the staged bake. Downloaded files and scene objects are kept"""
    bl_idname = 'softlab.end_session'
    bl_label = 'End Session'

    @classmethod
    def poll(cls, context):
        return _session is not None

    def invoke(self, context, event):
        return context.window_manager.invoke_confirm(
            self, event, title='End this SoftLab session?',
            message=('Apply or download clips first. Save your .blend to keep applied bakes and paint.'
                     if _session.binding else 'Save your setup and download the GLBs before closing.'),
            confirm_text='End Session')

    def execute(self, context):
        _stop()
        _redraw()
        return {'FINISHED'}


def _physics_keys(context, rig):
    if rig is None:
        return
    for obj in context.view_layer.objects:
        if obj.type != 'MESH' or not obj.data.shape_keys or _rig(obj) != rig:
            continue
        keys = obj.data.shape_keys
        if keys.library or not getattr(keys, 'is_editable', True):
            continue
        for _, action, names in managed_tracks(obj.data):
            for name in names:
                key = keys.key_blocks.get(name)
                if key:
                    yield key


class SOFTLAB_OT_mute(bpy.types.Operator):
    """Compare with the original animation by muting or enabling only this rig's SoftLab shapes"""
    bl_idname = 'softlab.toggle_physics'
    bl_label = 'Toggle SoftLab Physics'
    bl_options = {'UNDO'}

    @classmethod
    def poll(cls, context):
        return next(_physics_keys(context, selected_rig(context)), None) is not None

    def execute(self, context):
        # Muting an NLA track alone can freeze the last pose. Muting keys
        # instead keeps the curves evaluating, ready to resume on this frame.
        keys = list(_physics_keys(context, selected_rig(context)))
        mute = any(not k.mute for k in keys)
        for key in keys:
            key.mute = mute
        context.view_layer.update()
        _redraw()
        return {'FINISHED'}


class SOFTLAB_OT_result(bpy.types.Operator):
    """Choose a returned clip to apply to the original character or import as a copy"""
    bl_idname = 'softlab.choose_result'
    bl_label = 'Choose Returned Bake'
    result_id: StringProperty(options={'HIDDEN', 'SKIP_SAVE'})

    def execute(self, context):
        s = _session
        if not s:
            return {'CANCELLED'}
        s.refresh()
        if self.result_id not in s.results:
            self.report({'WARNING'}, 'That bake was updated. Choose it again.')
            return {'CANCELLED'}
        s.result = s.results[self.result_id]
        _redraw()
        return {'FINISHED'}


class SOFTLAB_OT_activate(bpy.types.Operator):
    """Switch this rig to the action and slot that match the bake, or preview a separate timeline bake"""
    bl_idname = 'softlab.activate_bake'
    bl_label = 'Select Baked Action'
    bl_options = {'UNDO'}
    bake_id: StringProperty(options={'HIDDEN', 'SKIP_SAVE'})

    @classmethod
    def poll(cls, context):
        return bool(selected_rig(context))

    def execute(self, context):
        rig = selected_rig(context)
        action = next((a for a in playback.choices(rig).values() if str(uid(a)) == self.bake_id), None)
        try:
            if self.bake_id == 'AUTO':
                playback.select_mode(rig, playback.active_key(rig))
                playback.refresh()
                context.view_layer.update()
            elif action is None:
                raise ValueError('That bake is no longer available.')
            else:
                playback.activate(context, rig, action)
        except (RuntimeError, ValueError) as exc:
            self.report({'ERROR'}, str(exc))
            return {'CANCELLED'}
        _redraw()
        return {'FINISHED'}


class SOFTLAB_OT_link_earlier(bpy.types.Operator):
    """Associate a bake created before SoftLab 1.6 with the active rig action"""
    bl_idname = 'softlab.link_earlier'
    bl_label = 'Link Earlier Bake'
    bl_options = {'UNDO'}

    @classmethod
    def poll(cls, context):
        rig = selected_rig(context)
        if not rig or not rig.animation_data or not rig.animation_data.action:
            cls.poll_message_set('Choose the original action on this armature first.')
            return False
        bank = playback.choices(rig)
        if playback.active_key(rig) in bank:
            cls.poll_message_set('This action already has a bake.')
            return False
        return ('LEGACY', 0, 0) in bank

    def invoke(self, context, event):
        name = selected_rig(context).animation_data.action.name
        return context.window_manager.invoke_confirm(
            self, event, title='Link the earlier bake to ' + name + '?',
            message='Choose the action originally used to bake this physics.',
            confirm_text='Link Bake')

    def execute(self, context):
        rig = selected_rig(context)
        source = rig.animation_data.action
        key = playback.active_key(rig)
        actions = {a for _, _, a, _ in playback.tracks(rig) if playback.KIND not in a}
        if not actions or any(a.library or a.users > 1 for a in actions):
            self.report({'ERROR'}, 'A shared or linked physics action cannot be reassigned safely.')
            return {'CANCELLED'}
        origin = Origin('ACTION', source.name, float(source.frame_range[0]), key[1], key[2])
        for action in actions:
            playback.tag(action, origin, source)
        playback.select_mode(rig, key)
        playback.refresh()
        context.view_layer.update()
        _redraw()
        return {'FINISHED'}


def _action_panel(layout, rig, choices):
    legacy = ('LEGACY', 0, 0) in choices
    if not any(playback.KIND in a for a in choices.values()):
        if legacy:
            layout.operator('softlab.link_earlier', icon='LINKED')
        return
    box = layout.box()
    box.label(text='Saved bakes', icon='ACTION')
    selected = playback.chosen_key(rig)
    if selected not in choices:
        box.label(text='No bake for current action', icon='INFO')
    column = box.column(align=True)
    for key, action in choices.items():
        active = key == selected
        name = playback.label(action)
        if key[0] == 'MISSING':
            name += ' (missing action)'
        button = column.operator('softlab.activate_bake', text=name,
                                 icon='RADIOBUT_ON' if active else 'RADIOBUT_OFF', depress=active)
        button.bake_id = str(uid(action))
    if legacy:
        box.operator('softlab.link_earlier', icon='LINKED')
    if rig.get(playback.MANUAL):
        box.operator('softlab.activate_bake', text='Follow Active Action', icon='FILE_REFRESH').bake_id = 'AUTO'


class _DrawIndex:
    """One view of the scene for the current draw or review. Never used for writes."""
    def __init__(self):
        self.scene = self.actions = None
        self.bakes = {}
        self.receipts = {}

    def choices(self, rig):
        key = uid(rig)
        if key not in self.bakes:
            self.receipts[key] = set()
            self.bakes[key] = playback.choices(rig, self.receipts[key])
        return self.bakes[key]

    def applied(self, session, result_id):
        # Undo restores Blender data, but cannot rewind the editor session.
        return (result_id in session.applied_ids and
                result_id in self.receipts.get(session.binding.rig_id, ()))

    def target(self, context, rig_id):
        if self.scene is None:
            self.scene = {uid(o): o for o in context.scene.objects}
            self.actions = {uid(a): a for a in bpy.data.actions}
        return self.scene.get(rig_id)


def _apply_target(context, binding, result, index=None):
    """Preview the live identity. apply_bake separately validates topology before writing."""
    if uid(context.scene) != binding.scene_id:
        raise ValueError('Scene changed. Resend the character or import a copy.')
    rig = (index.target(context, binding.rig_id) if index is not None else
           next((o for o in context.scene.objects if uid(o) == binding.rig_id), None))
    if not rig or not rig.data or uid(rig.data) != binding.armature_id:
        raise ValueError('Original rig changed. Resend the character or import a copy.')
    origin = binding.origin(result)
    source = playback.source_for(origin, index.actions if index is not None else None)
    label = source.name if source else origin.label
    if source and origin.slot:
        label += f' · Slot {origin.slot}'
    choices = index.choices(rig) if index is not None else playback.choices(rig)
    return rig.name, label, origin.key in choices


class SOFTLAB_OT_apply(bpy.types.Operator):
    """Save the physics on the original rig. Reapplying replaces only this clip’s bake"""
    bl_idname = 'softlab.apply_bake'
    bl_label = 'Apply to Original'
    bl_options = {'UNDO'}
    result_id: StringProperty(options={'HIDDEN', 'SKIP_SAVE'})

    @classmethod
    def poll(cls, context):
        s = _session
        return bool(context.mode == 'OBJECT' and s and s.result and s.binding and s.binding.nodes)

    def invoke(self, context, event):
        s = _session
        self.result_id = self.result_id or s.result['id']
        try:
            rig, label, replaces = _apply_target(context, s.binding, s.results[self.result_id])
        except (ValueError, KeyError):
            self.report({'ERROR'}, 'Destination changed. Review the SoftLab panel or import a copy.')
            return {'CANCELLED'}
        if replaces:
            return context.window_manager.invoke_confirm(
                self, event, title='Replace the existing SoftLab bake?',
                message=f'{rig} · {label}. Other clips will be kept.', confirm_text='Replace Bake')
        return self.execute(context)

    def execute(self, context):
        s = _session
        if context.window:
            context.window.cursor_set('WAIT')
        try:
            with s.pin_bake(self.result_id or s.result['id']) as (path, data):
                count, meshes, first, last = apply_bake(context, s.binding, s.source, path, data)
        except Exception as exc:
            self.report({'ERROR'}, 'Could not apply physics. ' + str(exc))
            return {'CANCELLED'}
        finally:
            if context.window:
                context.window.cursor_set('DEFAULT')
        s.applied = data['id']
        s.applied_ids.add(s.applied)
        s.unchecked.add(s.applied)
        _redraw()
        target = 'mesh' if meshes == 1 else 'meshes'
        name = s.binding.origin(data).label
        self.report({'INFO'}, f'Applied {name} on {meshes} {target} with {count} keys, frames {first:g}–{last:g}.')
        return {'FINISHED'}


class SOFTLAB_OT_check_result(bpy.types.Operator):
    """Include or exclude this returned clip from Apply Selected"""
    bl_idname = 'softlab.check_result'
    bl_label = 'Include in Apply Selected'
    result_id: StringProperty(options={'HIDDEN', 'SKIP_SAVE'})

    def execute(self, context):
        s = _session
        if not s or self.result_id not in s.results:
            return {'CANCELLED'}
        s.unchecked.symmetric_difference_update([self.result_id])
        _redraw()
        return {'FINISHED'}


def _review_results(context, s, index=None):
    index = index or _DrawIndex()
    for key, data in s.results.items():
        try:
            _, label, replaces = _apply_target(context, s.binding, data, index)
            state = 'Replace' if replaces else 'New'
        except ValueError:
            label, state = data['clip'], 'Blocked'
        yield key, label, state, state != 'Blocked' and key not in s.unchecked


class SOFTLAB_OT_apply_selected(bpy.types.Operator):
    """Check every selected result and apply its shape keys to the original rig"""
    bl_idname = 'softlab.apply_selected'
    bl_label = 'Apply Selected'
    bl_options = {'UNDO'}
    result_ids: StringProperty(options={'HIDDEN', 'SKIP_SAVE'})

    @classmethod
    def poll(cls, context):
        return SOFTLAB_OT_apply.poll(context)

    def invoke(self, context, event):
        s = _session
        review = [(k, label, state) for k, label, state, checked in _review_results(context, s) if checked]
        if not review:
            return {'CANCELLED'}
        self.result_ids = ','.join(k for k, _, _ in review)
        count = sum(state == 'Replace' for _, _, state in review)
        if count:
            return context.window_manager.invoke_confirm(
                self, event, title='Apply selected physics to the original?',
                message=f'{len(review)} selected. This replaces {count} existing bake(s). Other clips stay intact.',
                confirm_text='Apply Selected')
        return self.execute(context)

    def execute(self, context):
        s = _session
        ids = (self.result_ids.split(',') if self.result_ids else
               [key for key, _, _, checked in _review_results(context, s) if checked])
        if not ids or len(set(ids)) != len(ids):
            self.report({'WARNING'}, 'Select one or more distinct, available results.')
            return {'CANCELLED'}
        if context.window:
            context.window.cursor_set('WAIT')
        applied, failed = [], []
        label = 'Clip'
        try:
            with ExitStack() as stack:
                batch = BatchPlans()
                stack.callback(batch.close)
                targets, pinned = set(), []
                for key in ids:
                    path, data = stack.enter_context(s.pin_bake(key, batch=True))
                    label = data['clip']
                    _, label, _ = _apply_target(context, s.binding, data)
                    identity = s.binding.origin(data).key
                    if identity in targets:
                        raise ValueError('Two results target the same animation. Select only one.')
                    targets.add(identity)
                    preflight_bake(context, s.binding, s.source, path, data, batch)
                    pinned.append((label, path, data))
                # A result may have been superseded during the preflight.
                s.refresh()
                if any(key not in s.results for key in ids):
                    raise ValueError('New results arrived. Review the selection again.')
                for label, path, data in pinned:
                    try:
                        apply_bake(context, s.binding, s.source, path, data, batch)
                    except Exception as exc:
                        failed.append(f'{label} ({exc})')
                        continue
                    s.applied = data['id']
                    s.applied_ids.add(s.applied)
                    s.unchecked.add(s.applied)
                    applied.append(label)
        except Exception as exc:
            failed.append(f'{label} ({exc})')
        finally:
            if context.window:
                context.window.cursor_set('DEFAULT')
            if applied:
                refresh_bakes(context)
            _redraw()
        message = 'Applied ' + ', '.join(applied) + '.' if applied else 'No clips applied.'
        if failed:
            message += ' Check ' + ', '.join(failed) + '.'
        self.report({'WARNING'} if failed else {'INFO'}, message)
        return {'FINISHED'} if applied else {'CANCELLED'}


class SOFTLAB_OT_import(bpy.types.Operator):
    """Import the staged GLB as new objects and keep the current scene objects"""
    bl_idname = 'softlab.import_bake'
    bl_label = 'Import as New Copy'
    bl_options = {'UNDO'}
    result_id: StringProperty(options={'HIDDEN', 'SKIP_SAVE'})

    @classmethod
    def poll(cls, context):
        return bool(context.mode == 'OBJECT' and _session and _session.result)

    def execute(self, context):
        s = _session
        match = context.window_manager.softlab_match_timing
        scene = context.scene
        render = scene.render
        original_fps = render.fps, render.fps_base
        try:
            with s.pin_bake(self.result_id or s.result['id']) as (path, data):
                if match:
                    render.fps, render.fps_base = data['fps'], 1.0
                status = bpy.ops.import_scene.gltf(filepath=str(path), import_pack_images=True)
                if 'FINISHED' not in status:
                    raise RuntimeError('The glTF importer cancelled the operation.')
        except Exception as exc:
            if match:
                render.fps, render.fps_base = original_fps
            self.report({'ERROR'}, 'Could not import the bake. ' + str(exc))
            return {'CANCELLED'}
        if match:
            length = data['duration'] * data['fps']
            # GLB times are float32 seconds. Their rounding error grows with
            # duration, so a fixed epsilon adds a frame on some long clips.
            # Match the bake sampler and omit the repeated key for loops.
            end = math.ceil(length - max(1e-5, length * 1e-7)) - int(data['loop'])
            scene.use_preview_range = True
            scene.frame_preview_start = 0
            scene.frame_preview_end = max(1, end)
            scene.frame_set(0)
        s.imported = data['id']
        s.imported_ids.add(s.imported)
        _redraw()
        self.report({'INFO'}, 'Imported ' + data['clip'] + ' as new objects.')
        return {'FINISHED'}


class SOFTLAB_Preferences(bpy.types.AddonPreferences):
    bl_idname = __package__

    def draw(self, context):
        col = self.layout.column(align=True)
        col.label(text='3D Viewport → N → SoftLab', icon='VIEW3D')
        col.label(text='Send a selected armature or rigged mesh, or open a GLB from disk.')
        col.label(text='When regions sync, save your .blend to keep the paint and settings.')
        col.label(text='Apply the bake to your original character or import a new copy.')


class SOFTLAB_PT_main(bpy.types.Panel):
    bl_label = 'SoftLab'
    bl_idname = 'SOFTLAB_PT_main'
    bl_space_type = 'VIEW_3D'
    bl_region_type = 'UI'
    bl_category = 'SoftLab'

    def draw(self, context):
        layout = self.layout
        s = _session
        index = _DrawIndex()
        rig = selected_rig(context)
        if rig:
            layout.label(text=rig.name, icon='ARMATURE_DATA')
            if rig.is_property_set('softlab_region_store'):
                row = layout.row(align=True)
                row.label(text='Regions on character', icon='CHECKMARK')
                row.operator('softlab.clear_regions', text='', icon='TRASH')
            keys = list(_physics_keys(context, rig))
            if keys:
                enabled = any(not k.mute for k in keys)
                layout.operator('softlab.toggle_physics',
                                text='Mute Physics' if enabled else 'Enable Physics',
                                icon='HIDE_OFF' if enabled else 'HIDE_ON')
            if keys:
                _action_panel(layout, rig, index.choices(rig))
            layout.prop(context.window_manager, 'softlab_motion')
        elif context.mode not in {'OBJECT', 'POSE'}:
            layout.label(text='Switch to Object or Pose Mode.', icon='INFO')
        else:
            layout.label(text='Select a rig or a skinned mesh.', icon='ARMATURE_DATA')
        row = layout.row()
        row.scale_y = 1.4
        row.operator('softlab.send_selected', icon='EXPORT')
        layout.operator('softlab.open_glb', icon='FILE_FOLDER')
        layout.operator('softlab.open_project', icon='FILE_FOLDER')
        latest, previous = _recovery_file(), _recovery_file('PREVIOUS')
        if previous:
            group = layout.column(align=True)
            group.label(text='Recover SoftLab Project', icon='RECOVER_LAST')
            row = group.row(align=True)
            if latest:
                row.operator('softlab.recover_project', text='Latest').revision = 'LATEST'
            row.operator('softlab.recover_project', text='Previous').revision = 'PREVIOUS'
        elif latest:
            layout.operator('softlab.recover_project', icon='RECOVER_LAST').revision = 'LATEST'
        samples = layout.column(align=True)
        samples.label(text='Try a sample')
        samples.operator('softlab.open_sample', text='Mica · Layered Cape', icon='MOD_CLOTH').sample = 'CAPE'
        samples.operator('softlab.open_sample', text='Mica', icon='MESH_CUBE')
        if s is None:
            col = layout.column(align=True)
            col.label(text='Paint and test in your browser.')
            col.label(text='Bake the motion, then apply it here.')
            return
        layout.separator()
        box = layout.box()
        box.label(text=s.source.name, icon='ARMATURE_DATA' if s.from_scene else 'FILE_3D')
        if s.error:
            col = box.column(align=True)
            col.alert = True
            col.label(text='Editor unavailable', icon='ERROR')
            for line in textwrap.wrap(s.error, 32):
                col.label(text=line)
        elif not s.url:
            box.label(text='Starting local editor…', icon='TIME')
        else:
            box.label(text='Local editor running', icon='CHECKMARK')
            if _browser_failed:
                box.label(text='Paste the link into your browser.', icon='INFO')
            row = box.row(align=True)
            row.operator('softlab.reopen', text='Reopen', icon='URL')
            row.operator('softlab.copy_link', icon='COPYDOWN')
        if s.from_scene:
            sync = s.binding and s.binding.regions
            if sync:
                col = box.column(align=True)
                if sync.error or sync.warning:
                    col.alert = True
                    for line in textwrap.wrap(sync.error or sync.warning, 32):
                        col.label(text=line)
                elif sync.count:
                    text = 'region' if sync.count == 1 else 'regions'
                    col.label(text=f'{sync.count} {text} on character', icon='CHECKMARK')
                    col.label(text='Save your .blend to keep edits.')
                else:
                    col.label(text='Region sync ready', icon='FILE_REFRESH')
            else:
                box.label(text='Resend to link this scene.', icon='INFO')
            box.operator('softlab.save_source', icon='FILE_TICK')
        if s.result:
            result = s.result
            imported = result['id'] in s.imported_ids
            box = layout.box()
            if len(s.results) > 1:
                box.label(text='Returned clips', icon='IMPORT')
                column = box.column(align=True)
                if s.binding and s.binding.nodes:
                    count = 0
                    for key, label, state, checked in _review_results(context, s, index):
                        row = column.row(align=True)
                        checkbox = row.row(align=True)
                        checkbox.enabled = state != 'Blocked'
                        checkbox.operator('softlab.check_result', text='',
                                          icon='CHECKBOX_HLT' if checked else 'CHECKBOX_DEHLT').result_id = key
                        row.operator('softlab.choose_result', text=label,
                                     depress=key == result['id']).result_id = key
                        row.label(text='Applied' if state == 'Replace' and not checked and index.applied(s, key) else state)
                        count += int(checked)
                    row = box.row()
                    row.enabled = count > 0
                    row.operator('softlab.apply_selected', text=f'Apply Selected ({count})', icon='SHAPEKEY_DATA')
                else:
                    for key, item in s.results.items():
                        icon = 'CHECKMARK' if key in s.imported_ids else 'ACTION'
                        column.operator('softlab.choose_result', text=item['clip'], icon=icon,
                                        depress=key == result['id']).result_id = key
            else:
                box.label(text=result['clip'], icon='ACTION')
            box.label(text=f"{result['duration']:.2f} s   /   {result['fps']} fps   /   {result['size']/1e6:.1f} MB")
            if s.binding and s.binding.nodes:
                valid = True
                try:
                    name, label, replaces = _apply_target(context, s.binding, result, index)
                    box.label(text=name, icon='ARMATURE_DATA')
                    for line in textwrap.wrap(label, 32):
                        box.label(text=line)
                    if replaces:
                        box.label(text='Replaces this clip’s bake.', icon='ERROR')
                except ValueError as exc:
                    valid = False
                    for line in textwrap.wrap(str(exc), 32):
                        box.label(text=line)
                row = box.row()
                row.enabled = valid
                row.scale_y = 1.45
                op = row.operator('softlab.apply_bake', icon='SHAPEKEY_DATA')
                op.result_id = result['id']
                if valid and replaces and index.applied(s, result['id']):
                    box.label(text='Applied to original', icon='CHECKMARK')
                elif valid and not replaces:
                    box.label(text='Creates a new bake for this clip.')
                box.separator()
            elif s.from_scene:
                box.label(text='Vertex mapping unavailable.', icon='INFO')
            else:
                box.label(text='Opened from a GLB file.', icon='FILE_3D')
            row = box.row()
            row.scale_y = 1.15
            op = row.operator('softlab.import_bake',
                text='Import Another Copy' if imported else 'Import as New Copy', icon='IMPORT')
            op.result_id = result['id']
            box.prop(context.window_manager, 'softlab_match_timing', text='Match FPS and range for copy')
            if context.mode != 'OBJECT':
                box.label(text='Switch to Object Mode.', icon='INFO')
            elif imported:
                box.label(text='New copy imported', icon='CHECKMARK')
        elif s.url and not s.error:
            tips = layout.column(align=True)
            tips.label(text='In the browser', icon='MOD_SOFT')
            tips.label(text='1. Paint the physics regions.')
            tips.label(text='2. Choose Bake GLB.')
            tips.label(text='3. Click Bake for Blender.')
        layout.separator()
        layout.operator('softlab.end_session', icon='X')


def _file_menu(self, context):
    self.layout.operator('softlab.open_glb', text='SoftLab · Open in Browser (.glb)', icon='MOD_SOFT')
    self.layout.operator('softlab.open_project', text='SoftLab · Open Project (.softlab)', icon='MOD_SOFT')


_classes = (SOFTLAB_OT_send_selected, SOFTLAB_OT_clear_regions, SOFTLAB_OT_open, SOFTLAB_OT_open_project,
            SOFTLAB_OT_recover_project, SOFTLAB_OT_open_sample,
            SOFTLAB_OT_save_source,
            SOFTLAB_OT_reopen, SOFTLAB_OT_copy, SOFTLAB_OT_end,
            SOFTLAB_OT_mute, SOFTLAB_OT_result, SOFTLAB_OT_activate, SOFTLAB_OT_link_earlier,
            SOFTLAB_OT_apply, SOFTLAB_OT_check_result, SOFTLAB_OT_apply_selected, SOFTLAB_OT_import,
            SOFTLAB_Preferences, SOFTLAB_PT_main)


def register():
    for cls in _classes:
        bpy.utils.register_class(cls)
    bpy.types.Object.softlab_region_store = StringProperty(
        name='SoftLab regions', options={'HIDDEN'})
    bpy.types.Object.softlab_mesh_key = StringProperty(
        name='SoftLab mesh identity', options={'HIDDEN'})
    bpy.types.WindowManager.softlab_motion = EnumProperty(
        name='Motion',
        items=[('ACTIONS', 'Actions', 'Send assigned and stashed actions as individual clips'),
               ('SCENE', 'Timeline', 'Sample the scene frame range as one clip including NLA blending')],
        options={'SKIP_SAVE'}, default='ACTIONS')
    bpy.types.WindowManager.softlab_match_timing = BoolProperty(
        name='Match FPS and preview range',
        description='Set the scene frame rate to the bake rate, fit the preview range and go to frame zero',
        options={'SKIP_SAVE'}, default=False)
    bpy.types.TOPBAR_MT_file_import.append(_file_menu)
    bpy.app.handlers.load_pre.append(_forget_binding)
    bpy.app.handlers.save_pre.append(_before_save)
    playback.register()
    atexit.register(_stop)


def unregister():
    if bpy.app.timers.is_registered(_tick):
        bpy.app.timers.unregister(_tick)
    bpy.app.handlers.load_pre.remove(_forget_binding)
    bpy.app.handlers.save_pre.remove(_before_save)
    playback.unregister()
    atexit.unregister(_stop)
    _stop()
    bpy.types.TOPBAR_MT_file_import.remove(_file_menu)
    del bpy.types.Object.softlab_region_store
    del bpy.types.Object.softlab_mesh_key
    del bpy.types.WindowManager.softlab_motion
    del bpy.types.WindowManager.softlab_match_timing
    for cls in reversed(_classes):
        bpy.utils.unregister_class(cls)
