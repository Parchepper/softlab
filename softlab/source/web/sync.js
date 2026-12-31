// Blender acknowledges a write only after it has reached the original rig.
// A single writer per tab and revision checks prevent stale editor overwrites.
const $ = (id) => document.getElementById(id);

export function bindRegionSync(editor, link, saved, info) {
  const regions = editor.regions;
  const row = $('regionSync');
  const button = $('syncNow');
  row.hidden = false;
  let revision = saved.revision || 0;
  let timer, poll;
  let dirty = false, sending = false, disposed = false, stopped = false, failed = false;
  let confirmed = info.sync?.revision || 0;
  function status(text, warning = false) {
    if (disposed) return;
    $('syncStatus').textContent = text;
    row.classList.toggle('warning', warning);
  }
  function protect(message) {
    stopped = true;
    clearTimeout(timer);
    clearTimeout(poll);
    regions.onChange = null;
    status(message, true);
    button.hidden = true;
  }
  if (saved.warning || info.detached) {
    protect(saved.warning || 'Send the character again to reconnect.');
    return;
  }
  if (saved.setup) {
    try {
      regions.loadLinked(saved);
      editor.showSetup(saved.setup);
      editor.notify('Regions restored from Blender.');
    } catch (err) {
      protect('Unable to restore regions. Previous setup protected. ' + err.message);
      return;
    }
  }
  const synced = () => status('Regions synced · Save .blend');
  function check(info) {
    if (disposed || stopped) return;
    if (info.detached) {
      protect('Project changed. Send the character again.');
      return;
    }
    if (dirty || sending || failed) return;
    if (info.sync?.revision >= revision) {
      clearTimeout(poll);
      confirmed = info.sync.revision;
      if (confirmed > revision) protect('Another tab synced changes. Reopen before editing.');
      else if (info.sync.error) status(info.sync.error, true);
      else if (revision) synced();
    }
  }
  function waitForBlender() {
    clearTimeout(poll);
    if (disposed || stopped || failed || confirmed >= revision) return;
    poll = setTimeout(async () => {
      try {
        check(await link.info());
        if (!dirty && !sending) waitForBlender();
      } catch {
        status('Sync unconfirmed. Retry or use Save setup.', true);
      }
    }, 420);
  }
  async function flush() {
    clearTimeout(timer);
    if (!dirty || sending || disposed || stopped) return;
    sending = true;
    failed = false;
    dirty = false;
    status('Syncing regions…');
    try {
      const doc = regions.linkedDocument(revision + 1, $('enableRig').checked);
      const response = await link.saveRegions(doc);
      revision = response.revision;
      waitForBlender();
    } catch (err) {
      failed = true;
      status(err.message + ' Use Save setup to keep a backup.', true);
    } finally {
      sending = false;
      if (dirty) void flush();
    }
  }
  function changed() {
    dirty = true;
    status('Syncing regions…');
    clearTimeout(timer);
    timer = setTimeout(flush, 380);
  }
  function hide() {
    if (document.hidden) void flush();
  }
  function leaving(event) {
    if (dirty || sending || failed) {
      void flush();
      event.preventDefault();
      event.returnValue = '';
    }
  }
  button.hidden = false;
  button.onclick = () => {
    editor.view.finish();
    dirty = true;
    void flush();
  };
  regions.onChange = changed;
  window.addEventListener('blur', flush);
  window.addEventListener('beforeunload', leaving);
  document.addEventListener('visibilitychange', hide);
  link.sync = {
    flush, check,
    dispose() {
      void flush();
      disposed = true;
      clearTimeout(timer);
      clearTimeout(poll);
      window.removeEventListener('blur', flush);
      window.removeEventListener('beforeunload', leaving);
      document.removeEventListener('visibilitychange', hide);
      regions.onChange = null;
      button.onclick = null;
    },
  };
  if (revision > confirmed) {
    status('Syncing regions…');
    waitForBlender();
  } else if (info.sync?.error) status(info.sync.error, true);
  else if (saved.setup) status('Regions restored');
  else status('Region sync ready');
}
