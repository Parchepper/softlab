import { bindRegionSync } from './sync.js';

// A different port and capability per Blender session. No file paths travel
// from the page to the helper. Only a source opened by Blender gets a return link.
const $ = (id) => document.getElementById(id);

function sessionKey() {
  if (location.hostname !== '127.0.0.1' || location.protocol !== 'http:') return null;
  const key = location.hash.slice(1);
  try {
    if (/^[A-Za-z0-9_-]{43}$/.test(key)) {
      sessionStorage.setItem('softlab-session', key);
      history.replaceState(null, '', location.pathname);
    }
    return sessionStorage.getItem('softlab-session');
  } catch {
    return key || null;
  }
}

export function showLocalState(rig) {
  const link = rig?.blenderLink;
  const status = $('blenderState');
  status.hidden = !link;
  if (!link) {
    $('regionSync').hidden = true;
    return;
  }
  status.classList.toggle('lost', !link.online);
  status.textContent = link.online ? 'Blender connected' : 'Blender offline · Download GLB available';
}

// Kept independent of Blender and the DOM so the same transport can be tested
// directly against the bundled helper.
export function localClient(key, transport = fetch) {
  async function request(path, options = {}) {
    let response;
    try {
      response = await transport(path, {
        ...options,
        cache: 'no-store',
        mode: 'same-origin',
        // The document suppresses referrers. WebKit otherwise sends an
        // opaque origin on local POSTs. The bridge requires its own origin.
        referrerPolicy: 'same-origin',
        credentials: 'omit',
        redirect: 'error',
        headers: { ...options.headers, 'X-SoftLab-Session': key },
      });
    } catch {
      throw Error('Blender is unavailable. Reopen the editor from its SoftLab panel.');
    }
    if (!response.ok) {
      const problem = await response.json().catch(() => ({}));
      throw Error(problem.error || 'Could not reach the Blender session.');
    }
    return response;
  }

  return {
    online: true,
    async panel() {
      return (await request('/panel')).text();
    },
    async info() {
      return (await request('/session')).json();
    },
    async saveView(layout) {
      await request('/view', {
        method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: layout, keepalive: true,
      });
    },
    async saveSidebar(preferences) {
      await request('/sidebar', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(preferences), keepalive: true,
      });
    },
    async presets() {
      return (await request('/presets')).json();
    },
    async savePresets(data) {
      const response = await request('/presets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return response.json();
    },
    async source() {
      return (await request('/source.glb')).arrayBuffer();
    },
    async project() {
      return (await request('/project.softlab')).blob();
    },
    async recovery(action, stamp = '', blob) {
      const headers = { 'X-SoftLab-Revision': stamp || 'empty' };
      if (action === 'read') return (await request('/recovery.softlab', { headers })).blob();
      if (action === 'info') return (await request('/recovery')).json();
      const path = action === 'discard' ? '/recovery/discard' : '/recovery';
      const response = await request(path, {
        method: 'POST', headers: { ...headers, 'Content-Type': 'application/octet-stream' }, body: blob,
      });
      return response.json();
    },
    async regions() {
      return (await request('/regions')).json();
    },
    async saveRegions(data, encoded = JSON.stringify(data)) {
      const response = await request('/regions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: encoded,
      });
      return response.json();
    },
    async send(blob, fps, loop, sourceIndex = null) {
      const response = await request('/bake', {
        method: 'POST',
        headers: {
          'Content-Type': 'model/gltf-binary',
          'X-SoftLab-Fps': String(fps),
          'X-SoftLab-Loop': loop ? '1' : '0',
          ...(Number.isInteger(sourceIndex) ? { 'X-SoftLab-Source': String(sourceIndex) } : {}),
        },
        body: blob,
      });
      return response.json();
    },
  };
}

export function blenderSession() {
  const key = sessionKey();
  return key ? localClient(key) : null;
}

export async function openFromBlender(editor, link) {
  editor.open(true);
  editor.status('Connecting to Blender…');
  try {
    const file = await link.info();
    if (!$('importBox').open || editor.busy || editor.rig) return;
    editor.layout.connect(link, file.layout);
    if (file.sidebar) editor.clothing.connect(link, file.sidebar);
    await editor.projects.recovery.connect(link.recovery);
    await editor.presets.connect(file.presets ? link : null);
    const saved = file.regions
      ? await link.regions().catch(() => ({ warning: 'Setup unavailable. Reopen to sync regions.' }))
      : null;
    const source = file.project ? Object.assign(await link.project(), { name: file.name }) : {
      name: file.name,
      size: file.size,
      arrayBuffer: () => link.source(),
    };
    if (editor.rig || editor.busy || !$('importBox').open) return;
    const loaded = await editor.load(source, file.sample);
    if (!loaded || editor.rig !== loaded) return;
    document.title = file.name + ' · SoftLab for Blender';
    link.canApply = file.canApply === true;
    link.target = file.target;
    link.detached = !!file.detached;
    link.staged = file.staged || [];
    link.receipts = file.receipts || {};
    loaded.blenderLink = link;
    showLocalState(loaded);
    if (saved) bindRegionSync(editor, link, saved, file);
    editor.overrides.render();
    editor.playback.refreshFrames();
    if (editor.projects.recovery.available) editor.notify('A local recovery copy is available in Open.');
    const ping = async () => {
      if (editor.rig?.blenderLink !== link) {
        clearInterval(timer);
        window.removeEventListener('focus', ping);
        return;
      }
      if (document.hidden) return;
      try {
        const update = await link.info();
        link.detached = !!update.detached;
        link.staged = update.staged || [];
        link.receipts = update.receipts || {};
        link.sync?.check(update);
        link.online = true;
      } catch {
        link.online = false;
      }
      if (editor.rig?.blenderLink === link) showLocalState(editor.rig);
    };
    const timer = setInterval(ping, 15000);
    window.addEventListener('focus', ping);
  } catch (err) {
    if (!editor.rig && !editor.busy) {
      editor.open();
      editor.status(err.message, true);
    }
  }
}
