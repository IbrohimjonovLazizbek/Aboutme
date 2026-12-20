export type LightingPaletteId = 'swiss-ink';

export interface LightingPalette {
  id: LightingPaletteId;
  label: string;
  warmHex: string;
  coolHex: string;
  coreHex: string;
  accentHex: string;
}

export const LIGHTING_PALETTES: Record<LightingPaletteId, LightingPalette> = {
  'swiss-ink': {
    id: 'swiss-ink',
    label: 'Swiss Ink & Vermilion',
    warmHex: '#141312',
    coolHex: '#4f4b45',
    coreHex: '#0a0a09',
    accentHex: '#d9381e',
  },
};

export interface TimelineEntry {
  year: string;
  institution: string;
  location: string;
  summary: string;
}

export interface ProjectEntry {
  index: string;
  title: string;
  summary: string;
  stack: string[];
  href: string;
  linkLabel: string;
  external?: boolean;
}

export interface StackGroup {
  label: string;
  items: string[];
}

export interface PersonalProfile {
  fullName: string;
  displayFirst: string;
  displayLast: string;
  location: string;
  eyebrow: string;
  email: string;
  telegramHandle: string;
  telegramUrl: string;
  githubHandle: string;
  githubUrl: string;
  timeline: TimelineEntry[];
  projects: ProjectEntry[];
  stackGroups: StackGroup[];
}

export const PROFILE: PersonalProfile = {
  fullName: 'Ibrohimjonov Lazizbek',
  displayFirst: 'Ibrohimjonov',
  displayLast: 'Lazizbek',
  location: 'Tashkent, Uzbekistan',
  eyebrow: '01 / INTRO · TASHKENT, UZBEKISTAN',
  email: 'ibrohimjonovlazizxon@gmail.com',
  telegramHandle: '@Laz11zbek',
  telegramUrl: 'https://t.me/Laz11zbek',
  githubHandle: '@IbrohimjonovLazizbek',
  githubUrl: 'https://github.com/IbrohimjonovLazizbek',
  timeline: [
    {
      year: '2023',
      institution: 'Specialized School in Fergana',
      location: 'Fergana',
      summary:
        'Started with math, algorithmic problem solving, and first projects in Python and JavaScript.',
    },
    {
      year: '2025',
      institution: 'International House Tashkent',
      location: 'Tashkent',
      summary:
        'Moved to Tashkent for exact sciences and built practical full-stack web applications.',
    },
    {
      year: '2026',
      institution: 'INHA University in Tashkent',
      location: 'Tashkent',
      summary:
        'Studying Computer Science & Engineering while shipping production web tools and learning C++.',
    },
  ],
  projects: [
    {
      index: '01',
      title: 'JEDI ERP',
      summary:
        'Study-center and tuition management platform with admin, manager, teacher, and student portals.',
      stack: ['Next.js', 'TypeScript', 'Prisma'],
      href: '/login',
      linkLabel: '/login →',
    },
    {
      index: '02',
      title: 'myclass.uz',
      summary:
        'INHA course sync, marks tracking, live deadline countdowns, and Telegram notifications.',
      stack: ['TypeScript', 'Cloudflare Workers', 'D1', 'KV'],
      href: 'https://myclass.uz',
      linkLabel: 'myclass.uz ↗',
      external: true,
    },
    {
      index: '03',
      title: 'TaskFlow',
      summary:
        'Offline-first daily task manager, focus timer, and routines tracker with cloud sync.',
      stack: ['JavaScript', 'PWA', 'Cloudflare D1'],
      href: 'https://github.com/IbrohimjonovLazizbek/WorkFlow',
      linkLabel: 'GitHub ↗',
      external: true,
    },
    {
      index: '04',
      title: 'Cartographic Globe',
      summary:
        'Daylight WebGL Earth atlas with geodesic fiber corridors running on the main jedi.uz page.',
      stack: ['Three.js', 'GLSL', 'WebGL'],
      href: '/',
      linkLabel: 'jedi.uz ←',
    },
  ],
  stackGroups: [
    {
      label: 'Languages',
      items: ['JavaScript / TypeScript', 'Python', 'SQL', 'C++ (learning)'],
    },
    {
      label: 'Web & Backend',
      items: ['Next.js', 'React', 'Cloudflare Workers / D1', 'Prisma', 'REST APIs'],
    },
    {
      label: 'Graphics & Tools',
      items: ['Three.js', 'GLSL Shaders', 'Linux', 'Docker', 'Git'],
    },
  ],
};

export interface ScrollStagePose {
  activeStage: 0 | 1 | 2 | 3;
  modelX: number;
  modelY: number;
  modelZ: number;
  rotY: number;
  rotX: number;
  rotZ: number;
  cameraZ: number;
}

