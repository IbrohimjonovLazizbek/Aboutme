import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  computeScrollCameraPose,
  generateParticleSelfBuffers,
  LIGHTING_PALETTES,
  ParticleMorphMode,
} from '../utils/profileAndPrompt';

interface ParticleSelfCanvasProps {
  scrollProgressRef: React.RefObject<number>;
  activeMode: ParticleMorphMode;
}

const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
const PARTICLE_COUNT = isMobile ? 9000 : 15000;
const POINT_SCALE = isMobile ? 16.5 : 15.0;

const MODE_WEIGHT_TARGETS: Record<ParticleMorphMode, [number, number, number, number]> = {
  bust: [1, 0, 0, 0],
  neural: [0, 1, 0, 0],
  architecture: [0, 0, 1, 0],
  wave: [0, 0, 0, 1],
};

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 aPosNeural;
  attribute vec3 aPosArch;
  attribute vec3 aPosWave;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aPhase;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uPointScale;
  uniform vec4 uWeights;
  uniform vec3 uPointer;
  uniform float uPointerStrength;
  uniform float uFlowAmp;

  varying vec3 vColor;
  varying float vDepthAlpha;

  void main() {
    vec3 pos =
      position * uWeights.x +
      aPosNeural * uWeights.y +
      aPosArch * uWeights.z +
      aPosWave * uWeights.w;

    // Gentle breathing cadence
    float breath = 1.0 + sin(uTime * 1.25) * 0.011;
    pos *= breath;

    // Preserve sharp sculpted facial contours while letting outer regions drift subtly
    float isBust = smoothstep(0.35, 0.75, uWeights.x);
    float inFace =
      step(abs(pos.x), 0.66) *
      step(-0.16, pos.y) *
      step(pos.y, 0.86) *
      step(-0.12, pos.z);
    float flowScale = mix(1.0, 0.24, isBust * inFace);
    float amp = uFlowAmp * flowScale;

    float t1 = uTime * 1.15;
    float t2 = uTime * 0.92;
    pos.x += sin(pos.y * 3.8 - t1 + aPhase) * amp;
    pos.y += cos(pos.x * 3.4 + t2 + aPhase * 0.8) * amp;
    pos.z += sin((pos.x + pos.y) * 3.2 - t1 * 0.85 + aPhase * 1.1) * amp;

    // Subtle pointer wave ripple on GPU (zero CPU loop)
    if (uPointerStrength > 0.01) {
      vec2 diff = pos.xy - uPointer.xy;
      float distSq = dot(diff, diff);
      if (distSq < 0.48) {
        float dist = sqrt(distSq);
        float falloff = exp(-distSq * 6.2) * uPointerStrength;
        float ripple = sin(dist * 13.0 - uTime * 4.2) * 0.028 * falloff;
        pos.x += (-diff.y * 0.16 + diff.x * 0.10) * falloff + ripple;
        pos.y += (diff.x * 0.16 + diff.y * 0.10) * falloff + ripple;
        pos.z += 0.07 * falloff + ripple;
      }
    }

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float depth = max(-mvPos.z, 0.8);
    gl_PointSize = clamp(uPointScale * aSize * uPixelRatio * (2.6 / depth), 1.4, 13.0);

    // Subtle ink-depth fade on back hemisphere so facial contours pop cleanly on light paper
    vColor = aColor;
    vDepthAlpha = clamp(0.55 + (pos.z + 0.45) * 0.48, 0.34, 0.96);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vDepthAlpha;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c);
    if (d > 0.5) discard;
    float edge = smoothstep(0.5, 0.22, d);
    gl_FragColor = vec4(vColor, edge * vDepthAlpha * 0.88);
  }
