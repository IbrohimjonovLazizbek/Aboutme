import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeScrollCameraPose,
  generateParticleSelfBuffers,
  LIGHTING_PALETTES,
  PROFILE,
} from './profileAndPrompt';

test('computeScrollCameraPose zooms in, shifts center -> left -> right -> center, and rotates multi-axis monotonically', () => {
  const s0 = computeScrollCameraPose(0.0, 1.6);
  const s1 = computeScrollCameraPose(0.33, 1.6);
  const mid = computeScrollCameraPose(0.5, 1.6);
  const s2 = computeScrollCameraPose(0.67, 1.6);
  const s3 = computeScrollCameraPose(1.0, 1.6);

  assert.equal(s0.activeStage, 0);
  assert.equal(s1.activeStage, 1);
  assert.equal(s2.activeStage, 2);
  assert.equal(s3.activeStage, 3);

  assert.ok(Math.abs(s0.modelX) < 0.01);
  assert.ok(s1.modelX < -0.9);
  assert.ok(Math.abs(mid.modelX) < 0.15, `Expected gradual mid-scroll transition near center, got ${mid.modelX}`);
  assert.ok(s2.modelX > 0.9);
  assert.ok(Math.abs(s3.modelX) < 0.01);
  assert.ok(s3.modelY > s0.modelY);

  assert.ok(s1.cameraZ < s0.cameraZ, `Expected zoom-in at stage 1 (${s1.cameraZ} < ${s0.cameraZ})`);
  assert.ok(s2.cameraZ < s0.cameraZ, `Expected zoom-in at stage 2 (${s2.cameraZ} < ${s0.cameraZ})`);
  assert.ok(Math.abs(s1.rotX) > 0.25);
  assert.ok(Math.abs(s2.rotX) > 0.25);
  assert.ok(Math.abs(s2.rotZ) > 0.1);
  assert.ok(s0.rotY < s1.rotY && s1.rotY < mid.rotY && mid.rotY < s2.rotY && s2.rotY < s3.rotY);

  const phoneS1 = computeScrollCameraPose(0.33, 390 / 844);
  assert.equal(phoneS1.activeStage, 1);
  assert.ok(phoneS1.modelX < 0 && phoneS1.modelX > -0.2);
  assert.ok(phoneS1.modelY > 0.25);
});

test('generateParticleSelfBuffers emits single Neural positions buffer with finite coords and ink/vermilion colors', () => {
  const count = 900;
  const buffers = generateParticleSelfBuffers(count, LIGHTING_PALETTES['swiss-ink'], 1337);
  assert.equal(buffers.count, count);
  assert.equal(buffers.positions.length, count * 3);
  assert.equal(buffers.colors.length, count * 3);
  assert.equal(buffers.sizes.length, count);
  assert.equal(buffers.phases.length, count);
  assert.equal('bustPositions' in buffers, false);
  assert.equal('architecturePositions' in buffers, false);
  assert.equal('wavePositions' in buffers, false);

  let hasDarkInk = false;
  let hasVermilion = false;
  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const r = buffers.colors[i3];
    const g = buffers.colors[i3 + 1];
    const b = buffers.colors[i3 + 2];
    assert.ok(Number.isFinite(buffers.positions[i3]));
    assert.ok(Number.isFinite(buffers.positions[i3 + 1]));
    assert.ok(Number.isFinite(buffers.positions[i3 + 2]));
    if (r < 0.2 && g < 0.2 && b < 0.2) hasDarkInk = true;
    if (r > 0.7 && g < 0.3 && b < 0.2) hasVermilion = true;
  }
  assert.ok(hasDarkInk, 'Expected charcoal/obsidian ink particles for #f4f1ea paper');
  assert.ok(hasVermilion, 'Expected sparse Swiss Vermilion ridge accent particles');
});

test('PROFILE contains honest timeline, shipped work, C++ learning status, and zero Resume/CV or removed intro text', () => {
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
});
