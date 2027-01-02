import assert from 'node:assert/strict';
import { readFileSync as read, readdirSync } from 'node:fs';
const load = (p) => read(new URL('../' + p, import.meta.url), 'utf8');
const shell = load('dist/index.html');
const panel = load('web/character.html');
assert.equal(shell, load('web/index.html'));
assert.ok(shell.includes('id="blenderLaunch"') && !shell.includes('id="characterApp"'));
assert.ok(!/<(?:script|iframe|object|html|body)\b/i.test(panel));
const page = shell + panel,
  js = load('dist/app.js'),
  style = load('dist/style.css');
const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
assert.equal(ids.length, new Set(ids).size);
assert.equal((page.match(/<main\b/g) || []).length, 1);
assert.ok(page.includes('SoftLab for Blender · Character Editor'));
assert.ok(page.includes('data-tool="smooth"'));
assert.ok(page.includes('data-layout="blender"'));
assert.equal(page.match(/data-switch-view/g).length, 2);
assert.ok(style.includes('[data-layout="classic"] .blenderOnly'));
assert.ok(style.includes('[data-layout="blender"] #rigTools'));
for (const id of [
  'characterApp',
  'rigScene',
  'motionTimeline', 'motionScrub', 'previewTime', 'cacheMenu', 'solverMode', 'solverStatus', 'collisionMode', 'collisionStatus', 'cacheLimit', 'cacheState', 'clearCache',
  'stepBack', 'reversePlay', 'rangeIn', 'rangeOut', 'fullRange',
  'frameNumber', 'prevFrame', 'nextFrame', 'previewFps', 'autoFps', 'fpsSource',
  'clothingToggle', 'foldClothing', 'clothingClip', 'followPanel', 'bodyFold', 'fabricFold', 'fitPanel', 'mapPanel', 'bindOptions',
  'clipOverride', 'copySource', 'copyOverride', 'resetOverride', 'clipScope', 'clipSettings',
  'guidedStart','guidedNext','guidedAdvice','guidedBack','guidedManual','guideStage','guidedPhysics',
  'sampleCape','fabricAdaptive','qualityText','useQuality','applyGarment','garmentPreset','runBenchmark','benchmarkFresh','cleanupTrial','trialResult',
  'surfaceBinding', 'sweepEnabled', 'sweepThreshold', 'surfaceDialog', 'openSurface', 'surfaceList', 'surfaceEnabled', 'surfaceStrength', 'bindSurface', 'applySurface',
  'fabricMode','fabricFriction','skinFriction','fabricDetail','fabricLayer','fabricSelf','fabricBetween','fabricGap','fabricPasses','fabricLimit','fabricStatus','fabricContactPanel',
  'contactMode', 'contactPanel', 'contactGap', 'contactLimit', 'contactStatus', 'contactNote', 'contactMap', 'contactLegend',
  'contactDisplay', 'fabricPart', 'fabricOnly', 'partOverride', 'partGap', 'gapReadout', 'loosePanel', 'clothReset', 'clothSliders',
  'clothingOverride', 'copyClothing', 'resetClothing', 'clothingMute', 'pinPanel', 'pinBrush', 'pinErase', 'pinDone', 'undoPins', 'redoPins', 'pinWarning', 'fitResults', 'verifyClothing',
  'compareView', 'holdOriginal', 'splitHandle', 'originalBadge', 'physicsBadge',
  'bakeChecks', 'bakeTarget', 'bakeTotals', 'bakeMeshes', 'copyReport', 'supportText',
  'batchTab', 'batchStart', 'batchList', 'batchResume', 'batchZip', 'batchRetry',
  'combinedTab', 'combinedOptions', 'combinedCap', 'combinedError', 'combinedBudget', 'combinedResult', 'combinedSave',
  'switchView',
  'axisNav',
  'floorGrid',
  'brushFalloff',
  'brushSymmetry',
  'symmetryRow',
  'physicsPreset', 'savePreset', 'managePresets', 'presetDialog', 'revertPreset', 'importPresets', 'exportPresets',
  'autoPaint', 'fromBones', 'refinePaint', 'boneDialog', 'boneSource', 'boneScope', 'confirmBonePaint',
  'applyExaggerated', 'promoResult', 'promoStatus', 'undoExaggerated',
  'presetSwitch', 'regularAll', 'exaggeratedAll', 'undoSwitch', 'switchAs', 'switchStatus',
  'keyTime', 'keySeconds', 'keyMode', 'addKey', 'deleteKey', 'useKeys', 'undoKey', 'keyCurve',
  'blendControl', 'presetBlend', 'blendAmount',
  'smoothStrength',
  'smoothMask',
  'guide',
  'rigHelp',
  'bakeGlb',
  'bakeCompression',
  'bakeModeHint',
  'importBox', 'sampleRig', 'sampleChoices', 'sampleLinkTip',
  'bakeToBlender',
  'importGlb',
  'saveProject', 'pickProject', 'projectFile', 'loadSetup', 'saveSetup',
  'autoRecover', 'recoveryOffer', 'restoreRecovery', 'downloadRecovery', 'discardRecovery',
  'refreshGlb', 'animationFile',
])
  assert.ok(ids.includes(id), id);
for (const file of ['editor', 'panel-folds', 'surface-ui', 'fabric-ui', 'clothing-tools', 'fit-ui', 'playback', 'override-ui', 'project-ui', 'recovery', 'compare', 'diagnostics', 'measure', 'blend-timeline', 'blender', 'layout', 'sync', 'bake-dialog', 'batch-dialog', 'rig-view', 'preset-ui', 'bone-paint-ui']) {
  const src = load('web/' + file + '.js');
  for (const m of src.matchAll(/(?:\$|click)\('([^']+)'/g))
    assert.ok(ids.includes(m[1]), file + ' needs ' + m[1]);
}
for (const obsolete of [
  'backLab',
  'labApp',
  'resumeRig',
  'exitRig',
  'softbody.wasm',
  'sb_reset',
  'Export CSV',
  'Soft block',
  'Muscle lab',
  'Back to lab',
  'Return to lab',
]) {
  assert.ok(!(page + js + style).includes(obsolete), 'Unused feature in editor build: ' + obsolete);
}
assert.deepEqual(
  readdirSync(new URL('../dist', import.meta.url)).filter((f) => f.endsWith('.wasm')).sort(),
  ['character-parallel.wasm', 'character-scalar.wasm', 'character.wasm'],
);
const assets = readdirSync(new URL('../dist', import.meta.url));
assert.deepEqual(assets.filter(f => f.endsWith('.glb')), ['Mica.glb']);
assert.deepEqual(assets.filter(f => f.endsWith('.html')), ['index.html']);
assert.ok(page.includes('<script src="app.js" defer></script>'));
console.log('PASS  Character Editor is the sole workspace and loads only the character solver');
