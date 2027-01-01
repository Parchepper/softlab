// One set of painted layers. Only the response, mute and preset link can
// change per clip. A layer identity survives renames, selection and undo.
import { motionSpec } from './blend-keys.js';
import { physicsSettings } from './regions.js';

const MAX = 256;
const check = v => { if (!v) throw Error('Invalid animation overrides.'); };
function material(layer) {
  check(layer && typeof layer.enabled === 'boolean');
  const data = { enabled: layer.enabled, parameters: physicsSettings(layer.parameters) };
  if (layer.switchAs !== undefined) {
    check(typeof layer.switchAs === 'string' && /^[a-z]{1,24}$/.test(layer.switchAs));
    data.switchAs = layer.switchAs;
  }
  return data;
}
function apply(layer, data) {
  layer.parameters = { ...layer.parameters, ...data.parameters };
  layer.enabled = data.enabled;
  if (data.switchAs === undefined) delete layer.switchAs;
  else layer.switchAs = data.switchAs;
  return layer;
}

export function clipId(r, motion = r.motion) {
  if (!/^clip-\d+$/.test(motion)) return null;
  const dest = r.blenderLink?.target?.clips?.[+motion.slice(5)];
  if (dest && !dest.id) return null;
  return motionSpec(r, motion)?.id || null;
}

export class ClipProfiles {
  constructor(items, saved = []) {
    this.base = new WeakMap();
    this.entries = new Map();
    this.active = null;
    check(Array.isArray(saved) && saved.length <= MAX);
    const colors = new Map(items.map(layer => [layer.color, layer]));
    for (const row of saved) {
      check(row && typeof row.id === 'string' && row.id.length <= 128 &&
        /^(?:source:\d+-[a-f0-9]{1,8}:\d+|action:[0-9a-f]{24}:-?\d+|scene:timeline)$/.test(row.id) &&
        !this.entries.has(row.id) && typeof row.enabled === 'boolean' &&
        Array.isArray(row.regions) && row.regions.length === items.length);
      const values = new WeakMap();
      for (const part of row.regions) {
        const layer = colors.get(part?.color);
        check(layer && !values.has(layer));
        values.set(layer, material(part));
      }
      this.entries.set(row.id, { enabled: row.enabled, values });
    }
    this.capture(items);
  }
  capture(items) {
    // Newly created regions start the same everywhere. Deleting and adding
    // another region in the same colour slot never reuses the old snapshot.
    for (const layer of items) {
      const value = material(layer);
      if (!this.base.has(layer)) {
        for (const profile of this.entries.values())
          if (!profile.values.has(layer)) profile.values.set(layer, value);
        this.base.set(layer, value);
      }
      (this.active?.values || this.base).set(layer, value);
    }
  }
  forId(id) {
    const entry = this.entries.get(id);
    return entry?.enabled ? entry : null;
  }
  view(items, id) {
    const profile = this.forId(id);
    if (profile === this.active) return items;
    const values = profile?.values || this.base;
    return items.map(layer => apply({ ...layer }, values.get(layer)));
  }
  activate(items, id) {
    const next = this.forId(id);
    if (this.active === next) return false;
    this.active = next;
    const values = next?.values || this.base;
    for (const layer of items) apply(layer, values.get(layer));
    return true;
  }
  edit(items, id, action, source) {
    if (!id) throw Error('Choose an identifiable animation to override.');
    const old = this.entries.get(id);
    if (action === 'reset') this.entries.delete(id);
    else if (action === 'off') {
      if (old) old.enabled = false;
    } else if (action === 'on' && old) old.enabled = true;
    else {
      check(action === 'on' || (action === 'copy' && source && source !== id));
      if (!old && this.entries.size >= MAX) throw Error('Reset an unused override first. The limit is 256.');
      const from = this.view(items, action === 'copy' ? source : null);
      const values = new WeakMap();
      items.forEach((layer, i) => values.set(layer, material(from[i])));
      this.entries.set(id, { enabled: true, values });
    }
    this.activate(items, id);
  }
  save(items) {
    return Array.from(this.entries, ([id, profile]) => ({
      id, enabled: profile.enabled,
      regions: items.map(layer => ({ color: layer.color, ...material(profile.values.get(layer)) })),
    }));
  }
}
