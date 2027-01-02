// Blender acknowledges a write only after it has reached the original rig.
// A single writer per tab and revision checks prevent stale editor overwrites.
const $ = (id) => document.getElementById(id);

export const regionLimit = 96 * 1024 * 1024;
export function regionPayload(doc, max = regionLimit) {
  const body = JSON.stringify(doc);
  // Test exact UTF-8 bytes near the cap without creating a second large
  // buffer for base64-only payloads. Three bytes per UTF-16 unit is a bound.
  if (body.length > max || (body.length * 3 > max && /[^\x00-\x7f]/.test(body) &&
      new Blob([body]).size > max))
    throw Error('Region sync exceeds 96 MiB. Save a project locally or reduce the painted masks.');
  return body;
}

export function bindRegionSync(editor, link, saved, info) {
  const regions = editor.regions;
  const row = $('regionSync');
  const button = $('syncNow');
  row.hidden = false;
  let revision = saved.revision || 0;
  let timer, poll, prior = null, reason = '';
  let dirty = false, sending = false, disposed = false, stopped = false, failed = false;
  let confirmed = info.sync?.revision || 0;
  let writing, ackError = !!info.sync?.error;
  function status(text, warning = false) {
    if (disposed) return;
    $('syncStatus').textContent = text;
    row.classList.toggle('warning', warning);
  }
  function protect(message) {
    stopped = true;
    reason = message;
    clearTimeout(timer);
    clearTimeout(poll);
    status(message, true);
    button.hidden = true;
  }
  if (saved.warning || info.detached) {
    protect(saved.warning || 'Send the character again to reconnect.');
  } else if (saved.setup) {
    try {
      regions.loadLinked(saved);
      editor.showSetup(saved.setup);
      editor.notify('Regions restored from Blender.');
    } catch (err) {
      protect('Unable to restore regions. Previous setup protected. ' + err.message);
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
      ackError = !!info.sync.error;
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
  // Share one drain across a blur, a bake and a character switch. An edit
  // made during a POST needs a second revision even if the first was slow.
  function flush() {
    clearTimeout(timer);
    if (!writing && dirty && !disposed && !stopped) {
      writing = drain().finally(() => { writing = null; });
    }
    return writing;
  }
  async function drain() {
    while (dirty && !disposed && !stopped) await send();
  }
  async function send() {
    clearTimeout(timer);
    if (!dirty || sending || disposed || stopped) return;
    sending = true;
    failed = false;
    dirty = false;
    status('Syncing regions…');
    try {
      const next = revision + 1;
      let change = regions.linkedUpdate(next, $('enableRig').checked, prior);
      let response = await link.saveRegions(change.doc, regionPayload(change.doc));
      if (stopped || disposed) { failed = true; return; }
      // Only an explicit request from the bridge can retry an uncommitted
      // patch. A stale tab, lost response or another revision never retries.
      if (response.full === true && change.doc.baseRevision === revision) {
        prior = null;
        change = regions.linkedUpdate(next, $('enableRig').checked);
        response = await link.saveRegions(change.doc, regionPayload(change.doc));
      }
      if (response.revision !== next) throw Error('Unexpected revision. Reopen the editor.');
      prior = response.maskPatches === 1 ? change.state : null;
      revision = next;
      waitForBlender();
    } catch (err) {
      prior = null;
      failed = true;
      status(err.message + ' Use Save setup to keep a backup.', true);
    } finally {
      sending = false;
    }
  }
  // Do not tear down a linked rig while another queued mask or Blender's
  // acknowledgement is outstanding. A stopped helper must not trap a user.
  const pending = () => dirty || sending || failed || ackError || confirmed < revision;
  async function settle(timeout = 5000) {
    if (!pending()) return true;
    void flush();
    const end = performance.now() + timeout;
    while (pending() && !disposed && !stopped && !failed && performance.now() < end) {
      if (!dirty && !sending && confirmed >= revision) break;
      await new Promise(resolve => setTimeout(resolve, 60));
    }
    return !pending();
  }
  function changed() {
    dirty = true;
    // A stale editor must never post to Blender. Keep tracking local edits
    // so changing characters or closing the tab still warns about them.
    if (stopped) {
      status(reason + ' Edits are local. Use Save project to keep them.', true);
      return;
    }
    status('Syncing regions…');
    clearTimeout(timer);
    timer = setTimeout(flush, 380);
  }
  function hide() {
    if (document.hidden) void flush();
  }
  function leaving(event) {
    if (pending()) {
      void flush();
      event.preventDefault();
      event.returnValue = '';
    }
  }
  button.hidden = stopped;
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
    flush, check, settle, pending,
    dispose() {
      void flush();
      disposed = true;
      prior = null;
      clearTimeout(timer);
      clearTimeout(poll);
      window.removeEventListener('blur', flush);
      window.removeEventListener('beforeunload', leaving);
      document.removeEventListener('visibilitychange', hide);
      regions.onChange = null;
      button.onclick = null;
    },
  };
  if (stopped) return;
  if (revision > confirmed) {
    status('Syncing regions…');
    waitForBlender();
  } else if (info.sync?.error) status(info.sync.error, true);
  else if (saved.setup) status('Regions restored');
  else status('Region sync ready');
}
