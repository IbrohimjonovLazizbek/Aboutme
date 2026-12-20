export type ParticleMorphMode = 'bust' | 'neural' | 'architecture' | 'wave';

export const ALL_MORPH_MODES: ParticleMorphMode[] = [
  'bust',
  'neural',
  'architecture',
  'wave',
];

export const MORPH_MODE_LABELS: Record<ParticleMorphMode, string> = {
  bust: 'Bust',
  neural: 'Neural',
  architecture: 'Grid',
  wave: 'Wave',
};

export const STAGE_DEFAULT_MODES: Record<0 | 1 | 2 | 3, ParticleMorphMode> = {
  0: 'bust',
  1: 'neural',
  2: 'architecture',
  3: 'wave',
};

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
  introLine: string;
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
  introLine:
    'Computer Science student at INHA University in Tashkent. I build full-stack web apps and real-time 3D WebGL experiments.',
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
  bustX: number;
  bustY: number;
  bustZ: number;
  bustRotY: number;
  bustRotX: number;
  cameraZ: number;
}

/**
 * Pure choreography function mapping normalized scroll progress [0..1]
 * to the 4 keyframe stages of the MotionSites "Particle Self" video:
 * - Stage 0 (0.00 - 0.24): Centered Bust in front of "HELLO, I'M LAZIZXON"
 * - Stage 1 (0.24 - 0.50): Macro Close-Up Pan Left + Floating On-Device Memory / Bio Cards on Right
 * - Stage 2 (0.50 - 0.76): Macro Close-Up Pan Right + Purple/Lime Telemetry & Golden Time Cards on Left
 * - Stage 3 (0.76 - 1.00): "Everything around you, in one quiet place" Framed Monolith Window
 */
export function computeScrollCameraPose(
  scrollProgress: number,
  viewportAspect = 1.6
): ScrollStagePose {
  const p = Math.max(0, Math.min(1, scrollProgress));
  const smooth = (t: number) => t * t * (3 - 2 * t);

  const isPhone = viewportAspect < 0.82;
  const isTablet = viewportAspect >= 0.82 && viewportAspect < 1.22;

  const heroCamZ = isPhone ? 3.85 : isTablet ? 3.4 : 3.15;
  const heroBustY = isPhone ? -0.58 : isTablet ? -0.66 : -0.72;

  const stage1TargetX = isPhone ? 0 : isTablet ? -0.45 : -0.72;
  const stage1TargetY = isPhone ? 0.34 : isTablet ? -0.14 : -0.22;
  const stage1CamZ = isPhone ? 3.15 : isTablet ? 2.8 : 2.65;

  const stage2TargetX = isPhone ? 0 : isTablet ? 0.45 : 0.72;
  const stage2TargetY = isPhone ? 0.34 : isTablet ? -0.14 : -0.20;
  const stage2CamZ = isPhone ? 3.25 : isTablet ? 2.95 : 2.85;

  const stage3TargetY = isPhone ? 0.32 : isTablet ? -0.16 : -0.24;
  const stage3CamZ = isPhone ? 3.65 : isTablet ? 3.35 : 3.25;

  if (p < 0.25) {
    const t = smooth(Math.min(1, p / 0.25));
    return {
      activeStage: 0,
      bustX: 0 - t * (isPhone ? 0 : 0.06),
      bustY: heroBustY,
      bustZ: 0,
      bustRotY: -0.12 + t * 0.08,
      bustRotX: 0.02,
      cameraZ: heroCamZ - t * 0.10,
    };
  } else if (p < 0.5) {
    const t = smooth(Math.min(1, (p - 0.25) / 0.10));
    const startX = isPhone ? 0 : -0.06;
    const startCamZ = heroCamZ - 0.10;
    return {
      activeStage: 1,
      bustX: startX + t * (stage1TargetX - startX),
      bustY: heroBustY + t * (stage1TargetY - heroBustY),
      bustZ: t * (isPhone ? 0.0 : 0.12),
      bustRotY: -0.04 + t * 0.36,
      bustRotX: 0.02 - t * 0.04,
      cameraZ: startCamZ + t * (stage1CamZ - startCamZ),
    };
  } else if (p < 0.75) {
    const t = smooth(Math.min(1, (p - 0.5) / 0.10));
    return {
      activeStage: 2,
      bustX: stage1TargetX + t * (stage2TargetX - stage1TargetX),
      bustY: stage1TargetY + t * (stage2TargetY - stage1TargetY),
      bustZ: (isPhone ? 0.0 : 0.12) * (1 - t),
      bustRotY: 0.32 - t * 0.62,
      bustRotX: -0.02 + t * 0.04,
      cameraZ: stage1CamZ + t * (stage2CamZ - stage1CamZ),
    };
  } else {
    const t = smooth(Math.min(1, (p - 0.75) / 0.10));
    return {
      activeStage: 3,
      bustX: stage2TargetX * (1 - t),
      bustY: stage2TargetY + t * (stage3TargetY - stage2TargetY),
      bustZ: 0,
      bustRotY: -0.30 + t * 0.18,
      bustRotX: 0.02 * (1 - t),
      cameraZ: stage2CamZ + t * (stage3CamZ - stage2CamZ),
    };
  }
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
  bustPositions: Float32Array;
  neuralPositions: Float32Array;
  architecturePositions: Float32Array;
  wavePositions: Float32Array;
  colors: Float32Array;
  sizes: Float32Array;
  phases: Float32Array;
}

