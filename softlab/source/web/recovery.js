// Two revisions per browser origin or Blender profile. Restoring either one
// opens a separate project and never reactivates writes to a Blender scene.
const $ = id => document.getElementById(id);
const conflict = 'The recovery copy changed in another tab. Check it in Open.';

export function recoveryAdvice(error) {
  const message = error?.message || '';
  if (error?.name === 'QuotaExceededError' || /disk space|quota/i.test(message))
    return 'Recovery storage is full or read-only. Download a backup and free some space before retrying.';
  if (error?.name === 'SecurityError' || /storage unavailable|database/i.test(message))
    return 'Allow local storage in this browser or use Save project to download a backup.';
  if (/changed/i.test(message)) return conflict;
  if (/Blender is unavailable/i.test(message))
    return 'Blender disconnected. Download a backup before reopening SoftLab from Blender.';
  if (/limit|validation|invalid/i.test(message)) return message;
  return 'Could not update recovery. Download a backup and turn Local recovery on to retry.';
}

export function browserRecovery(verify) {
  let opening, trusted;
  function database() {
    if (!opening) opening = new Promise((resolve, reject) => {
      const request = window.indexedDB.open('SoftLabRecovery', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('project');
      request.onsuccess = () => {
        const db = request.result;
        db.onclose = () => { opening = null; };
        db.onversionchange = () => { db.close(); opening = null; };
        resolve(db);
      };
      request.onerror = request.onblocked = () => reject(Error('Browser storage unavailable.'));
    }).catch(error => { opening = null; throw error; });
    return opening;
  }
  async function run(action, previous, blob, rotate = true) {
    const db = await database();
    return new Promise((resolve, reject) => {
      let result, error;
      const edit = action === 'save' || action === 'discard';
      const tx = db.transaction('project', edit ? 'readwrite' : 'readonly');
      const store = tx.objectStore('project');
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(error || tx.error || Error('Could not access recovery storage.'));
      const meta = store.get('meta');
      const fail = e => { error = e; tx.abort(); };
      meta.onsuccess = () => {
        try {
          const old = meta.result || null;
          if (action === 'info') { result = old; return; }
          const older = action === 'read' && old?.previous && previous === old.previous.stamp;
          if (!older && (old?.stamp || '') !== previous) throw Error(conflict);
          if (action === 'read') {
            const read = store.get(older ? 'previous' : 'archive');
            read.onsuccess = () => { result = read.result; };
          } else if (action === 'discard') {
            store.clear();
            result = null;
          } else if (action === 'save' && blob?.size) {
            // Read and rotate in the same transaction. A failed write
            // (including quota exhaustion) rolls back both slots.
            const latest = store.get('archive');
            latest.onsuccess = () => {
              try {
                const at = Date.now();
                const stamp = at + '-' + Math.random().toString(36).slice(2);
                result = { at, stamp, size: blob.size };
                if (rotate && old && latest.result?.size && (!old.size || old.size === latest.result.size)) {
                  result.previous = { at: old.at, stamp: stamp + ':' + old.stamp, size: latest.result.size };
                  store.put(latest.result, 'previous');
                } else if (old?.previous) {
                  // Preserve the last backup if the latest is missing or damaged.
                  result.previous = { ...old.previous, stamp: stamp + ':' + old.previous.stamp.split(':').pop() };
                } else store.delete('previous');
                store.put(blob, 'archive');
                store.put(result, 'meta');
              } catch (e) { fail(e); }
            };
          } else throw Error('Invalid recovery request.');
        } catch (e) { fail(e); }
      };
    });
  }
  return async (action, previous, blob) => {
    if (action === 'read' || action === 'discard') trusted = null;
    let rotate = true;
    if (verify && action === 'save' && previous && previous !== trusted) {
      // A checksum cannot run inside an idle IndexedDB transaction. The
      // write rechecks the stamp so a concurrent save always wins safely.
      const latest = await run('read', previous);
      rotate = !!latest?.size && await verify(latest);
    }
    const result = await run(action, previous, blob, rotate);
    // Avoid rereading a large GLB on every brush stroke in the same session.
    if (action === 'save') trusted = result.stamp;
    return result;
  };
}

// The first stored ZIP entry is always project.json. Its checksum and size
// change with saved settings. Only compare within one immutable source rig.
export async function manifestMark(blob) {
  const header = new DataView(await blob.slice(0, 22).arrayBuffer());
  return header.getUint32(14, true) + '-' + header.getUint32(18, true);
}

export function bindRecovery(editor, { archive, consent, download, saveFile }) {
  const toggle = $('autoRecover'), label = $('recoveryState'), offer = $('recoveryOffer');
  const retry = $('backupNow'), buttons = [...offer.querySelectorAll('button')];
  const version = document.createElement('select');
  version.id = 'recoveryVersion';
  version.setAttribute('aria-label', 'Recovery revision');
  const help = document.createElement('p');
  help.id = 'recoveryHelp';
  help.setAttribute('role', 'status');
  help.hidden = true;
  $('recoveryDate').after(version, help);
  const saveNow = document.createElement('button');
  saveNow.id = 'saveRecoveryNow';
  saveNow.className = 'secondary';
  saveNow.type = 'button';
  saveNow.textContent = 'Save now';
  saveNow.title = 'Save pending edits in the local recovery history';
  label.after(saveNow);
  let store, info, pending, timer, epoch = 0, loading = false, generation = 0;
  let since, lastMark, shownStamp;
  const date = at => new Date(at).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'medium' });
  const size = item => item.size ? ' · ' + (item.size / 1048576).toFixed(1) + ' MiB' : '';
  function hint(text = '') {
    help.hidden = !text;
    help.textContent = text;
  }
  function render() {
    offer.hidden = !info;
    for (const button of buttons) button.disabled = loading || !!pending;
    const both = !!info?.previous;
    version.hidden = !both;
    version.disabled = loading || !!pending;
    if (info?.stamp !== shownStamp) {
      shownStamp = info?.stamp;
      hint();
      version.replaceChildren();
      if (both) {
        version.add(new Option('Latest · ' + date(info.at) + size(info), 'latest'));
        version.add(new Option('Previous · ' + date(info.previous.at) + size(info.previous), 'previous'));
      }
    }
    $('recoveryDate').textContent = both ? 'Local recovery' : info ? 'Recovery · ' + date(info.at) + size(info) : '';
    $('discardRecovery').textContent = both ? 'Discard both' : 'Discard';
    toggle.disabled = !store || loading;
    saveNow.hidden = !toggle.checked;
    saveNow.disabled = loading || !!pending;
  }
  function pause() {
    ++generation;
    clearTimeout(timer);
    since = lastMark = null;
    toggle.checked = false;
    retry.hidden = true;
    label.textContent = info ? 'Copy available in Open' : 'Off';
    render();
  }
  function failed(error) {
    pause();
    const advice = recoveryAdvice(error);
    label.textContent = advice;
    retry.hidden = false;
    if (editor.rig) editor.notify(advice);
  }
  async function connect(backend) {
    const token = ++epoch;
    store = backend;
    info = null;
    loading = true;
    pause();
    try {
      const data = await backend('info');
      if (token !== epoch) return;
      info = data;
      pause();
    } catch (error) {
      if (token === epoch) failed(error);
    } finally {
      if (token === epoch) { loading = false; render(); }
    }
  }
  function edited(delay = 1800) {
    if (!toggle.checked) return;
    clearTimeout(timer);
    // Continuous edits should not postpone recovery indefinitely. Never
    // capture in the middle of a stroke, a bake or another file operation.
    const now = Date.now();
    since ??= now;
    label.textContent = 'Edits pending';
    timer = setTimeout(write, Math.max(0, Math.min(delay, since + 15000 - now)));
  }
  // A pending auto-save normally waits while an import is busy. Before a
  // replacement starts, the old rig is still intact and safe to archive.
  const unsaved = () => toggle.checked && (since != null || !!pending);
  async function settle() {
    if (!unsaved()) return true;
    const job = generation;
    let timerId;
    const finish = async () => {
      if (pending) await pending;
      if (job === generation && since != null) await write(true);
      return job === generation && !unsaved();
    };
    try {
      return await Promise.race([finish(), new Promise(resolve => {
        timerId = setTimeout(() => resolve(false), 6000);
      })]);
    } catch { return false; }
    finally { clearTimeout(timerId); }
  }
  async function write(switching = false) {
    clearTimeout(timer);
    if (!toggle.checked || !editor.rig) return;
    if (pending || loading || editor.view.drag || editor.baking || (editor.busy && switching !== true)) {
      label.textContent = 'Waiting for editor';
      timer = setTimeout(write, 800);
      return;
    }
    since = null;
    const job = generation, rig = editor.rig, previous = info?.stamp || '', token = epoch;
    label.textContent = 'Saving…';
    pending = (async () => {
      const blob = await archive();
      const mark = await manifestMark(blob);
      if (job !== generation || rig !== editor.rig) return;
      if (mark !== lastMark) {
        const data = await store('save', previous, blob);
        if (epoch !== token) return;
        info = data;
        if (job === generation) lastMark = mark;
      }
      if (job === generation && label.textContent === 'Saving…') label.textContent = 'Saved ' + date(info.at);
      if (job !== generation && !toggle.checked) label.textContent = 'Copy available in Open';
    })();
    render();
    try { await pending; }
    catch (error) {
      if (job === generation) {
        try {
          const data = await store('info');
          if (token === epoch) info = data;
        } catch { /* Keep the prior offer. */ }
        if (job === generation) failed(error);
      }
    } finally { pending = null; render(); }
  }
  toggle.onchange = () => {
    if (!toggle.checked) return pause();
    if (!consent() || (info && !window.confirm(
      'Use local recovery for this project? Only two saves are kept. Download any recovery copies you need from Open first.')))
      return pause();
    retry.hidden = true;
    render();
    edited(0);
  };
  retry.onclick = saveFile;
  saveNow.onclick = write;
  version.onchange = () => hint();
  async function act(action) {
    if (!info || loading || pending || editor.busy) return;
    const older = version.value === 'previous' && info.previous;
    const selected = older || info;
    if (action === 'discard' && !window.confirm('Discard all local recovery copies? Your open work and downloaded files will stay unchanged.')) return;
    if (action === 'restore' && unsaved() && !window.confirm(
      'Restore this revision and discard pending edits? Cancel to let local recovery finish saving first.')) return;
    if (action === 'discard') pause();
    const original = editor.rig, token = editor.token;
    let closed = false;
    const cancel = () => { closed = true; };
    const dialog = $('importBox');
    dialog.addEventListener('close', cancel);
    loading = true;
    hint();
    render();
    try {
      if (action === 'discard') {
        await store('discard', info.stamp);
        info = null;
        pause();
        editor.status('Recovery discarded.');
      } else {
        const blob = await store('read', selected.stamp);
        if (action === 'restore') {
          if (closed || !dialog.open || editor.busy || editor.rig !== original || editor.token !== token) return;
          pause();
        }
        if (!blob?.size || (selected.size && selected.size !== blob.size)) throw Error('Recovery file is missing or incomplete.');
        const name = older ? 'SoftLab-previous.softlab' : 'SoftLab-recovery.softlab';
        if (action === 'download') download(blob, name);
        else if ($('importBox').open && !editor.busy) {
          const r = await editor.load(Object.assign(blob, { name }));
          if (r) editor.notify('Recovered a separate copy. Save project to keep it.');
          else if ($('importBox').open)
            hint(!older && info.previous ? 'Try the previous revision above. Local recovery is paused.' :
              'Local recovery is paused. Try a downloaded project backup.');
        }
      }
    } catch (error) {
      // Refreshing the stamp after a failed download must not silently
      // authorize overwriting a newer save from another tab.
      pause();
      try { info = await store('info'); } catch { /* Last known copy. */ }
      render();
      editor.status(error.message || 'Recovery copy unavailable.', true);
      if (info?.previous && !older) hint('Choose Previous to try the earlier save.');
    } finally {
      dialog.removeEventListener('close', cancel);
      loading = false;
      render();
    }
  }
  $('restoreRecovery').onclick = () => act('restore');
  $('downloadRecovery').onclick = () => act('download');
  $('discardRecovery').onclick = () => act('discard');
  $('characterApp').addEventListener('change', e => {
    if (e.target !== toggle && e.target !== version) edited();
  });
  for (const event of ['pointerup','wheel']) $('rigStage').addEventListener(event, () => edited(), { passive: true });
  for (const id of ['floorGrid','boneOverlay','compareView','editWeights','editPhysics','rigPlay'])
    $(id).addEventListener('click', () => edited());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && toggle.checked && since != null) edited(0);
  });
  render();
  return { connect, pause, edited, settle, get unsaved() { return unsaved(); }, get available() { return !!info; } };
}