interface PoseKeyframe {
  p: number;
  x: number;
  y: number;
  z: number;
  rotY: number;
  rotX: number;
  rotZ: number;
  cameraZ: number;
}

const DESKTOP_KEYFRAMES: PoseKeyframe[] = [
  { p: 0.0, x: 0.0, y: -0.22, z: 0.0, rotY: -0.3, rotX: 0.14, rotZ: 0.0, cameraZ: 4.75 },
  { p: 0.33, x: -0.92, y: 0.02, z: 0.1, rotY: 0.95, rotX: -0.34, rotZ: 0.14, cameraZ: 3.15 },
  { p: 0.67, x: 0.92, y: -0.04, z: 0.14, rotY: 2.35, rotX: 0.36, rotZ: -0.18, cameraZ: 2.95 },
  { p: 1.0, x: 0.0, y: 0.4, z: 0.0, rotY: 3.65, rotX: -0.22, rotZ: 0.06, cameraZ: 3.85 },
];

const TABLET_KEYFRAMES: PoseKeyframe[] = [
  { p: 0.0, x: 0.0, y: -0.22, z: 0.0, rotY: -0.3, rotX: 0.14, rotZ: 0.0, cameraZ: 5.05 },
  { p: 0.33, x: -0.6, y: 0.02, z: 0.08, rotY: 0.95, rotX: -0.34, rotZ: 0.14, cameraZ: 3.55 },
  { p: 0.67, x: 0.6, y: -0.04, z: 0.1, rotY: 2.35, rotX: 0.36, rotZ: -0.18, cameraZ: 3.35 },
  { p: 1.0, x: 0.0, y: 0.4, z: 0.0, rotY: 3.65, rotX: -0.22, rotZ: 0.06, cameraZ: 4.2 },
];

const PHONE_KEYFRAMES: PoseKeyframe[] = [
  { p: 0.0, x: 0.0, y: -0.14, z: 0.0, rotY: -0.3, rotX: 0.14, rotZ: 0.0, cameraZ: 5.75 },
  { p: 0.33, x: -0.18, y: 0.34, z: 0.06, rotY: 0.95, rotX: -0.34, rotZ: 0.14, cameraZ: 4.25 },
  { p: 0.67, x: 0.18, y: 0.34, z: 0.08, rotY: 2.35, rotX: 0.36, rotZ: -0.18, cameraZ: 4.05 },
  { p: 1.0, x: 0.0, y: 0.42, z: 0.0, rotY: 3.65, rotX: -0.22, rotZ: 0.06, cameraZ: 4.85 },
];

/**
 * Maps normalized scroll progress [0..1] to a slow, continuous C²-smooth pose
 * for the single Neural ink-particle model across all 4 narrative stages.
 */
export function computeScrollCameraPose(
  scrollProgress: number,
  viewportAspect = 1.6
): ScrollStagePose {
  const p = Math.max(0, Math.min(1, scrollProgress));
  const smootherstep = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

  const activeStage: 0 | 1 | 2 | 3 =
    p < 0.17 ? 0 : p < 0.5 ? 1 : p < 0.83 ? 2 : 3;

  const frames =
    viewportAspect < 0.82
      ? PHONE_KEYFRAMES
      : viewportAspect < 1.22
        ? TABLET_KEYFRAMES
        : DESKTOP_KEYFRAMES;

  let a = frames[0];
  let b = frames[frames.length - 1];
  for (let i = 0; i < frames.length - 1; i++) {
    if (p >= frames[i].p && p <= frames[i + 1].p) {
      a = frames[i];
      b = frames[i + 1];
      break;
    }
  }

  const span = Math.max(0.0001, b.p - a.p);
  const t = smootherstep(Math.max(0, Math.min(1, (p - a.p) / span)));
  const lerp = (v0: number, v1: number) => v0 + (v1 - v0) * t;

  return {
    activeStage,
    modelX: lerp(a.x, b.x),
    modelY: lerp(a.y, b.y),
    modelZ: lerp(a.z, b.z),
    rotY: lerp(a.rotY, b.rotY),
    rotX: lerp(a.rotX, b.rotX),
    rotZ: lerp(a.rotZ, b.rotZ),
    cameraZ: lerp(a.cameraZ, b.cameraZ),
  };
}

/**
 * Deterministic PRNG (Mulberry32) so 3D particle clouds are reproducible and testable.
 */
export function createSeededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface ParticleCloudBuffers {
  count: number;
  positions: Float32Array;
  colors: Float32Array;
  sizes: Float32Array;
  phases: Float32Array;
}

/**
 * Generates the single Neural split-hemisphere cortex sphere (78%) and dual tilted
 * orbital rings (22%) in Swiss charcoal ink, warm graphite, and sparse vermilion highlights.
 */
