// One ordinary region per matched promo preset. All proposals are made at
// bind pose before the live selection, solver or Blender bridge is touched.
import { promoPresets, samePhysics, named } from './presets.js';
import { targets, proposePaint } from './bone-paint.js';
import { weldMask } from './regions.js';

export function applyExaggerated(regions, example = false) {
  const { rig, items } = regions;
  const pending = [], kept = [], missing = [];
  for (const preset of promoPresets) {
    const { body, settings } = preset;
    const target = targets.get(body);
    // Keep the original identity even after painting, muting, renaming or
    // changing every slider. A deleted layer can be generated again.
    if (items.some(layer => layer.promoTarget === target || (layer.switchAs === target && layer.count))) {
      kept.push(body);
      continue;
    }
    const result = proposePaint(rig, target);
    if (result) result.count = weldMask(rig, result.values);
    if (!result?.count) {
      missing.push(body);
      continue;
    }
    // Recognize an equivalent single-preset fill from an older setup.
    // A matching label on its own must never suppress a new preset.
    if (items.some(layer => !layer.promoTarget && layer.count === result.count &&
        samePhysics(layer.parameters, settings) && layer.values.every((w, i) => w === result.values[i]))) {
      kept.push(body);
      continue;
    }
    let name = body;
    if (named(items, name)) name = preset.name;
    for (let suffix = 2; named(items, name); suffix++) name = preset.name + ' (' + suffix + ')';
    pending.push({ name, target, settings, ...result });
  }
  const added = regions.addPainted(pending, example);
  return { added, kept, missing, results: pending };
}
