import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_MORPH_MODES,
  computeScrollCameraPose,
  generateParticleSelfBuffers,
  LIGHTING_PALETTES,
  PROFILE,
  STAGE_DEFAULT_MODES,
} from './profileAndPrompt';

test('computeScrollCameraPose covers all 4 stages across desktop, tablet, and phone aspects', () => {
  const s0 = computeScrollCameraPose(0.05, 1.6);
  assert.equal(s0.activeStage, 0);
  assert.ok(s0.bustY < -0.6);

  const s1 = computeScrollCameraPose(0.38, 1.6);
  assert.equal(s1.activeStage, 1);
  assert.ok(s1.bustX < -0.4);

  const s2 = computeScrollCameraPose(0.62, 1.6);
  assert.equal(s2.activeStage, 2);
  assert.ok(s2.bustX > 0.4);

  const s3 = computeScrollCameraPose(0.92, 1.6);
  assert.equal(s3.activeStage, 3);
  assert.ok(Math.abs(s3.bustX) < 0.05);

  const phoneS1 = computeScrollCameraPose(0.38, 390 / 844);
  assert.equal(phoneS1.activeStage, 1);
  assert.equal(phoneS1.bustX, 0);
  assert.ok(phoneS1.bustY > 0.2);
});

test('generateParticleSelfBuffers produces finite coords and dark ink/vermilion colors for light paper', () => {
  const count = 900;
  const buffers = generateParticleSelfBuffers(count, LIGHTING_PALETTES['swiss-ink'], 1337);
  assert.equal(buffers.count, count);
  assert.equal(buffers.bustPositions.length, count * 3);
  assert.equal(buffers.neuralPositions.length, count * 3);
  assert.equal(buffers.architecturePositions.length, count * 3);
  assert.equal(buffers.wavePositions.length, count * 3);

  let hasDarkInk = false;
  let hasVermilion = false;
  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const r = buffers.colors[i3];
    const g = buffers.colors[i3 + 1];
    const b = buffers.colors[i3 + 2];
    assert.ok(Number.isFinite(buffers.bustPositions[i3]));
    assert.ok(Number.isFinite(buffers.neuralPositions[i3]));
    assert.ok(Number.isFinite(buffers.architecturePositions[i3]));
    assert.ok(Number.isFinite(buffers.wavePositions[i3]));
    if (r < 0.2 && g < 0.2 && b < 0.2) hasDarkInk = true;
    if (r > 0.7 && g < 0.3 && b < 0.2) hasVermilion = true;
  }
  assert.ok(hasDarkInk, 'Expected charcoal/obsidian ink particles for #f4f1ea paper');
  assert.ok(hasVermilion, 'Expected sparse Swiss Vermilion contour accent particles');
});

test('PROFILE contains honest timeline, shipped work, C++ learning status, and zero Resume/CV text', () => {
  assert.equal(PROFILE.timeline.length, 3);
  assert.deepEqual(
    PROFILE.timeline.map((t) => t.year),
    ['2023', '2025', '2026']
  );
  assert.equal(PROFILE.projects.length, 4);
  assert.ok(PROFILE.stackGroups[0].items.some((s) => s.includes('C++ (learning)')));

  const serialized = JSON.stringify(PROFILE);
  assert.ok(!/\bresume\b/i.test(serialized));
  assert.ok(!/\bcv\b/i.test(serialized));
  assert.ok(!serialized.includes('Lazizbek.OS'));
  assert.ok(!serialized.includes('Antigravity'));
  assert.ok(!serialized.includes('real-time 3D WebGL experiments'));

  for (const stage of [0, 1, 2, 3] as const) {
    assert.ok(ALL_MORPH_MODES.includes(STAGE_DEFAULT_MODES[stage]));
  }
});
