// One recovery slot per browser origin or Blender profile. No permission
// to resume writing a scene, and no automatic replacement of another tab.
const $ = id => document.getElementById(id);
const conflict = 'The recovery copy changed in another tab. Check it in Open.';

export function browserRecovery() {
  let opening;
  function database() {
    if (!opening) opening = new Promise((resolve, reject) => {
      const request = window.indexedDB.open('SoftLabRecovery', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('project');
      request.onsuccess = () => resolve(request.result);
      request.onerror = request.onblocked = () => reject(Error('Browser storage unavailable.'));
    });
    return opening;
  }
  async function run(action, previous, blob) {
    const db = await database();
    return new Promise((resolve, reject) => {
      let result, error;
      const edit = action === 'save' || action === 'discard';
      const tx = db.transaction('project', edit ? 'readwrite' : 'readonly');
      const store = tx.objectStore('project');
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(error || tx.error || Error('Could not access recovery storage.'));
      const meta = store.get('meta');
      meta.onsuccess = () => {
        try {
          const old = meta.result || null;
          if (action === 'info') { result = old; return; }
          if ((old?.stamp || '') !== previous) throw Error(conflict);
          if (action === 'read') {
            const read = store.get('archive');
            read.onsuccess = () => { result = read.result; };
          } else if (action === 'discard') {
            store.clear();
            result = null;
          } else {
            const at = Date.now();
            result = { at, stamp: at + '-' + Math.random().toString(36).slice(2) };
            store.put(blob, 'archive');
            store.put(result, 'meta');
          }
        } catch (e) { error = e; tx.abort(); }
      };
    });
  }
  return run;
}

export function bindRecovery(editor, { archive, consent, download, saveFile }) {
  const toggle = $('autoRecover'), label = $('recoveryState'), offer = $('recoveryOffer');
  const retry = $('backupNow'), buttons = [...offer.querySelectorAll('button')];
  let store, info, pending, timer, epoch = 0, loading = false, generation = 0;
  const date = at => new Date(at).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' });
  function render() {
    offer.hidden = !info;
    for (const button of buttons) button.disabled = loading || !!pending;
    $('recoveryDate').textContent = info ? 'Recovery copy · ' + date(info.at) : '';
    toggle.disabled = !store || loading;
  }
  function pause() {
    ++generation;
    clearTimeout(timer);
    toggle.checked = false;
    retry.hidden = true;
    label.textContent = info ? 'Copy available in Open' : 'Off';
    render();
  }
  function failed() {
    pause();
    label.textContent = 'Local copy unavailable';
    retry.hidden = false;
    if (editor.rig) editor.notify('Recovery unavailable. Use Save project for a downloaded backup.');
  }
  async function connect(backend) {
    const token = ++epoch;
    store = backend;
    loading = true;
    render();
    try {
      const data = await store('info');
      if (token !== epoch) return;
      info = data;
      pause();
    } catch {
      if (token === epoch) failed();
    } finally {
      if (token === epoch) { loading = false; render(); }
    }
  }
  function edited(delay = 1800) {
    if (!toggle.checked) return;
    clearTimeout(timer);
    label.textContent = 'Edits pending';
    timer = setTimeout(write, delay);
  }
  async function write() {
    if (!toggle.checked || !editor.rig) return;
    if (pending || editor.view.drag || editor.baking || editor.busy) return edited(800);
    const job = generation, rig = editor.rig, previous = info?.stamp || '';
    label.textContent = 'Saving…';
    pending = (async () => {
      const blob = await archive();
      if (job !== generation || rig !== editor.rig) return;
      info = await store('save', previous, blob);
      if (job === generation && label.textContent === 'Saving…') label.textContent = 'Saved ' + date(info.at);
      if (job !== generation && !toggle.checked) label.textContent = 'Copy available in Open';
    })();
    render();
    try { await pending; }
    catch {
      if (job === generation) {
        try { info = await store('info'); } catch { /* Keep the prior offer. */ }
        failed();
      }
    } finally { pending = null; render(); }
  }
  toggle.onchange = () => {
    if (!toggle.checked) return pause();
    if (!consent() || (info && !window.confirm(
      'Replace the existing local recovery copy with this project? Download the previous copy from Open to keep it.')))
      return pause();
    retry.hidden = true;
    edited(0);
  };
  retry.onclick = saveFile;
  async function act(action) {
    if (!info || loading || pending) return;
    if (action === 'discard' && !window.confirm('Discard the local recovery copy? Your open work and downloaded files will stay unchanged.')) return;
    const resume = toggle.checked;
    if (action !== 'download') pause();
    loading = true;
    render();
    try {
      if (action === 'discard') {
        await store('discard', info.stamp);
        info = null;
        pause();
        editor.status('Recovery copy discarded.');
      } else {
        const blob = await store('read', info.stamp);
        if (!blob?.size) throw Error('No recovery copy available.');
        if (action === 'download') download(blob, 'SoftLab-recovery.softlab');
        else {
          const r = await editor.load(Object.assign(blob, { name: 'SoftLab-recovery.softlab' }));
          if (r) editor.notify('Recovered a separate copy. Save project to keep it.');
          else if (resume) { toggle.checked = true; edited(); }
        }
      }
    } catch (error) {
      try { info = await store('info'); } catch { /* Last known copy. */ }
      editor.status(error.message || 'Recovery copy unavailable.', true);
    } finally { loading = false; render(); }
  }
  $('restoreRecovery').onclick = () => act('restore');
  $('downloadRecovery').onclick = () => act('download');
  $('discardRecovery').onclick = () => act('discard');
  $('characterApp').addEventListener('change', e => { if (e.target !== toggle) edited(); });
  for (const event of ['pointerup','wheel']) $('rigStage').addEventListener(event, () => edited(), { passive: true });
  for (const id of ['floorGrid','boneOverlay','compareView','editWeights','editPhysics','rigPlay'])
    $(id).addEventListener('click', () => edited());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && toggle.checked && label.textContent === 'Edits pending') edited(0);
  });
  render();
  return { connect, pause, edited, get available() { return !!info; } };
}
