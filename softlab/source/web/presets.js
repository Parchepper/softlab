// A preset is a copy of the five response values. It never references a rig.
import { defaultSettings, physicsSettings, physicsSliders } from './regions.js';

const format = 'softlab-physics-presets-v1';
const browserKey = 'softlab.physics-presets.v1';
const limit = 256;
export const maxPresetBytes = 512 * 1024;
export const defaultPreset = { name: 'SoftLab default', settings: physicsSettings(defaultSettings) };

function preset(name, rigStiffness, rigDamping, rigCohesion, rigGravity, rigTravel) {
  return { name, settings: { rigStiffness, rigDamping, rigCohesion, rigGravity, rigTravel } };
}

// Values in editor units. Small facial and joint regions have short travel.
// Larger, softer areas can lag the animated pose further before settling.
export const bodyPresets = [
  preset('Cheeks',         68, 52, 76, 0.05, 0.5),
  preset('Shoulders',      74, 59, 82, 0.10, 1),
  preset('Upper arms',     39, 34, 58, 0.30, 2.5),
  preset('Pectorals',      57, 45, 74, 0.20, 2),
  preset('Chest · gentle', 37, 36, 67, 0.35, 3),
  preset('Chest · soft',   19, 23, 54, 0.55, 5.5),
  preset('Abdomen',        21, 30, 46, 0.50, 4.5),
  preset('Waist',          36, 38, 61, 0.30, 3),
  preset('Glutes',         30, 27, 68, 0.40, 4),
  preset('Thighs',         43, 32, 64, 0.30, 3),
  preset('Calves',         62, 44, 75, 0.15, 1.5),
];
// Slider values from the SoftLab promo project. Keep the anatomical source
// separate from the display name so both variants use the same rig weights.
function promo(body, ...values) {
  return { ...preset('Promo · ' + body, ...values), body };
}
export const promoPresets = [
  promo('Upper arms',   14, 15, 51, 0.20, 3.5),
  promo('Pectorals',    19, 17, 62, 0.20, 2.5),
  promo('Chest · soft', 12, 13, 62, 0.25, 2.5),
  promo('Abdomen',      16, 17, 51, 0.25, 3),
  promo('Glutes',       14, 16, 54, 0.30, 3),
  promo('Thighs',       12, 14, 47, 0.30, 4),
  promo('Calves',       22, 21, 55, 0.15, 2.5),
];
const originals = [defaultPreset, ...bodyPresets];
export const builtins = [...originals, ...promoPresets];
export const presetBody = (item) => bodyPresets.includes(item) ? item.name : item.body;
export const samePhysics = (a, b) => physicsSliders.every((id) => a[id] === b[id]);
export const named = (items, name) => items.find((item) => item.name.toLowerCase() === name.toLowerCase());

export function presetName(raw) {
  const name = typeof raw === 'string' ? raw.trim() : '';
  if (!name || name.length > 48 || /[\x00-\x1f\x7f\ud800-\udfff]/u.test(name))
    throw Error('Enter a preset name with 1 to 48 characters.');
  // Promo-Presets.json was also distributed as a custom library before 1.13.
  // Keep its names legal, including copies that artists have since edited.
  if (named(originals, name) || name.toLowerCase() === 'custom settings')
    throw Error('That name belongs to SoftLab. Choose another name.');
  return name;
}

function clean(items) {
  if (!Array.isArray(items)) throw Error('Expected a list of physics presets.');
  if (items.length > limit) throw Error('My presets can hold up to ' + limit + ' entries.');
  const seen = new Set();
  return items.map((item) => {
    const name = presetName(item?.name);
    if (seen.has(name.toLowerCase())) throw Error('Two presets have the same name.');
    seen.add(name.toLowerCase());
    const settings = physicsSettings(item.settings);
    if (Object.keys(item).length !== 2 || Object.keys(item.settings).length !== physicsSliders.length)
      throw Error('Presets can only contain a name and the five physics settings.');
    return { name, settings };
  });
}

export const presetDocument = (items) => ({ format, presets: clean(items) });

export function mergePresets(existing, doc) {
  if (doc?.format !== format || Object.keys(doc).length !== 2)
    throw Error('Choose a SoftLab preset export. Use Load setup for character weights.');
  const items = [...existing];
  let renamed = 0;
  for (const incoming of clean(doc.presets)) {
    const original = incoming.name;
    let match = named(items, original), suffix = 2;
    while (match && !samePhysics(match.settings, incoming.settings)) {
      const tail = ' (' + suffix++ + ')';
      const stem = original.slice(0, 48 - tail.length).replace(/[\ud800-\udbff]$/, '').trimEnd();
      incoming.name = stem + tail;
      match = named(items, incoming.name);
    }
    if (match) continue; // Re-importing the same backup is harmless.
    if (incoming.name !== original) ++renamed;
    items.push(incoming);
  }
  return { items: clean(items), added: items.length - existing.length, renamed };
}

export class PresetLibrary {
  constructor({ storage = null, link = null } = {}) {
    this.storage = storage;
    this.link = link;
    this.items = [];
    this.revision = 0;
  }
  get temporary() {
    return !this.storage && !this.link;
  }
  readBrowser() {
    const raw = this.storage.getItem(browserKey);
    if (raw === null) return { format, revision: 0, presets: [] };
    try {
      return JSON.parse(raw);
    } catch {
      throw Error('Cannot read the saved preset library. Existing data is protected.');
    }
  }
  async load() {
    if (this.temporary) return;
    const data = this.link ? await this.link.presets() : this.readBrowser();
    if (data?.format !== format || !Number.isSafeInteger(data.revision) || data.revision < 0)
      throw Error('Cannot read this preset library. Existing data is protected.');
    this.items = clean(data.presets);
    this.revision = data.revision;
  }
  async commit(items) {
    const next = { ...presetDocument(items), revision: this.revision + 1 };
    if (this.link) {
      const ack = await this.link.savePresets(next);
      if (ack.revision !== next.revision) throw Error('Could not confirm the preset save.');
    } else if (this.storage) {
      const current = this.readBrowser();
      if (current?.format !== format || current.revision !== this.revision)
        throw Error('Presets changed in another tab. Check My presets and try again.');
      try {
        this.storage.setItem(browserKey, JSON.stringify(next));
      } catch {
        throw Error('Browser storage is unavailable. Export your library before changing browsers.');
      }
    }
    this.items = next.presets;
    this.revision = next.revision;
  }
}
