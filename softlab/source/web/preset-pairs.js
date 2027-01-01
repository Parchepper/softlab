// Link the two existing preset libraries by anatomical source, never by
// array position. Pectorals and soft chest are intentionally distinct.
import { bodyPresets, promoPresets, samePhysics } from './presets.js';
import { targets } from './bone-paint.js';
import { physicsSliders } from './regions.js';

export const presetPairs = promoPresets.map(exaggerated => ({
  id: targets.get(exaggerated.body),
  regular: bodyPresets.find(item => item.name === exaggerated.body),
  exaggerated,
}));

// The endpoints use at most two decimal places. Interpolate integer
// hundredths directly so a given percent always produces identical JSON,
// regardless of drag direction or previous slider values.
export function blendSettings(pair, percent) {
  if (!Number.isInteger(percent) || percent < 0 || percent > 100) throw Error('Invalid preset blend.');
  return interpolateSettings(pair, percent);
}

// Between keys the solver receives the fractional value, even when two
// consecutive ticks round to the same whole number on the slider.
function interpolateSettings(pair, percent) {
  const a = pair.regular.settings, b = pair.exaggerated.settings;
  const result = {};
  for (const key of physicsSliders)
    result[key] = (Math.round(a[key] * 100) * (100 - percent) + Math.round(b[key] * 100) * percent) / 10000;
  return result;
}

// All current pairs have distinct stiffness endpoints. Verify every channel
// so an individual slider adjustment is never reported as a uniform blend.
export function blendPercent(pair, settings) {
  if (!pair) return null;
  const a = pair.regular.settings.rigStiffness, b = pair.exaggerated.settings.rigStiffness;
  const percent = Math.round((settings.rigStiffness - a) * 100 / (b - a));
  if (!(percent >= 0 && percent <= 100)) return null;
  return samePhysics(settings, blendSettings(pair, percent)) ? percent || 0 : null;
}

export function pairFor(layer) {
  // Explicit mapping (including 'none') wins over the original fill. Keep
  // promoTarget intact so the creation button still recognizes its layers.
  const id = layer.switchAs ?? layer.promoTarget;
  if (id) return presetPairs.find(pair => pair.id === id);
  // Older single-region presets had only slider values and a display name.
  const match = presetPairs.find(pair => blendPercent(pair, layer.parameters) !== null);
  if (match || bodyPresets.some(p => samePhysics(layer.parameters, p.settings))) return match;
  const name = layer.name.toLowerCase();
  return presetPairs.find(p => p.regular.name.toLowerCase() === name ||
    p.exaggerated.name.toLowerCase() === name);
}

export function pairedRegions(items) {
  const linked = [], skipped = [];
  for (const layer of items) {
    const pair = pairFor(layer);
    if (pair) linked.push({ layer, pair });
    else skipped.push(layer);
  }
  let percent = linked.length ? blendPercent(linked[0].pair, linked[0].layer.parameters) : null;
  if (percent !== null && linked.some(({ layer, pair }) => blendPercent(pair, layer.parameters) !== percent))
    percent = null;
  const mode = percent === 0 ? 'regular' : percent === 100 ? 'exaggerated' : null;
  return { linked, skipped, mode, percent };
}

// Only the effective material changes during a keyed clip. The five saved
// sliders, masks, brush undo stacks and Blender sync revision stay untouched.
export function driveBlend(regions, percent) {
  if ((regions.animated?.percent ?? null) === percent) return;
  if (percent === null) regions.animated = null;
  else {
    const cache = new Map();
    regions.animated = {
      percent,
      settings(layer) {
        const pair = pairFor(layer);
        if (!pair) return layer.parameters;
        if (!cache.has(pair)) cache.set(pair, interpolateSettings(pair, percent));
        return cache.get(pair);
      },
    };
  }
  regions.retune(true);
}
