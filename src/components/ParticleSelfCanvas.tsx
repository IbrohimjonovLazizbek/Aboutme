import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  computeScrollCameraPose,
  generateParticleSelfBuffers,
  LIGHTING_PALETTES,
} from '../utils/profileAndPrompt';

interface ParticleSelfCanvasProps {
  scrollProgressRef: React.RefObject<number>;
}

const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
const PARTICLE_COUNT = isMobile ? 5500 : 9500;
const POINT_SCALE = isMobile ? 12.0 : 11.5;

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aPhase;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uPointScale;
  uniform float uCameraZ;
  uniform vec3 uPointer;
  uniform float uPointerStrength;
  uniform float uFlowAmp;

  varying vec3 vColor;
  varying float vDepthAlpha;

  void main() {
    vec3 pos = position;

    // Gentle breathing cadence
    pos *= 1.0 + sin(uTime * 1.1) * 0.01;

    // Subtle organic wave drift on GPU
    float t1 = uTime * 1.05;
    float t2 = uTime * 0.85;
    pos.x += sin(pos.y * 3.4 - t1 + aPhase) * uFlowAmp;
    pos.y += cos(pos.x * 3.1 + t2 + aPhase * 0.8) * uFlowAmp;
    pos.z += sin((pos.x + pos.y) * 2.9 - t1 * 0.8 + aPhase * 1.1) * uFlowAmp;

    // Subtle pointer wave ripple on GPU (zero CPU loop)
    if (uPointerStrength > 0.01) {
      vec2 diff = pos.xy - uPointer.xy;
      float distSq = dot(diff, diff);
      if (distSq < 0.56) {
        float dist = sqrt(distSq);
        float falloff = exp(-distSq * 5.6) * uPointerStrength;
        float ripple = sin(dist * 12.0 - uTime * 3.8) * 0.025 * falloff;
        pos.x += (-diff.y * 0.14 + diff.x * 0.09) * falloff + ripple;
        pos.y += (diff.x * 0.14 + diff.y * 0.09) * falloff + ripple;
        pos.z += 0.06 * falloff + ripple;
      }
    }

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float depth = max(-mvPos.z, 0.8);
    gl_PointSize = clamp(uPointScale * aSize * uPixelRatio * (3.0 / depth), 1.4, 10.5);

    // View-space depth fade so the camera-facing front stays crisp ink at every rotation angle
    vColor = aColor;
    vDepthAlpha = clamp(0.46 + (mvPos.z + uCameraZ) * 0.28, 0.26, 0.94);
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
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / Math.max(1, height), 0.1, 100);
    const initialPose = computeScrollCameraPose(
      scrollProgressRef.current,
      width / Math.max(1, height)
    );
    camera.position.set(0, -0.02, initialPose.cameraZ);
    camera.lookAt(0, -0.02, 0);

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
    actorGroup.position.set(initialPose.modelX, initialPose.modelY, initialPose.modelZ);
    actorGroup.rotation.set(initialPose.rotX, initialPose.rotY, initialPose.rotZ);
    scene.add(actorGroup);

    // Generate single Neural particle buffer ONCE on mount and upload statically to GPU
    const buffers = generateParticleSelfBuffers(
      PARTICLE_COUNT,
      LIGHTING_PALETTES['swiss-ink'],
      1337
    );

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(buffers.positions, 3));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(buffers.colors, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(buffers.sizes, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(buffers.phases, 1));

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
        uCameraZ: { value: initialPose.cameraZ },
        uPointer: { value: new THREE.Vector3(0, 0, 0.35) },
        uPointerStrength: { value: 0 },
        uFlowAmp: { value: 0.017 },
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
      const nextDpr = Math.min(window.devicePixelRatio || 1, 1.5);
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

    const uPointer = material.uniforms.uPointer.value as THREE.Vector3;

    const renderFrame = () => {
      if (isDisposed || isPaused) return;
      const dt = Math.min(clock.getDelta(), 0.08);
      elapsed += prefersReducedMotion ? dt * 0.15 : dt;

      const pose = computeScrollCameraPose(scrollProgressRef.current, camera.aspect);

      if (!pointerActive) {
        targetPointerX = Math.sin(elapsed * 0.6) * 0.12;
        targetPointerY = Math.cos(elapsed * 0.45) * 0.07;
      }
      smoothPointerX = THREE.MathUtils.damp(smoothPointerX, targetPointerX, 3.8, dt);
      smoothPointerY = THREE.MathUtils.damp(smoothPointerY, targetPointerY, 3.8, dt);
      pointerStrength = THREE.MathUtils.damp(
        pointerStrength,
        pointerActive && !prefersReducedMotion ? 1 : 0,
        4.5,
        dt
      );

      uPointer.set(
        smoothPointerX * 1.25 - actorGroup.position.x,
        smoothPointerY * 1.05 - actorGroup.position.y,
        0.35
      );
      material.uniforms.uTime.value = elapsed;
      material.uniforms.uPointerStrength.value = pointerStrength;

      // Slow inertial damping for gradual side-to-side shift and angle rotation
      const posDamp = 2.0;
      const rotDamp = 1.8;
      const camDamp = 1.85;

      actorGroup.position.x = THREE.MathUtils.damp(actorGroup.position.x, pose.modelX, posDamp, dt);
      actorGroup.position.y = THREE.MathUtils.damp(
        actorGroup.position.y,
        pose.modelY + (prefersReducedMotion ? 0 : Math.sin(elapsed * 0.95) * 0.018),
        posDamp,
        dt
      );
      actorGroup.position.z = THREE.MathUtils.damp(actorGroup.position.z, pose.modelZ, posDamp, dt);

      const spinOffset = prefersReducedMotion ? 0 : elapsed * 0.08;
      const desiredRotY = pose.rotY + smoothPointerX * 0.14 + spinOffset;
      const desiredRotX = pose.rotX - smoothPointerY * 0.07;

      actorGroup.rotation.y = THREE.MathUtils.damp(actorGroup.rotation.y, desiredRotY, rotDamp, dt);
      actorGroup.rotation.x = THREE.MathUtils.damp(actorGroup.rotation.x, desiredRotX, rotDamp, dt);
      actorGroup.rotation.z = THREE.MathUtils.damp(actorGroup.rotation.z, pose.rotZ, rotDamp, dt);

      camera.position.z = THREE.MathUtils.damp(camera.position.z, pose.cameraZ, camDamp, dt);
      material.uniforms.uCameraZ.value = camera.position.z;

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
      aria-label="Interactive 3D Neural Ink Particle Field"
      className="h-full w-full touch-pan-y"
    />
  );
};