`;

export const ParticleSelfCanvas: React.FC<ParticleSelfCanvasProps> = ({
  scrollProgressRef,
  activeMode,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<ParticleMorphMode>(activeMode);

  useEffect(() => {
    modeRef.current = activeMode;
  }, [activeMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / Math.max(1, height), 0.1, 100);
    const initialPose = computeScrollCameraPose(
      scrollProgressRef.current,
      width / Math.max(1, height)
    );
    camera.position.set(0, -0.02, initialPose.cameraZ);
    camera.lookAt(0, -0.06, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(0xf4f1ea, 0);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const actorGroup = new THREE.Group();
    actorGroup.position.set(initialPose.bustX, initialPose.bustY, initialPose.bustZ);
    actorGroup.rotation.set(initialPose.bustRotX, initialPose.bustRotY, 0);
    scene.add(actorGroup);

    // Generate buffers ONCE on mount and upload all 4 morph targets statically to GPU
    const buffers = generateParticleSelfBuffers(
      PARTICLE_COUNT,
      LIGHTING_PALETTES['swiss-ink'],
      1337
    );

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(buffers.bustPositions, 3));
    geometry.setAttribute('aPosNeural', new THREE.BufferAttribute(buffers.neuralPositions, 3));
    geometry.setAttribute('aPosArch', new THREE.BufferAttribute(buffers.architecturePositions, 3));
    geometry.setAttribute('aPosWave', new THREE.BufferAttribute(buffers.wavePositions, 3));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(buffers.colors, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(buffers.sizes, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(buffers.phases, 1));

    const startW = MODE_WEIGHT_TARGETS[modeRef.current];
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
        uPointScale: { value: POINT_SCALE },
        uWeights: { value: new THREE.Vector4(startW[0], startW[1], startW[2], startW[3]) },
        uPointer: { value: new THREE.Vector3(0, 0, 0.35) },
        uPointerStrength: { value: 0 },
        uFlowAmp: { value: 0.016 },
      },
    });

    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    actorGroup.add(points);

    renderer.compile(scene, camera);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let targetPointerX = 0;
    let targetPointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;
    let pointerActive = false;
    let pointerStrength = 0;

    let cachedRect = { left: 0, top: 0, width, height };
    const updateCachedRect = () => {
      const r = renderer.domElement.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        cachedRect = { left: r.left, top: r.top, width: r.width, height: r.height };
      }
    };
    updateCachedRect();

    const onPointerMove = (e: PointerEvent) => {
      if (cachedRect.width === 0 || cachedRect.height === 0) return;
      targetPointerX = ((e.clientX - cachedRect.left) / cachedRect.width) * 2 - 1;
      targetPointerY = -((e.clientY - cachedRect.top) / cachedRect.height) * 2 + 1;
      pointerActive = true;
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    const onResize = () => {
      if (!container) return;
      const newW = container.clientWidth || window.innerWidth;
      const newH = container.clientHeight || window.innerHeight;
      const nextDpr = Math.min(window.devicePixelRatio || 1, 1.75);
      camera.aspect = newW / Math.max(1, newH);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(newW, newH);
      material.uniforms.uPixelRatio.value = nextDpr;
      updateCachedRect();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    let frameId = 0;
    let isDisposed = false;
    let isPaused = document.hidden;
    const clock = new THREE.Clock();
    let elapsed = 0;

    const uWeights = material.uniforms.uWeights.value as THREE.Vector4;
    const uPointer = material.uniforms.uPointer.value as THREE.Vector3;

    const renderFrame = () => {
      if (isDisposed || isPaused) return;
      const dt = Math.min(clock.getDelta(), 0.08);
      elapsed += prefersReducedMotion ? dt * 0.15 : dt;

      const mode = modeRef.current;
      const targetW = MODE_WEIGHT_TARGETS[mode];
      const morphRate = prefersReducedMotion ? 18 : 4.2;
      const wk = 1 - Math.exp(-morphRate * dt);
      uWeights.x += (targetW[0] - uWeights.x) * wk;
      uWeights.y += (targetW[1] - uWeights.y) * wk;
      uWeights.z += (targetW[2] - uWeights.z) * wk;
      uWeights.w += (targetW[3] - uWeights.w) * wk;

      const pose = computeScrollCameraPose(scrollProgressRef.current, camera.aspect);

      if (!pointerActive) {
        targetPointerX = Math.sin(elapsed * 0.7) * 0.14;
        targetPointerY = Math.cos(elapsed * 0.52) * 0.08;
      }
      smoothPointerX = THREE.MathUtils.damp(smoothPointerX, targetPointerX, 4.2, dt);
      smoothPointerY = THREE.MathUtils.damp(smoothPointerY, targetPointerY, 4.2, dt);
      pointerStrength = THREE.MathUtils.damp(
        pointerStrength,
        pointerActive && !prefersReducedMotion ? 1 : 0,
        5.0,
        dt
      );

      uPointer.set(
        smoothPointerX * 1.25 - actorGroup.position.x,
        smoothPointerY * 1.05 - actorGroup.position.y,
        0.35
      );
      material.uniforms.uTime.value = elapsed;
      material.uniforms.uPointerStrength.value = pointerStrength;
      material.uniforms.uFlowAmp.value = mode === 'bust' ? 0.015 : 0.024;

      const poseDamp = 5.4;
      actorGroup.position.x = THREE.MathUtils.damp(actorGroup.position.x, pose.bustX, poseDamp, dt);
      actorGroup.position.y = THREE.MathUtils.damp(
        actorGroup.position.y,
        pose.bustY + (prefersReducedMotion ? 0 : Math.sin(elapsed * 1.15) * 0.018),
        poseDamp,
        dt
      );
      actorGroup.position.z = THREE.MathUtils.damp(actorGroup.position.z, pose.bustZ, poseDamp, dt);

      const spinOffset = mode === 'bust' ? 0 : prefersReducedMotion ? 0 : elapsed * 0.14;
      const desiredRotY = pose.bustRotY + smoothPointerX * 0.16 + spinOffset;
      const desiredRotX = pose.bustRotX - smoothPointerY * 0.08;

      actorGroup.rotation.y = THREE.MathUtils.damp(actorGroup.rotation.y, desiredRotY, poseDamp, dt);
      actorGroup.rotation.x = THREE.MathUtils.damp(actorGroup.rotation.x, desiredRotX, poseDamp, dt);

      camera.position.z = THREE.MathUtils.damp(camera.position.z, pose.cameraZ, poseDamp, dt);

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(renderFrame);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        isPaused = true;
        cancelAnimationFrame(frameId);
      } else {
        isPaused = false;
        clock.getDelta();
        frameId = requestAnimationFrame(renderFrame);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (!isPaused) {
      frameId = requestAnimationFrame(renderFrame);
    }

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);

      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [scrollProgressRef]);

  return (
    <div
      ref={mountRef}
      data-testid="particle-self-canvas"
      aria-label="Interactive 3D Ink Particle Portrait"
      className="h-full w-full touch-pan-y"
    />
  );
};