/**
 * Generates a high-definition anatomical 3D human bust composed of structured LiDAR voxel scanlines
 * AND analytical 3D surface-normal lighting across sculpted human facial anatomy (dorsal nose bridge,
 * pronasale nose tip, nostrils, superciliary brow arches, recessed orbital sockets, eyelids & irises,
 * cheekbones, philtrum, Cupid's bow lips, chin & jawline contour, detailed left/right ears with
 * helix/tragus/earlobe, natural hair crown, sternocleidomastoid neck muscles, and S-curved clavicles).
 */
export function generateParticleSelfBuffers(
  count: number,
  palette: LightingPalette = LIGHTING_PALETTES['swiss-ink'],
  seed = 1337
): ParticleCloudBuffers {
  const rand = createSeededRandom(seed);
  const bustPositions = new Float32Array(count * 3);
  const neuralPositions = new Float32Array(count * 3);
  const architecturePositions = new Float32Array(count * 3);
  const wavePositions = new Float32Array(count * 3);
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

  const gaussian = (x: number, mu: number, sigma: number) => {
    const d = (x - mu) / sigma;
    return Math.exp(-0.5 * d * d);
  };

  const quantize = (v: number, step: number) => Math.round(v / step) * step;

  // 1.18x larger human figure for commanding main-stage presence
  const BUST_SCALE = 1.18;
  const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

  // Smooth, realistic 3D anatomical facial relief heightfield z(nx, ny)
  // ny spans [-0.50 (chin tip) .. +0.50 (top of forehead/crown)], nx spans [-0.36 .. +0.36]
  const sampleFaceRelief = (
    nx: number,
    ny: number
  ): { z: number; highlight: number; shadow: number } => {
    const absX = Math.abs(nx);

    // 1. Masculine Superciliary Brow Bar & Eyebrow Arch (ny ~ 0.16..0.22)
    const browArchY = 0.18 + 0.024 * Math.sin(Math.min(1, absX / 0.24) * Math.PI);
    const brow =
      0.068 *
      gaussian(ny, browArchY, 0.042) *
      gaussian(absX, 0.135, 0.105);

    // 2. Recessed Orbital Eye Sockets (ny ~ 0.095, absX ~ 0.135)
    const socket =
      -0.072 *
      gaussian(ny, 0.095, 0.052) *
      gaussian(absX, 0.135, 0.072);

    // 3. Sculpted Upper & Lower Eyelid Folds + Eyeball Convexity (no cartoon rings!)
    const eyeHoriz = gaussian(absX, 0.135, 0.052);
    const upperLidY = 0.118 - 0.16 * Math.pow(absX - 0.135, 2);
    const lowerLidY = 0.072 + 0.12 * Math.pow(absX - 0.135, 2);
    const upperLid = 0.052 * gaussian(ny, upperLidY, 0.014) * eyeHoriz;
    const lowerLid = 0.038 * gaussian(ny, lowerLidY, 0.014) * eyeHoriz;
    const eyeball =
      0.044 *
      gaussian(ny, 0.095, 0.028) *
      gaussian(absX, 0.135, 0.038);

    // 4. Sculpted Human Nose Pyramid: Radix, Dorsal Bridge, Pronasale Tip, Columella & Alar Nostril Wings
    // Nose bridge runs from ny = +0.16 down to pronasale tip at ny = -0.075
    const noseT = Math.max(0, Math.min(1, (0.17 - ny) / 0.25));
    const noseSigmaX = 0.028 + noseT * 0.024;
    const noseBridge =
      (0.082 + noseT * 0.088) *
      gaussian(nx, 0, noseSigmaX) *
      gaussian(ny, 0.025, 0.11);
    const noseTip =
      0.105 *
      gaussian(nx, 0, 0.038) *
      gaussian(ny, -0.072, 0.038);
    const alarWings =
      0.072 *
      gaussian(absX, 0.058, 0.024) *
      gaussian(ny, -0.088, 0.028);
    const underNoseShadow =
      -0.048 *
      gaussian(nx, 0, 0.058) *
      gaussian(ny, -0.112, 0.018);

    // 5. Zygomatic Cheekbones & Buccal Cheek Hollows
    const cheekbone =
      0.064 *
      gaussian(ny, 0.00, 0.082) *
      gaussian(absX, 0.215, 0.085);
    const buccalHollow =
      -0.028 *
      gaussian(ny, -0.18, 0.075) *
      gaussian(absX, 0.20, 0.065);
    const nasolabial =
      -0.024 *
      gaussian(absX, 0.082 + Math.max(0, (-0.06 - ny) * 0.42), 0.020) *
      gaussian(ny, -0.16, 0.075);

    // 6. Philtrum, Cupid's Bow Upper Lip, Oral Parting Line, Full Lower Lip
    const philtrum =
      -0.020 *
      gaussian(nx, 0, 0.018) *
      gaussian(ny, -0.145, 0.026);
    const cupidsBowY = -0.185 + 0.010 * gaussian(absX, 0.028, 0.018) - 0.14 * absX * absX;
    const upperLip =
      0.074 *
      gaussian(ny, cupidsBowY, 0.022) *
      gaussian(nx, 0, 0.095);
    const mouthCleft =
      -0.052 *
      gaussian(ny, -0.218 + 0.03 * absX * absX, 0.011) *
      gaussian(nx, 0, 0.105);
    const lowerLip =
      0.070 *
      gaussian(ny, -0.252, 0.025) *
      gaussian(nx, 0, 0.085);

    // 7. Mentolabial Sulcus (Under-Lip Crease), Chiseled Chin & Mandibular Jawline
    const chinCrease =
      -0.038 *
      gaussian(ny, -0.305, 0.024) *
      gaussian(nx, 0, 0.088);
    const chinProminence =
      0.082 *
      gaussian(ny, -0.38, 0.055) *
      gaussian(nx, 0, 0.105);
    const jawlineRidge =
      0.045 *
      gaussian(ny, -0.38 + 0.56 * absX, 0.048) *
      gaussian(absX, 0.19, 0.095);

    const z =
      brow +
      socket +
      upperLid +
      lowerLid +
      eyeball +
      noseBridge +
      noseTip +
      alarWings +
      underNoseShadow +
      cheekbone +
      buccalHollow +
      nasolabial +
      philtrum +
      upperLip +
      mouthCleft +
      lowerLip +
      chinCrease +
      chinProminence +
      jawlineRidge;

    // Smooth sculptural highlight [0..1] and shadow [0..1] weights
    const highlight = Math.min(
      1,
      Math.max(
        0,
        (noseBridge + noseTip) * 5.2 +
          alarWings * 4.5 +
          (upperLid + lowerLid) * 5.0 +
          brow * 4.2 +
          (upperLip + lowerLip) * 4.6 +
          chinProminence * 3.8 +
          cheekbone * 3.2 +
          jawlineRidge * 3.0
      )
    );

    const eyeHollowMask = Math.max(0, -socket * 9.5) * (1 - Math.min(1, (upperLid + lowerLid) * 14));
    const noseSidewallMask =
      gaussian(absX, 0.048, 0.018) * gaussian(ny, 0.02, 0.095) * 0.72;
    const nostrilMask = Math.max(0, -underNoseShadow * 12.0);
    const mouthLineMask = Math.max(0, -mouthCleft * 12.0);
    const chinCreaseMask = Math.max(0, -chinCrease * 9.0) + Math.max(0, -buccalHollow * 6.0);

    const shadow = Math.min(
      1,
      eyeHollowMask + noseSidewallMask + nostrilMask + mouthLineMask + chinCreaseMask
    );

    return { z, highlight, shadow };
  };

  const headEnd = Math.floor(count * 0.62);
  const earEnd = Math.floor(count * 0.70);
  const hairEnd = Math.floor(count * 0.78);
  const neckEnd = Math.floor(count * 0.87);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const u = rand();
    const v = rand();
    const w = rand();
    phases[i] = rand() * Math.PI * 2;

    let bx = 0;
    let by = 0;
    let bz = 0;
    let highlightWeight = 0.35;
    let shadowWeight = 0.0;
    let pointSizeScale = 1.0;

    if (i < headEnd) {
      // --- ZONE 1: FIBONACCI-DISTRIBUTED ANATOMICAL HUMAN HEAD & FACE (62%) ---
      // Golden-ratio Fibonacci sampling guarantees 100% uniform, hole-free coverage across the cheeks, nose, eyes, forehead, and jaw!
      const idx = i;
      const totalHead = headEnd;
      const fibT = (idx + 0.5) / totalHead;

      // Stratify into 96 crisp horizontal scanline bands with slight organic dithering
      const rawCosLat = 1 - 2 * fibT; // +1 (crown) to -1 (chin base)
      const quantCosLat = quantize(rawCosLat, 1 / 48) + (u - 0.5) * 0.012;
      const cosLat = Math.max(-0.995, Math.min(0.995, quantCosLat));
      const sinLat = Math.sqrt(Math.max(0.01, 1 - cosLat * cosLat));

      // Golden angle wrapped cleanly into the front & side hemisphere [-0.66*PI, +0.66*PI] (85%) and back cranium (15%)
      const fibFrac = (idx * GOLDEN_ANGLE) % (Math.PI * 2);
      const normFrac = fibFrac / (Math.PI * 2); // [0..1]
      const scanAz =
        normFrac < 0.86
          ? ((normFrac / 0.86) - 0.5) * Math.PI * 1.30
          : ((normFrac - 0.86) / 0.14 - 0.5) * Math.PI * 2.0;

      // Classical Loomis Human Head Proportions (1 : 1.50 width-to-height ratio, chiseled jawline & chin)
      let rx = 0.355;
      const ry = 0.50;
      let rz = 0.42;

      // Temple narrowing above brows
      if (cosLat > 0.18 && cosLat < 0.62) {
        rx *= 1.0 - 0.065 * gaussian(cosLat, 0.36, 0.14);
      }
      // Cheekbone flare at cosLat ~ 0.0
      if (Math.abs(cosLat) < 0.18) {
        rx *= 1.0 + 0.045 * gaussian(cosLat, 0.0, 0.10);
      }
      // Chiseled mandibular taper from cheekbones down through gonial jaw corner to chin tip
      if (cosLat < -0.02) {
        const jawT = Math.min(1, (-0.02 - cosLat) / 0.98);
        // Hold width to the gonial jaw corner (jawT ~ 0.45), then taper sharply to the chin!
        const taperCurve = jawT < 0.42 ? jawT * 0.38 : 0.16 + Math.pow((jawT - 0.42) / 0.58, 1.35) * 0.54;
        rx *= 1.0 - taperCurve;
        rz *= 1.0 - Math.pow(jawT, 1.4) * 0.22;
      }

      let baseNx = rx * sinLat * Math.sin(scanAz);
      let baseNy = ry * cosLat;
      let baseNz = rz * sinLat * Math.cos(scanAz);

      // 86% crisp outer surface scanlines + 14% subtle interior support
      const isInterior = idx % 7 === 0;

      if (Math.abs(scanAz) < 1.32 && !isInterior) {
        const eps = 0.007;
        const center0 = sampleFaceRelief(baseNx, baseNy);
        const dx0 = sampleFaceRelief(baseNx + eps, baseNy);
        const dy0 = sampleFaceRelief(baseNx, baseNy + eps);

        const gradX0 = (dx0.z - center0.z) / eps;
        const gradY0 = (dy0.z - center0.z) / eps;

        // Gradient-ascent anatomical ridge flow: particles naturally migrate out of recessed creases
        // (eye hollows, nose sidewall grooves, nostrils, mouth cleft, under-lip crease) and concentrate
        // onto protruding human anatomy (nose bridge/tip/alar wings, brow arches, eyelids, lips, cheekbones, chin)
        const flowStrength = 0.024 * Math.cos(scanAz * 0.85);
        baseNx += Math.max(-0.028, Math.min(0.028, gradX0 * flowStrength));
        baseNy += Math.max(-0.028, Math.min(0.028, gradY0 * flowStrength));

        // Re-evaluate relief & analytical surface normal at the sculpted anatomical position
        const center = sampleFaceRelief(baseNx, baseNy);
        const dxSample = sampleFaceRelief(baseNx + eps, baseNy);
        const dySample = sampleFaceRelief(baseNx, baseNy + eps);

        const dzdx = (dxSample.z - center.z) / eps;
        const dzdy = (dySample.z - center.z) / eps;
        const invLen = 1 / Math.sqrt(dzdx * dzdx + dzdy * dzdy + 1);
        const normNx = (-dzdx * 0.78 + Math.sin(scanAz) * 0.22) * invLen;
        const normNy = (-dzdy * 0.78 + cosLat * 0.22) * invLen;
        const normNz = invLen;

        const keyDot = Math.max(0, normNx * 0.32 + normNy * 0.38 + normNz * 0.86);
        const atten = Math.cos(scanAz * 0.88);
        baseNz += center.z * atten;

        highlightWeight = Math.min(1, 0.18 + 0.48 * keyDot + center.highlight * 0.78);
        shadowWeight = Math.min(1, center.shadow * 1.15 + (1 - keyDot) * 0.42);
        pointSizeScale = 0.72 + highlightWeight * 0.52 - shadowWeight * 0.28;
      } else {
        highlightWeight = 0.12;
        shadowWeight = 0.68;
        pointSizeScale = 0.76;
      }

      const radialFill = isInterior ? 0.68 + 0.26 * rand() : 0.988 + 0.012 * rand();

      bx = baseNx * radialFill;
      by = 0.36 + baseNy * (isInterior ? 0.90 + 0.10 * rand() : radialFill);
      bz = baseNz * radialFill;
    } else if (i < earEnd) {
      // --- ZONE 2: PROPORTIONATE SCULPTED HUMAN EARS (LEFT & RIGHT PINNA: HELIX, ANTIHELIX, TRAGUS, CONCHA, EARLOBE) (8%) ---
      const earIdx = i - headEnd;
      const side = earIdx % 2 === 0 ? 1 : -1;
      // Position ears anatomically between brow level (y ~ 0.48) and nose base (y ~ 0.24)
      const tEar = (w - 0.5) * 2; // -1 (earlobe) to +1 (upper helix arch)
      const rEar = Math.pow(v, 0.62); // 0 (inner concha) to 1 (outer helix rim)

      const earHeight = 0.125;
      const earCenterY = 0.355;
      const earWidth =
        0.056 *
        (0.76 + 0.28 * Math.sin((tEar + 1) * 1.3)) *
        Math.sqrt(Math.max(0.15, 1 - 0.68 * tEar * tEar));

      const isHelixRim = rEar > 0.74;
      const isAntihelix = rEar > 0.42 && rEar < 0.65 && tEar > -0.42;
      const isEarlobe = tEar < -0.55;
      const isTragus = rEar < 0.36 && Math.abs(tEar + 0.1) < 0.24;

      // Attach flush to the side of the narrower human head (x ~ 0.335)
      const headSideX = 0.335 - 0.025 * Math.abs(tEar);
      const earOutwardX = headSideX + rEar * earWidth + (isHelixRim ? 0.014 : 0);

      const earZBase = -0.025 - tEar * 0.022;
      const cupZ =
        (isHelixRim ? 0.026 : isAntihelix ? 0.016 : isTragus ? 0.028 : -0.014) +
        (rEar - 0.5) * 0.038;

      bx = side * earOutwardX;
      by = quantize(earCenterY + tEar * earHeight, 0.007);
      bz = earZBase + cupZ;

      highlightWeight = isHelixRim || isEarlobe || isTragus ? 0.96 : isAntihelix ? 0.74 : 0.14;
      shadowWeight = isHelixRim || isEarlobe || isTragus ? 0.0 : isAntihelix ? 0.18 : 0.78;
      pointSizeScale = isHelixRim || isEarlobe || isTragus ? 1.16 : 0.78;
    } else if (i < hairEnd) {
      // --- ZONE 3: NATURAL SCULPTED HAIR CROWN & TEMPLE HAIRLINE (8%) ---
      const rawAz = (v - 0.5) * Math.PI * 1.48;
      const crownT = Math.pow(w, 0.68);
      const lat = 0.10 + (1 - crownT) * 0.76;
      const cosLat = Math.cos(lat);

      // Keep forehead open below cosLat = 0.64 on front face
      const isFrontForehead = Math.abs(rawAz) < 0.86 && cosLat < 0.64;
      const adjustedCosLat = isFrontForehead ? 0.64 + cosLat * 0.32 : cosLat;
      const adjustedSinLat = Math.sqrt(Math.max(0.04, 1 - adjustedCosLat * adjustedCosLat));

      const strandWave =
        Math.sin(rawAz * 16 + crownT * 7) * 0.012 +
        Math.cos(rawAz * 9 - crownT * 10) * 0.009;
      const loft = 0.014 + 0.022 * Math.sin(crownT * Math.PI) + strandWave;

      bx = (0.355 + loft) * adjustedSinLat * Math.sin(rawAz);
      by = 0.36 + (0.50 + loft) * adjustedCosLat;
      bz = (0.42 + loft) * adjustedSinLat * Math.cos(rawAz);
      highlightWeight = 0.54 + 0.25 * Math.sin(rawAz * 12 + crownT * 8);
      shadowWeight = 0.26;
    } else if (i < neckEnd) {
      // --- ZONE 4: SLENDER ANATOMICAL NECK, STERNOCLEIDOMASTOID V-MUSCLES & SUBMENTAL SHADOW (9%) ---
      // Distinctly narrower than the jawline (radX = 0.185 vs head rx = 0.355) so the chin & jaw silhouette is unmistakable!
      const rawAz = (v - 0.5) * Math.PI * 1.32;
      const scanAz = Math.round(rawAz * 52) / 52;
      const scanT = Math.round(w * 32) / 32; // 0 (clavicles) to 1 (under jaw)
      const y = -0.42 + scanT * 0.32;

      const trapFlare = Math.pow(1 - scanT, 1.75) * 0.22;
      const scmTargetAz = 0.10 + scanT * 0.72;
      const scmRidge = 0.032 * gaussian(Math.abs(scanAz), scmTargetAz, 0.15);
      const larynx = 0.024 * gaussian(scanAz, 0, 0.14) * gaussian(scanT, 0.56, 0.16);
      const sternalNotch = -0.032 * gaussian(scanAz, 0, 0.16) * gaussian(scanT, 0.08, 0.12);

      const isNeckInterior = i % 5 === 0;
      const neckFill = isNeckInterior ? 0.65 + 0.32 * rand() : 0.96 + 0.04 * rand();
      const radX = (0.185 + trapFlare + scmRidge * 0.5) * neckFill;
      const radZ = (0.195 + (1 - scanT) * 0.06 + scmRidge + larynx + sternalNotch) * neckFill;

      bx = Math.sin(scanAz) * radX;
      by = y;
      bz = Math.cos(scanAz) * radZ;

      // Strong submental shadow under the chin/jawline (scanT > 0.68) so the bright chin projects sharply forward!
      const isUnderJaw = scanT > 0.68;
      highlightWeight = isUnderJaw ? 0.08 : scmRidge > 0.016 ? 0.78 : 0.44;
      shadowWeight = isUnderJaw ? 0.88 : sternalNotch < -0.015 ? 0.74 : 0.32;
    } else {
      // --- ZONE 5: BROAD ATHLETIC SHOULDERS, S-CURVED CLAVICLES & UPPER CHEST SCANLINES (13%) ---
      const s = Math.round(((v - 0.5) * 2) * 60) / 60;
      const absS = Math.abs(s);
      const wrapAz = (w - 0.5) * Math.PI * 1.24;

      const topRidgeY = -0.38 - Math.pow(absS, 1.30) * 0.40;
      const bottomEdgeY = -1.22 + Math.pow(absS, 1.75) * 0.22;
      const verticalT = Math.pow(rand(), 0.72);
      by = quantize(topRidgeY - verticalT * (topRidgeY - bottomEdgeY), 0.016);

      const shoulderSpan = 1.22;
      bx = quantize(s * shoulderSpan, 0.016);

      const isClavicleZone =
        verticalT < 0.22 && Math.cos(wrapAz) > 0.35 && absS > 0.06 && absS < 0.72;
      const clavicleBoost = isClavicleZone ? 0.058 : 0;
      const deltoidCap = absS > 0.68 && verticalT < 0.45 ? 0.042 : 0;

      const depthRadius =
        (0.32 * (1 - 0.30 * absS * absS) + clavicleBoost + deltoidCap) *
        (0.78 + 0.22 * rand());
      bz = Math.cos(wrapAz) * depthRadius;

      highlightWeight = isClavicleZone ? 0.92 : 0.50 + 0.25 * Math.max(0, Math.cos(wrapAz));
      shadowWeight = isClavicleZone ? 0.05 : 0.28;

      if (absS > 0.84 || verticalT > 0.84) {
        bx += (rand() - 0.5) * 0.08;
        by += (rand() - 0.5) * 0.08;
        bz += (rand() - 0.5) * 0.08;
      }
    }

    // Apply the 1.18x scale multiplier so the middle figure is slightly bigger and more commanding
    bustPositions[i3] = bx * BUST_SCALE;
    bustPositions[i3 + 1] = by * BUST_SCALE;
    bustPositions[i3 + 2] = bz * BUST_SCALE;

    // --- 2. NEURAL CORTEX MORPH TARGET ---
    if (i < count * 0.78) {
      const nTheta = v * Math.PI * 2;
      const nPhi = Math.acos(2 * w - 1);
      const rBase = 1.08 + 0.16 * Math.sin(6 * nTheta) * Math.sin(5 * nPhi);
      const hemisphereGap = Math.cos(nTheta) >= 0 ? 0.06 : -0.06;
      neuralPositions[i3] = rBase * Math.sin(nPhi) * Math.cos(nTheta) + hemisphereGap;
      neuralPositions[i3 + 1] = rBase * Math.cos(nPhi) * 0.92 + 0.05;
      neuralPositions[i3 + 2] = rBase * Math.sin(nPhi) * Math.sin(nTheta);
    } else {
      const ringAngle = v * Math.PI * 2;
      const ringRadius = 1.55 + (w - 0.5) * 0.35;
      const tilt = i % 2 === 0 ? 0.42 : -0.36;
      const rx = Math.cos(ringAngle) * ringRadius;
      const rz = Math.sin(ringAngle) * ringRadius;
      neuralPositions[i3] = rx;
      neuralPositions[i3 + 1] = rz * Math.sin(tilt) + 0.05;
      neuralPositions[i3 + 2] = rz * Math.cos(tilt);
    }

    // --- 3. ARCHITECTURE PAVILION MORPH TARGET ---
    const gx = ((i % 32) / 31 - 0.5) * 2.8;
    const gz = ((Math.floor(i / 32) % 28) / 27 - 0.5) * 2.4;
    const archHeight =
      Math.cos(gx * 1.5) * Math.cos(gz * 1.5) * 0.82 +
      (Math.abs(gx) < 0.55 && Math.abs(gz) < 0.55 ? 0.6 : -0.32);
    architecturePositions[i3] = quantize(gx + (u - 0.5) * 0.05, 0.045);
    architecturePositions[i3 + 1] = quantize(archHeight + (w - 0.5) * 0.28, 0.045);
    architecturePositions[i3 + 2] = quantize(gz + (v - 0.5) * 0.05, 0.045);

    // --- 4. RESONANT SIGNAL WAVE MORPH TARGET ---
    const wx = (u - 0.5) * 3.8;
    const wz = (v - 0.5) * 2.6;
    const dist = Math.sqrt(wx * wx + wz * wz);
    const wy =
      Math.sin(dist * 3.8 - w * 1.2) * 0.52 * Math.exp(-dist * 0.3) +
      Math.cos(wx * 2.2) * 0.2;
    wavePositions[i3] = wx;
    wavePositions[i3 + 1] = wy;
    wavePositions[i3 + 2] = wz;

    // --- SWISS INK & VERMILION VERTEX COLORING (FOR #f4f1ea PAPER) ---
    // Deep contours & primary anatomical ridges render in rich charcoal/obsidian ink;
    // softer outer volume fades to warm graphite; ~12% sparse contour particles carry Swiss Vermilion.
    const ridgeMix = Math.min(1, Math.max(0, highlightWeight * 0.72 + (1 - shadowWeight) * 0.18));
    const depthShade = Math.min(1, Math.max(0, shadowWeight * 0.8 + (1 - ridgeMix) * 0.45));

    let rCol = coreR * (1 - depthShade) + graphR * depthShade;
    let gCol = coreG * (1 - depthShade) + graphG * depthShade;
    let bCol = coreB * (1 - depthShade) + graphB * depthShade;

    rCol = rCol * 0.65 + inkR * 0.35;
    gCol = gCol * 0.65 + inkG * 0.35;
    bCol = bCol * 0.65 + inkB * 0.35;

    const isVermilionAccent = highlightWeight > 0.62 && (i % 8 === 0 || (u > 0.88 && i % 2 === 0));
    if (isVermilionAccent) {
      rCol = accR;
      gCol = accG;
      bCol = accB;
    }

    colors[i3] = Math.min(1, Math.max(0, rCol));
    colors[i3 + 1] = Math.min(1, Math.max(0, gCol));
    colors[i3 + 2] = Math.min(1, Math.max(0, bCol));

    sizes[i] = (0.78 + rand() * 0.92) * Math.max(0.55, pointSizeScale);
  }

  return {
    count,
    bustPositions,
    neuralPositions,
    architecturePositions,
    wavePositions,
    colors,
    sizes,
    phases,
  };
}