export function generateParticleSelfBuffers(
  count: number,
  palette: LightingPalette = LIGHTING_PALETTES['swiss-ink'],
  seed = 1337
): ParticleCloudBuffers {
  const rand = createSeededRandom(seed);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);

  const parseHexRGB = (hex: string): [number, number, number] => {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    return [
      ((num >> 16) & 255) / 255,
      ((num >> 8) & 255) / 255,
      (num & 255) / 255,
    ];
  };

  const [inkR, inkG, inkB] = parseHexRGB(palette.warmHex);
  const [graphR, graphG, graphB] = parseHexRGB(palette.coolHex);
  const [coreR, coreG, coreB] = parseHexRGB(palette.coreHex);
  const [accR, accG, accB] = parseHexRGB(palette.accentHex);

  const sphereEnd = Math.floor(count * 0.78);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const u = rand();
    const v = rand();
    const w = rand();
    phases[i] = rand() * Math.PI * 2;

    let highlightWeight = 0.5;
    let shadowWeight = 0.2;
    let pointSizeScale = 1.0;

    if (i < sphereEnd) {
      // Split-hemisphere cortical sphere with undulating neural ridges
      const nTheta = v * Math.PI * 2;
      const nPhi = Math.acos(2 * w - 1);
      const ridge = Math.sin(6 * nTheta) * Math.sin(5 * nPhi);
      const rBase = 1.08 + 0.16 * ridge;
      const hemisphereGap = Math.cos(nTheta) >= 0 ? 0.06 : -0.06;

      positions[i3] = rBase * Math.sin(nPhi) * Math.cos(nTheta) + hemisphereGap;
      positions[i3 + 1] = rBase * Math.cos(nPhi) * 0.92 + 0.05;
      positions[i3 + 2] = rBase * Math.sin(nPhi) * Math.sin(nTheta);

      const ridgeNorm = ridge * 0.5 + 0.5;
      const fissureProximity = Math.exp(-Math.pow(Math.cos(nTheta) / 0.18, 2));
      highlightWeight = Math.min(1, Math.max(0, 0.22 + ridgeNorm * 0.72 + fissureProximity * 0.12));
      shadowWeight = Math.min(1, Math.max(0, (1 - ridgeNorm) * 0.68));
      pointSizeScale = 0.76 + ridgeNorm * 0.42;
    } else {
      // Dual counter-tilted orbital rings around the cortex sphere
      const ringAngle = v * Math.PI * 2;
      const ringRadius = 1.55 + (w - 0.5) * 0.35;
      const tilt = i % 2 === 0 ? 0.42 : -0.36;
      const rx = Math.cos(ringAngle) * ringRadius;
      const rz = Math.sin(ringAngle) * ringRadius;

      positions[i3] = rx;
      positions[i3 + 1] = rz * Math.sin(tilt) + 0.05;
      positions[i3 + 2] = rz * Math.cos(tilt);

      const radialHighlight = 1 - Math.abs(w - 0.5) * 1.4;
      highlightWeight = Math.min(1, Math.max(0.28, 0.35 + radialHighlight * 0.58));
      shadowWeight = Math.min(1, Math.max(0.08, (1 - radialHighlight) * 0.55));
      pointSizeScale = 0.72 + radialHighlight * 0.36;
    }

    const ridgeMix = Math.min(1, Math.max(0, highlightWeight * 0.72 + (1 - shadowWeight) * 0.18));
    const depthShade = Math.min(1, Math.max(0, shadowWeight * 0.78 + (1 - ridgeMix) * 0.42));

    let rCol = coreR * (1 - depthShade) + graphR * depthShade;
    let gCol = coreG * (1 - depthShade) + graphG * depthShade;
    let bCol = coreB * (1 - depthShade) + graphB * depthShade;

    rCol = rCol * 0.65 + inkR * 0.35;
    gCol = gCol * 0.65 + inkG * 0.35;
    bCol = bCol * 0.65 + inkB * 0.35;

    // Sparse Swiss Vermilion highlights along prominent neural ridges & orbital crests (~12%)
    const isVermilionAccent = highlightWeight > 0.62 && (i % 8 === 0 || (u > 0.88 && i % 2 === 0));
    if (isVermilionAccent) {
      rCol = accR;
      gCol = accG;
      bCol = accB;
    }

    colors[i3] = Math.min(1, Math.max(0, rCol));
    colors[i3 + 1] = Math.min(1, Math.max(0, gCol));
    colors[i3 + 2] = Math.min(1, Math.max(0, bCol));

    sizes[i] = (0.76 + rand() * 0.78) * Math.max(0.55, pointSizeScale);
  }

  return {
    count,
    positions,
    colors,
    sizes,
    phases,
  };
}
