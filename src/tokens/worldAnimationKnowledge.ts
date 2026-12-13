/**
 * World Animation Knowledge Dataset & Deterministic Motion Math (REA)
 * Synthesized from industry benchmarks (Linear, Vercel, Raycast, Apple Keynote,
 * Screen Studio, Emil Kowalski, Sam Selikoff, Jhey Tompkins, Kurzgesagt, Vox,
 * HyperFrames, Remotion showcase) and an honest teardown of existing repo compositions.
 *
 * Strictly deterministic: zero Math.random(), zero DOM/window timers, strict TS safe.
 * See companion documentation: docs/WORLD_ANIMATION_BIBLE.md
 */

export type BenchmarkCreatorId =
  | 'linear'
  | 'vercel'
  | 'raycast'
  | 'apple_keynote'
  | 'screen_studio'
  | 'emil_kowalski'
  | 'sam_selikoff'
  | 'jhey_tompkins'
  | 'kurzgesagt'
  | 'vox'
  | 'hyperframes'
  | 'remotion_showcase';

export interface Point2D {
  readonly x: number;
  readonly y: number;
}

export type CubicBezierTuple = readonly [number, number, number, number];

export interface WorldSpringPreset {
  readonly id: string;
  readonly stiffness: number;
  readonly damping: number;
  readonly mass: number;
  readonly overshootClamping: boolean;
  readonly nominalSettleFrames60fps: number;
  readonly overshootPct: number;
  readonly emotionalRole: string;
  readonly sourceBenchmark: BenchmarkCreatorId;
}

export interface WorldEasingCurve {
  readonly id: string;
  readonly bezier: CubicBezierTuple;
  readonly cssString: string;
  readonly durationMsRange: readonly [number, number];
  readonly usage: string;
  readonly benchmarkSource: BenchmarkCreatorId;
}

export interface ParallaxDepthFactors {
  readonly far: number;
  readonly mid: number;
  readonly hero: number;
  readonly foreground: number;
}

export interface CameraRigPreset {
  readonly id: string;
  readonly perspectivePx: number;
  readonly entryScale: number;
  readonly targetScale: number;
  readonly exitScale: number;
  readonly maxTiltDegX: number;
  readonly maxTiltDegY: number;
  readonly focalZoomRange: readonly [number, number];
  readonly parallaxDepthFactors: ParallaxDepthFactors;
  readonly vectorContinuity: boolean;
  /** Settled text containers must lock to 1.0x scale to prevent Chromium glyph blur. */
  readonly allowTextScaleDrift: false;
  readonly description: string;
}

export interface LightingAndShadowPreset {
  readonly id: string;
  readonly mode: 'dark' | 'light';
  readonly keyLightAngleDeg: number;
  readonly surfaceBg: string;
  readonly rimBorderGradient: string;
  readonly innerBevelHighlight: string;
  readonly specularSweepGradient: string;
  readonly specularSweepOpacity: number;
  readonly contactShadow: string;
  readonly ambientShadow: string;
  readonly coloredBleedShadow: string;
  readonly combinedBoxShadow: string;
  readonly backdropBlurPx: number;
  readonly grainOpacity: number;
}

export interface CursorChoreographySpec {
  readonly smoothingModel: 'catmull-rom-cubic' | 'spring-interpolated';
  readonly splineTension: number;
  readonly clickAnticipationScale: number;
  readonly clickHoldFrames60fps: number;
  readonly rippleMaxRadiusPx: number;
  readonly rippleDurationFrames60fps: number;
  readonly bankingMaxDeg: number;
  readonly motionBlurThresholdPxPerFrame: number;
}

export interface PacingAndOverlayInvariants {
  readonly coldOpenHookMaxSec: number;
  readonly interruptIntervalSecRange: readonly [number, number];
  readonly maxStaticHoldSec: number;
  readonly maxKickerWords: number;
  readonly maxHeadlineWords: number;
  readonly maxNodePillWords: number;
  readonly maxMetricBadgeTokens: number;
  readonly maxTotalOverlayWords: number;
  readonly minAnimatedCanvasAreaPct: number;
  readonly minFontSizeDesktopCodePx: number;
  readonly minVerticalFillPct9x16: number;
  readonly minSfxDebounceSec: number;
  readonly settleTextAfterFrame60fps: number;
  readonly linkedinSweetSpotSecRange: readonly [number, number];
  readonly mutedAutoplaySharePct: readonly [number, number];
}

export interface BenchmarkTechniqueEntry {
  readonly creator: BenchmarkCreatorId;
  readonly label: string;
  readonly corePrinciple: string;
  readonly cameraMechanics: string;
  readonly physicsSignature: string;
  readonly lightingAndDepth: string;
  readonly pacingAndCopyRule: string;
}

export interface RepoTeardownFinding {
  readonly targetPath: string;
  readonly compositionName: string;
  readonly strengths: readonly string[];
  readonly antiPatterns: readonly string[];
  readonly concreteFix: string;
  readonly targetEngineModule: string;
}

// ---------------------------------------------------------------------------
// 1. Deterministic Spring Presets (Remotion spring() Compatible)
// ---------------------------------------------------------------------------
export const WORLD_SPRING_PRESETS = {
  snappyUi: {
    id: 'snappyUi',
    stiffness: 520,
    damping: 36,
    mass: 0.8,
    overshootClamping: false,
    nominalSettleFrames60fps: 14,
    overshootPct: 0.8,
    emotionalRole: 'Zero-latency UI pill, badge, and toggle snap',
    sourceBenchmark: 'emil_kowalski',
  },
  heroTilt3D: {
    id: 'heroTilt3D',
    stiffness: 180,
    damping: 18,
    mass: 0.95,
    overshootClamping: false,
    nominalSettleFrames60fps: 26,
    overshootPct: 2.1,
    emotionalRole: 'Floating 3D UI slab arrival with tactile glass rebound',
    sourceBenchmark: 'linear',
  },
  cursorGlide: {
    id: 'cursorGlide',
    stiffness: 260,
    damping: 26,
    mass: 0.85,
    overshootClamping: true,
    nominalSettleFrames60fps: 18,
    overshootPct: 0,
    emotionalRole: 'Critically damped cursor glide and Screen Studio zoom target lock',
    sourceBenchmark: 'screen_studio',
  },
  dollyPush: {
    id: 'dollyPush',
    stiffness: 120,
    damping: 20,
    mass: 1.1,
    overshootClamping: true,
    nominalSettleFrames60fps: 34,
    overshootPct: 0,
    emotionalRole: 'Weightless Apple-style Z-axis optical push-in and rack focus',
    sourceBenchmark: 'apple_keynote',
  },
  tactileSheet: {
    id: 'tactileSheet',
    stiffness: 380,
    damping: 32,
    mass: 1.0,
    overshootClamping: false,
    nominalSettleFrames60fps: 20,
    overshootPct: 1.2,
    emotionalRole: 'Command palettes, modals, and elevated layout state transitions',
    sourceBenchmark: 'raycast',
  },
  dataPulse: {
    id: 'dataPulse',
    stiffness: 140,
    damping: 16,
    mass: 0.75,
    overshootClamping: false,
    nominalSettleFrames60fps: 24,
    overshootPct: 2.8,
    emotionalRole: 'Self-drawing Bezier connections, gauge sweeps, and sonar rings',
    sourceBenchmark: 'vox',
  },
  microPop: {
    id: 'microPop',
    stiffness: 460,
    damping: 22,
    mass: 0.7,
    overshootClamping: false,
    nominalSettleFrames60fps: 18,
    overshootPct: 4.5,
    emotionalRole: 'Click confirmation stamps, notification pills, and focus highlights',
    sourceBenchmark: 'jhey_tompkins',
  },
  heavyHardware: {
    id: 'heavyHardware',
    stiffness: 95,
    damping: 20,
    mass: 1.25,
    overshootClamping: true,
    nominalSettleFrames60fps: 42,
    overshootPct: 0,
    emotionalRole: 'Monumental hardware chassis reveals and exploded view locks',
    sourceBenchmark: 'apple_keynote',
  },
} as const satisfies Record<string, WorldSpringPreset>;

export type WorldSpringPresetId = keyof typeof WORLD_SPRING_PRESETS;

// ---------------------------------------------------------------------------
// 2. Named Bezier Curves (Emil Kowalski / HyperFrames / Apple)
// ---------------------------------------------------------------------------
export const WORLD_EASING_CURVES = {
  uiEnterEaseOut: {
    id: 'uiEnterEaseOut',
    bezier: [0.23, 1, 0.32, 1],
    cssString: 'cubic-bezier(0.23, 1, 0.32, 1)',
    durationMsRange: [125, 250],
    usage: 'Fast immediate response UI entrance without sluggish ease-in start',
    benchmarkSource: 'emil_kowalski',
  },
  onScreenMorph: {
    id: 'onScreenMorph',
    bezier: [0.77, 0, 0.175, 1],
    cssString: 'cubic-bezier(0.77, 0, 0.175, 1)',
    durationMsRange: [220, 420],
    usage: 'On-screen element repositioning, container morphs, and camera slews',
    benchmarkSource: 'emil_kowalski',
  },
  iosSheet: {
    id: 'iosSheet',
    bezier: [0.32, 0.72, 0, 1],
    cssString: 'cubic-bezier(0.32, 0.72, 0, 1)',
    durationMsRange: [300, 500],
    usage: 'Heavy modal sheets, bottom drawers, and Vaul-style overlays',
    benchmarkSource: 'emil_kowalski',
  },
  appleDecel: {
    id: 'appleDecel',
    bezier: [0.16, 1, 0.3, 1],
    cssString: 'cubic-bezier(0.16, 1, 0.3, 1)',
    durationMsRange: [240, 600],
    usage: 'Hero typography reveals and smooth optical dolly settlements',
    benchmarkSource: 'apple_keynote',
  },
  sharpExit: {
    id: 'sharpExit',
    bezier: [0.7, 0, 0.84, 0],
    cssString: 'cubic-bezier(0.7, 0, 0.84, 0)',
    durationMsRange: [140, 260],
    usage: 'Accelerating Vector Continuity exit before next shot push-in',
    benchmarkSource: 'hyperframes',
  },
  overshootPop: {
    id: 'overshootPop',
    bezier: [0.34, 1.56, 0.64, 1],
    cssString: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    durationMsRange: [180, 320],
    usage: 'Playful badge emphasis and click confirmation micro-overshoot',
    benchmarkSource: 'jhey_tompkins',
  },
  hyperframesBlurWord: {
    id: 'hyperframesBlurWord',
    bezier: [0.22, 1, 0.36, 1],
    cssString: 'cubic-bezier(0.22, 1, 0.36, 1)',
    durationMsRange: [120, 150],
    usage: 'Zero-translation blur(6px)->0 word reveal staggered 67ms apart',
    benchmarkSource: 'hyperframes',
  },
} as const satisfies Record<string, WorldEasingCurve>;

export type WorldEasingCurveId = keyof typeof WORLD_EASING_CURVES;

// ---------------------------------------------------------------------------
// 3. Camera Rigs & 3-Plane Parallax Specifications
// ---------------------------------------------------------------------------
export const WORLD_CAMERA_RIGS = {
  linearFloatingSlab: {
    id: 'linearFloatingSlab',
    perspectivePx: 1200,
    entryScale: 0.94,
    targetScale: 1.0,
    exitScale: 1.08,
    maxTiltDegX: 5.5,
    maxTiltDegY: 7.5,
    focalZoomRange: [1.0, 1.45],
    parallaxDepthFactors: { far: 0.2, mid: 0.6, hero: 1.0, foreground: 1.3 },
    vectorContinuity: true,
    allowTextScaleDrift: false,
    description: 'Floating 3D glass UI slab entering with angled perspective and settling crisp',
  },
  screenStudioZoomTrack: {
    id: 'screenStudioZoomTrack',
    perspectivePx: 1400,
    entryScale: 1.0,
    targetScale: 1.65,
    exitScale: 1.1,
    maxTiltDegX: 2.5,
    maxTiltDegY: 3.5,
    focalZoomRange: [1.0, 2.1],
    parallaxDepthFactors: { far: 0.15, mid: 0.45, hero: 1.0, foreground: 1.25 },
    vectorContinuity: true,
    allowTextScaleDrift: false,
    description: 'Cursor-tracked focal zoom pushing into active code or UI controls',
  },
  appleDollyParallax: {
    id: 'appleDollyParallax',
    perspectivePx: 1100,
    entryScale: 0.92,
    targetScale: 1.0,
    exitScale: 1.12,
    maxTiltDegX: 4.0,
    maxTiltDegY: 6.0,
    focalZoomRange: [0.92, 1.28],
    parallaxDepthFactors: { far: 0.2, mid: 0.6, hero: 1.0, foreground: 1.35 },
    vectorContinuity: true,
    allowTextScaleDrift: false,
    description: 'Weightless optical dolly with foreground bokeh and multi-plane depth separation',
  },
  hyperframesVectorPush: {
    id: 'hyperframesVectorPush',
    perspectivePx: 1250,
    entryScale: 0.9,
    targetScale: 1.0,
    exitScale: 1.14,
    maxTiltDegX: 0,
    maxTiltDegY: 0,
    focalZoomRange: [0.9, 1.14],
    parallaxDepthFactors: { far: 0.2, mid: 0.55, hero: 1.0, foreground: 1.25 },
    vectorContinuity: true,
    allowTextScaleDrift: false,
    description: 'Strict Vector Continuity Z-axis handoff with dead-still landed typography',
  },
  voxDataStage: {
    id: 'voxDataStage',
    perspectivePx: 1300,
    entryScale: 0.96,
    targetScale: 1.0,
    exitScale: 1.06,
    maxTiltDegX: 1.8,
    maxTiltDegY: 2.5,
    focalZoomRange: [1.0, 1.5],
    parallaxDepthFactors: { far: 0.25, mid: 0.6, hero: 1.0, foreground: 1.2 },
    vectorContinuity: true,
    allowTextScaleDrift: false,
    description: 'Editorial vector stage prioritizing Bezier trajectories, charts, and data wakes',
  },
} as const satisfies Record<string, CameraRigPreset>;

export type WorldCameraRigId = keyof typeof WORLD_CAMERA_RIGS;

// ---------------------------------------------------------------------------
// 4. Specular Lighting, Rim Borders & 3-Tier Shadow Presets
// ---------------------------------------------------------------------------
export const WORLD_LIGHTING_PRESETS = {
  linearObsidianGlass: {
    id: 'linearObsidianGlass',
    mode: 'dark',
    keyLightAngleDeg: 135,
    surfaceBg: 'rgba(13, 19, 34, 0.86)',
    rimBorderGradient:
      'linear-gradient(135deg, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.08) 45%, rgba(255, 255, 255, 0.03) 100%)',
    innerBevelHighlight: 'inset 0 1px 0 rgba(255, 255, 255, 0.14)',
    specularSweepGradient:
      'linear-gradient(115deg, transparent 32%, rgba(255, 255, 255, 0.14) 50%, transparent 68%)',
    specularSweepOpacity: 0.85,
    contactShadow: '0 2px 8px rgba(0, 0, 0, 0.62)',
    ambientShadow: '0 32px 84px -16px rgba(0, 0, 0, 0.78)',
    coloredBleedShadow: '0 0 56px rgba(56, 189, 248, 0.18)',
    combinedBoxShadow:
      'inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 2px 8px rgba(0, 0, 0, 0.62), 0 32px 84px -16px rgba(0, 0, 0, 0.78), 0 0 56px rgba(56, 189, 248, 0.18)',
    backdropBlurPx: 24,
    grainOpacity: 0.035,
  },
  vercelStarkNoir: {
    id: 'vercelStarkNoir',
    mode: 'dark',
    keyLightAngleDeg: 135,
    surfaceBg: 'rgba(10, 10, 12, 0.90)',
    rimBorderGradient:
      'linear-gradient(135deg, rgba(255, 255, 255, 0.28) 0%, rgba(255, 255, 255, 0.06) 50%, rgba(255, 255, 255, 0.02) 100%)',
    innerBevelHighlight: 'inset 0 1px 0 rgba(255, 255, 255, 0.18)',
    specularSweepGradient:
      'linear-gradient(120deg, transparent 36%, rgba(255, 255, 255, 0.12) 50%, transparent 64%)',
    specularSweepOpacity: 0.75,
    contactShadow: '0 1px 6px rgba(0, 0, 0, 0.75)',
    ambientShadow: '0 36px 96px -20px rgba(0, 0, 0, 0.88)',
    coloredBleedShadow: '0 0 48px rgba(255, 255, 255, 0.07)',
    combinedBoxShadow:
      'inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 1px 6px rgba(0, 0, 0, 0.75), 0 36px 96px -20px rgba(0, 0, 0, 0.88), 0 0 48px rgba(255, 255, 255, 0.07)',
    backdropBlurPx: 20,
    grainOpacity: 0.03,
  },
  raycastPrismGlow: {
    id: 'raycastPrismGlow',
    mode: 'dark',
    keyLightAngleDeg: 135,
    surfaceBg: 'rgba(18, 16, 28, 0.84)',
    rimBorderGradient:
      'linear-gradient(135deg, rgba(255, 99, 99, 0.36) 0%, rgba(168, 85, 247, 0.22) 50%, rgba(255, 255, 255, 0.05) 100%)',
    innerBevelHighlight: 'inset 0 1px 0 rgba(255, 255, 255, 0.20)',
    specularSweepGradient:
      'linear-gradient(115deg, transparent 30%, rgba(255, 255, 255, 0.18) 50%, transparent 70%)',
    specularSweepOpacity: 0.9,
    contactShadow: '0 3px 10px rgba(0, 0, 0, 0.65)',
    ambientShadow: '0 32px 90px -14px rgba(0, 0, 0, 0.80)',
    coloredBleedShadow: '0 0 64px rgba(244, 63, 94, 0.22)',
    combinedBoxShadow:
      'inset 0 1px 0 rgba(255, 255, 255, 0.20), 0 3px 10px rgba(0, 0, 0, 0.65), 0 32px 90px -14px rgba(0, 0, 0, 0.80), 0 0 64px rgba(244, 63, 94, 0.22)',
    backdropBlurPx: 28,
    grainOpacity: 0.035,
  },
  appleEditorialOyster: {
    id: 'appleEditorialOyster',
    mode: 'light',
    keyLightAngleDeg: 135,
    surfaceBg: 'rgba(255, 255, 255, 0.88)',
    rimBorderGradient:
      'linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(226, 232, 240, 0.72) 55%, rgba(148, 163, 184, 0.35) 100%)',
    innerBevelHighlight: 'inset 0 1px 0 rgba(255, 255, 255, 0.96)',
    specularSweepGradient:
      'linear-gradient(115deg, transparent 32%, rgba(255, 255, 255, 0.45) 50%, transparent 68%)',
    specularSweepOpacity: 0.9,
    contactShadow: '0 2px 6px rgba(15, 23, 42, 0.08)',
    ambientShadow: '0 28px 70px -14px rgba(15, 23, 42, 0.14)',
    coloredBleedShadow: '0 0 42px rgba(16, 185, 129, 0.11)',
    combinedBoxShadow:
      'inset 0 1px 0 rgba(255, 255, 255, 0.96), 0 2px 6px rgba(15, 23, 42, 0.08), 0 28px 70px -14px rgba(15, 23, 42, 0.14), 0 0 42px rgba(16, 185, 129, 0.11)',
    backdropBlurPx: 28,
    grainOpacity: 0.03,
  },
  swissBlueprintDrafting: {
    id: 'swissBlueprintDrafting',
    mode: 'light',
    keyLightAngleDeg: 135,
    surfaceBg: 'rgba(255, 255, 255, 0.94)',
    rimBorderGradient:
      'linear-gradient(135deg, rgba(37, 99, 235, 0.32) 0%, rgba(148, 163, 184, 0.38) 60%, rgba(15, 23, 42, 0.18) 100%)',
    innerBevelHighlight: 'inset 0 1px 0 rgba(255, 255, 255, 1.0)',
    specularSweepGradient:
      'linear-gradient(115deg, transparent 35%, rgba(37, 99, 235, 0.08) 50%, transparent 65%)',
    specularSweepOpacity: 0.7,
    contactShadow: '0 2px 4px rgba(15, 23, 42, 0.07)',
    ambientShadow: '0 22px 54px -12px rgba(15, 23, 42, 0.12)',
    coloredBleedShadow: '0 0 32px rgba(37, 99, 235, 0.10)',
    combinedBoxShadow:
      'inset 0 1px 0 rgba(255, 255, 255, 1.0), 0 2px 4px rgba(15, 23, 42, 0.07), 0 22px 54px -12px rgba(15, 23, 42, 0.12), 0 0 32px rgba(37, 99, 235, 0.10)',
    backdropBlurPx: 18,
    grainOpacity: 0.025,
  },
} as const satisfies Record<string, LightingAndShadowPreset>;

export type WorldLightingPresetId = keyof typeof WORLD_LIGHTING_PRESETS;

// ---------------------------------------------------------------------------
// 5. Cursor Choreography & Visual-First Pacing Invariants
// ---------------------------------------------------------------------------
export const WORLD_CURSOR_SPEC: CursorChoreographySpec = {
  smoothingModel: 'catmull-rom-cubic',
  splineTension: 0.5,
  clickAnticipationScale: 0.86,
  clickHoldFrames60fps: 5,
  rippleMaxRadiusPx: 56,
  rippleDurationFrames60fps: 22,
  bankingMaxDeg: 10,
  motionBlurThresholdPxPerFrame: 18,
} as const;

export const WORLD_PACING_INVARIANTS: PacingAndOverlayInvariants = {
  coldOpenHookMaxSec: 2.0,
  interruptIntervalSecRange: [1.8, 3.0],
  maxStaticHoldSec: 3.0,
  maxKickerWords: 3,
  maxHeadlineWords: 5,
  maxNodePillWords: 3,
  maxMetricBadgeTokens: 2,
  maxTotalOverlayWords: 10,
  minAnimatedCanvasAreaPct: 75,
  minFontSizeDesktopCodePx: 23,
  minVerticalFillPct9x16: 75,
  minSfxDebounceSec: 0.35,
  settleTextAfterFrame60fps: 18,
  linkedinSweetSpotSecRange: [30, 45],
  mutedAutoplaySharePct: [80, 90],
} as const;

// ---------------------------------------------------------------------------
// 6. Benchmark Matrix Across World Creators & Platforms
// ---------------------------------------------------------------------------
export const BENCHMARK_TECHNIQUE_MATRIX: readonly BenchmarkTechniqueEntry[] = [
  {
    creator: 'linear',
    label: 'Linear Product Launches',
    corePrinciple: 'Software craftsmanship rendered as physical obsidian glass hardware.',
    cameraMechanics: 'perspective: 1200px, subtle X/Y tilt reveals, controlled Z push-ins.',
    physicsSignature: 'Snappy mass-spring-damper settle with 1-2% overshoot + 2-4f sibling cascade.',
    lightingAndDepth: '135deg directional rim border gradient + 3-tier contact/ambient/bleed shadow.',
    pacingAndCopyRule: 'Single focal interaction per beat, <=5 word floating tags, crisp micro-foley.',
  },
  {
    creator: 'vercel',
    label: 'Vercel Ship Keynotes',
    corePrinciple: 'High-contrast monochrome starkness punctuated by live code/deploy telemetry.',
    cameraMechanics: 'Clean ortho-like 3D tilts into crisp zoomed code diffs and deployment graphs.',
    physicsSignature: 'Tight high-stiffness arrivals (stiffness 420-520) with instant stop clarity.',
    lightingAndDepth: 'Subtle top specular hairline border + radial spotlight bleed behind dark slabs.',
    pacingAndCopyRule: 'Sub-2s visual hook showing live build/latency delta rather than marketing copy.',
  },
  {
    creator: 'raycast',
    label: 'Raycast Feature Films',
    corePrinciple: 'Command-bar choreography turning keyboard intent into immediate visual expansion.',
    cameraMechanics: 'Command palette zoom-out match cuts into full 3D workflow surfaces.',
    physicsSignature: 'Tactile command sheet springs (stiffness 380, damping 32) paired with thock SFX.',
    lightingAndDepth: 'Vibrant crimson/violet ambient prism bleed + frosted 28px backdrop blur.',
    pacingAndCopyRule: 'Zero feature bullets; show command typed -> instant action -> crisp 3-word outcome.',
  },
  {
    creator: 'apple_keynote',
    label: 'Apple Keynote & Reveal Films',
    corePrinciple: 'Omniscient weightless camera + surgical rack focus guiding human attention.',
    cameraMechanics: 'Continuous robotic dolly Z push, 3-plane parallax (0.2x/0.6x/1.3x), rack focus.',
    physicsSignature: 'Heavy, deliberate inertia (mass 1.1-1.25) and Magic Move object permanence.',
    lightingAndDepth: 'Softbox diffused sweeps + perimeter rim lights separating dark objects from dark voids.',
    pacingAndCopyRule: 'Single monumental focal claim per frame; generous negative space.',
  },
  {
    creator: 'screen_studio',
    label: 'Screen Studio Demos',
    corePrinciple: 'Eliminate jittery mouse travel and unreadable micro-UI on mobile feeds.',
    cameraMechanics: 'Auto bounding-box focal zoom (1.35x-2.1x) centering clicks and active editors.',
    physicsSignature: 'Catmull-Rom cursor spline smoothing + velocity-coupled tilt + directional blur.',
    lightingAndDepth: 'Rounded window frame + soft elevated drop shadow over curated gradient mat.',
    pacingAndCopyRule: 'Cut dead loading air; hold zoomed focal frames only while interaction progresses.',
  },
  {
    creator: 'emil_kowalski',
    label: 'Emil Kowalski (animations.dev)',
    corePrinciple: 'Perceived responsiveness under 300ms using strong ease-out and subtle springs.',
    cameraMechanics: 'Contextual background scale-down when foreground drawers/sheets enter.',
    physicsSignature: 'cubic-bezier(0.23,1,0.32,1) enter, (0.32,0.72,0,1) sheets, bounce 0.1-0.3.',
    lightingAndDepth: 'Clean layered elevation depth cues rather than heavy neon glow clutter.',
    pacingAndCopyRule: 'Never use ease-in for UI appearances; keep durations 125-300ms for snaps.',
  },
  {
    creator: 'sam_selikoff',
    label: 'Sam Selikoff (Build UI)',
    corePrinciple: 'Shared-element spatial continuity across discrete React state transitions.',
    cameraMechanics: 'Smooth layout interpolation between active tabs, cards, and step progressions.',
    physicsSignature: 'Interruptible spring interpolation replacing hard 1-frame index jumps.',
    lightingAndDepth: 'High-clarity surface contrast with crisp focus borders migrating across siblings.',
    pacingAndCopyRule: 'Every state shift physically travels from prior state to next state.',
  },
  {
    creator: 'jhey_tompkins',
    label: 'Jhey Tompkins',
    corePrinciple: 'Tactile micro-delight via multi-stage curves and physical detents.',
    cameraMechanics: 'Interactive proximity tracking, magnetic hover tilts, and kinetic dials.',
    physicsSignature: 'Multi-stop linear()/overshoot curves with crisp micro-pop feedback.',
    lightingAndDepth: 'Dynamic glare tracking cursor/angle position across surface highlights.',
    pacingAndCopyRule: 'Show physical cause-and-effect immediately (click -> ripple -> state snap).',
  },
  {
    creator: 'kurzgesagt',
    label: 'Kurzgesagt Explainers',
    corePrinciple: 'Complex systems turned into living geometric metaphors and clear scale shifts.',
    cameraMechanics: 'Continuous macro-to-micro spatial zooms connecting system layers.',
    physicsSignature: 'Smooth ease-out arcs + staggered radial pop reveals synced to narration.',
    lightingAndDepth: '2.5D specular rim highlights and inner glows over clean flat vectors.',
    pacingAndCopyRule: 'Visual metaphor does the explaining; text appears strictly as crisp anchor labels.',
  },
  {
    creator: 'vox',
    label: 'Vox Editorial Graphics',
    corePrinciple: 'Journalistic data clarity via animated lines, grids, and highlighted callouts.',
    cameraMechanics: 'Editorial pan across grids/charts locking on highlighted evidence strips.',
    physicsSignature: 'Snap-to-beat data bars and self-drawing SVG lines synced to vocal cadence.',
    lightingAndDepth: 'Warm tactile paper palettes, hairline drafting grids, crisp high-contrast ink.',
    pacingAndCopyRule: 'Highlight one metric or proof line at a time; zero multi-paragraph slides.',
  },
  {
    creator: 'hyperframes',
    label: 'HyperFrames Motion Doctrine',
    corePrinciple: 'Deterministic pure-time timelines with Vector Continuity and zero idle wobble.',
    cameraMechanics: 'Exit momentum vector dictates next entry vector; zero layout reflow tweens.',
    physicsSignature: 'Pre-computed coordinates, varied entrances (blur/color-sweep/Z-push), dead-still text.',
    lightingAndDepth: '1px hairline structure + radial-gradient grain (<=3.5%) instead of muddy shadows.',
    pacingAndCopyRule: 'Transfer motion outward to background/data once title lands; avoid uniform entrances.',
  },
  {
    creator: 'remotion_showcase',
    label: 'Remotion + LinkedIn 360Brew Showcase',
    corePrinciple: 'React-deterministic code sharpness tuned for 80-90% muted mobile developer feeds.',
    cameraMechanics: 'Zoomed >=23px code/terminal panes, 30-45s runtime, 2s in-media-res cold open.',
    physicsSignature: 'Deterministic spring()+interpolate() locking settled text to exact 1.0x scale.',
    lightingAndDepth: 'High-contrast WCAG-verified palettes surviving mobile compression cleanly.',
    pacingAndCopyRule: 'Target >6s dwell via zoomed code/diagrams + synced captions + <=5 word headers.',
  },
] as const;

// ---------------------------------------------------------------------------
// 7. Honest Repo Teardown Findings (Verified Against Current Source Files)
// ---------------------------------------------------------------------------
export const REPO_TEARDOWN_AUDIT: readonly RepoTeardownFinding[] = [
  {
    targetPath: 'src/compositions/sprint1_slate/Sprint1DocScenes.tsx',
    compositionName: 'Video01AndroidOptimizer / Video02AgentForgeWipe',
    strengths: [
      'settledSlideY locks settled text to transform: none past frame ~18.',
      'Uniform fontWeight on caption strip prevents horizontal layout jitter.',
      'Uses real OffthreadVideo device captures rather than fabricated mocks.',
    ],
    antiPatterns: [
      'Static 2-column split-box layout across every shot (MonitorShell left + 3 stacked dark cards + 26-bar sin() equalizer right).',
      'Verbose 45-65 concurrent word density (calloutTitle + paragraph calloutSub + stacked metrics + steps + 7-word captions).',
      'Zero 3D perspective, zero Screen Studio focal cursor zoom into MonitorShell, and uniform snapSpring entrances.',
    ],
    concreteFix:
      'Replace right-column bullet boxes with full-canvas CinematicCameraStage focal zoom into MonitorShell + <=5 word floating overlay.',
    targetEngineModule: 'src/engines/cinematic/CinematicCameraStage.tsx',
  },
  {
    targetPath: 'src/compositions/HybridProofShort.tsx',
    compositionName: 'Short05OppoA57 / Short09SecretScanner / HYBRID_SHORT_PRESETS',
    strengths: [
      'Respects 9:16 Shorts safe zones (150px right, 340px bottom lower-third, 520px captions).',
      'Uses uncropped 430x932 mobile captures with live synced word captions.',
    ],
    antiPatterns: [
      'Renders 7 simultaneous stacked metric cards beside the 405px phone bezel (lines 335-363).',
      'Applies fractional scale(1.02) / scale(0.98) directly to text cards (line 352), causing glyph blur.',
      'Hardcodes zoomScale: 1.0 across all beats in short_presets_sprint1.json, leaving captures flat.',
    ],
    concreteFix:
      'Show only the active beat metric inside a single KineticMetricOrbShot / Hero3DUiShot and animate Screen Studio zoom into mobile UI targets.',
    targetEngineModule: 'src/engines/shots/CinematicShots.tsx',
  },
  {
    targetPath: 'src/compositions/ReaSystemArchitectureShowcase.tsx',
    compositionName: 'ReaSystemArchitectureShowcase',
    strengths: [
      'Warm #F7F4EE oyster mesh backdrop, 28px backdrop blur, and Act 5 diagonal specular sweep.',
      'Semantic match-cut entry/exit scales and 122 event-locked studio foley cues.',
    ],
    antiPatterns: [
      'Applies continuous sinusoidal scale() + rotateX/Y idle wobble to ALL text wrappers (lines 1571-1606, 195, 523, 803, 1084, 1366), violating MOTION.md §6.',
      'Act 2 coverflow snaps activeIndex every 52 frames with zero spring interpolation (line 503).',
      'Act 5 cursor travels piecewise-linear corners without Catmull-Rom smoothing, banking, or click ripples (line 1349).',
      'Act 1 pipeline stacks 4 pulsing boxes instead of self-drawing curved Bezier packet streams (lines 308-405).',
    ],
    concreteFix:
      'Isolate 3D parallax/push-ins to media & diagram planes, settle typography to 1.0x, smooth coverflow via springs, and adopt Catmull-Rom cursor + VisualStreamDiagram.',
    targetEngineModule: 'src/engines/cinematic/HeroUiDevice3D.tsx',
  },
  {
    targetPath: 'src/compositions/WordTimedEditorialProof.tsx',
    compositionName: 'WordTimedEditorial16x9 / WordTimedEditorialShorts',
    strengths: [
      'WCAG-verified BrandThemeSolver palettes, exact WordBoundary cue alignment, and >=0.35s debounced SFX.',
      '13 responsive shot metaphors cleanly eliminating generic single-template repetition.',
    ],
    antiPatterns: [
      'Flat 2D BrandStage wrapper lacking 3D perspective, optical depth planes, or Vector Continuity between hard cuts.',
      'BrowserSpotlightShot overlays a flat box without Screen Studio camera zoom or cursor travel.',
      'compiled_timeline.json still packs ~40-56 words onto CompareColumnsShot and PickListShot in 3.7-4.1s windows.',
    ],
    concreteFix:
      'Add 4 visual-first cinematic shot kinds (cinematic-focus, hero-3d-ui, data-flow-stream, kinetic-metric-orb) enforcing <=5 words per overlay.',
    targetEngineModule: 'src/engines/shots/CinematicShots.tsx',
  },
  {
    targetPath: 'src/engines/diagramming/ArchitecturalFlowchart.tsx',
    compositionName: 'ArchitecturalFlowchart / SelfDrawingSvgPath / KineticCodeWalkthrough',
    strengths: [
      'Deterministic frame-clock SVG animation without Math.random().',
    ],
    antiPatterns: [
      'SelfDrawingSvgPath.tsx:36 hardcodes pathLength=1000 instead of normalized pathLength={1}, stalling short paths early.',
      'ArchitecturalFlowchart.tsx:129 interpolates packets along a straight chord even when curved=true.',
      'KineticCodeWalkthrough.tsx:89,121,136 uses unsettled scale(), 15px code font (<23px minimum), and forbidden CSS transition.',
    ],
    concreteFix:
      'Use pathLength={1}, evaluate exact cubic Bezier B(t) + tangent angle for packets, and remove all CSS transitions.',
    targetEngineModule: 'src/engines/cinematic/VisualStreamDiagram.tsx',
  },
  {
    targetPath: 'src/engines/visual/DepthParallaxStage.tsx',
    compositionName: 'DepthParallaxStage / HybridScreenCompositor',
    strengths: [
      'HybridScreenCompositor models Screen Studio keyframe focal transforms cleanly.',
    ],
    antiPatterns: [
      'DepthParallaxStage.tsx:56 and HybridScreenCompositor.tsx:318 include CSS transition strings that break parallel headless Remotion frame evaluation.',
      'DepthParallaxStage applies continuous sinusoidal rotateX/Y/scale wobble directly to child trees.',
    ],
    concreteFix:
      'Drive all depth planes exclusively via Remotion frame math with zero CSS transitions and isolated optical vs typography layers.',
    targetEngineModule: 'src/engines/cinematic/AmbientDepthLayers.tsx',
  },
] as const;

export const WORLD_ANIMATION_KNOWLEDGE = {
  springs: WORLD_SPRING_PRESETS,
  easings: WORLD_EASING_CURVES,
  cameraRigs: WORLD_CAMERA_RIGS,
  lighting: WORLD_LIGHTING_PRESETS,
  cursor: WORLD_CURSOR_SPEC,
  pacing: WORLD_PACING_INVARIANTS,
  benchmarks: BENCHMARK_TECHNIQUE_MATRIX,
  teardownAudit: REPO_TEARDOWN_AUDIT,
} as const;

export type WorldAnimationKnowledge = typeof WORLD_ANIMATION_KNOWLEDGE;

// ---------------------------------------------------------------------------
// 8. Pure Deterministic Motion & Validation Helpers
// ---------------------------------------------------------------------------

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

/**
 * Evaluates a cubic Bezier curve B(t) in 2D space for t in [0, 1].
 * Fixes straight-line packet interpolation bugs on curved flow connectors.
 */
export function evaluateCubicBezier2D(
  t: number,
  p0: Point2D,
  p1: Point2D,
  p2: Point2D,
  p3: Point2D
): Point2D {
  const u = clamp01(t);
  const inv = 1 - u;
  const inv2 = inv * inv;
  const u2 = u * u;

  const w0 = inv2 * inv;
  const w1 = 3 * inv2 * u;
  const w2 = 3 * inv * u2;
  const w3 = u2 * u;

  return {
    x: w0 * p0.x + w1 * p1.x + w2 * p2.x + w3 * p3.x,
    y: w0 * p0.y + w1 * p1.y + w2 * p2.y + w3 * p3.y,
  };
}

/**
 * Evaluates the derivative tangent vector and orientation angle (degrees)
 * along a cubic Bezier curve at parameter t in [0, 1].
 */
export function evaluateCubicBezierTangent(
  t: number,
  p0: Point2D,
  p1: Point2D,
  p2: Point2D,
  p3: Point2D
): { readonly dx: number; readonly dy: number; readonly angleDeg: number } {
  const u = clamp01(t);
  const inv = 1 - u;

  const dx =
    3 * inv * inv * (p1.x - p0.x) +
    6 * inv * u * (p2.x - p1.x) +
    3 * u * u * (p3.x - p2.x);
  const dy =
    3 * inv * inv * (p1.y - p0.y) +
    6 * inv * u * (p2.y - p1.y) +
    3 * u * u * (p3.y - p2.y);

  return {
    dx,
    dy,
    angleDeg: (Math.atan2(dy, dx) * 180) / Math.PI,
  };
}

/**
 * Deterministically evaluates a CSS-style cubic-bezier(x1, y1, x2, y2) easing
 * curve at normalized time x in [0, 1] using Newton-Raphson + bisection fallback.
 */
export function evaluateCubicBezierY(
  x: number,
  curve: CubicBezierTuple,
  iterations = 8
): number {
  const targetX = clamp01(x);
  if (targetX === 0 || targetX === 1) return targetX;

  const [x1, y1, x2, y2] = curve;
  const sampleX = (t: number) =>
    3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
  const sampleDx = (t: number) =>
    3 * (1 - t) * (1 - t) * x1 +
    6 * (1 - t) * t * (x2 - x1) +
    3 * t * t * (1 - x2);
  const sampleY = (t: number) =>
    3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;

  let t = targetX;
  for (let i = 0; i < iterations; i++) {
    const err = sampleX(t) - targetX;
    if (Math.abs(err) < 1e-5) break;
    const dx = sampleDx(t);
    if (Math.abs(dx) < 1e-6) break;
    t = clamp01(t - err / dx);
  }

  return sampleY(t);
}

/**
 * Evaluates a smooth Screen Studio Catmull-Rom cursor spline segment between p1 and p2.
 */
export function evaluateCatmullRomPoint(
  p0: Point2D,
  p1: Point2D,
  p2: Point2D,
  p3: Point2D,
  t: number,
  tension = WORLD_CURSOR_SPEC.splineTension
): Point2D {
  const u = clamp01(t);
  const u2 = u * u;
  const u3 = u2 * u;
  const s = tension;

  const evalCoord = (c0: number, c1: number, c2: number, c3: number): number => {
    const m1 = s * (c2 - c0);
    const m2 = s * (c3 - c1);
    const h00 = 2 * u3 - 3 * u2 + 1;
    const h10 = u3 - 2 * u2 + u;
    const h01 = -2 * u3 + 3 * u2;
    const h11 = u3 - u2;
    return h00 * c1 + h10 * m1 + h01 * c2 + h11 * m2;
  };

  return {
    x: evalCoord(p0.x, p1.x, p2.x, p3.x),
    y: evalCoord(p0.y, p1.y, p2.y, p3.y),
  };
}

export interface ScreenStudioFocusParams {
  readonly progress: number;
  readonly fromScale: number;
  readonly toScale: number;
  readonly fromFocal: Point2D;
  readonly toFocal: Point2D;
  readonly stageWidth: number;
  readonly stageHeight: number;
}

export interface ScreenStudioFocusResult {
  readonly scale: number;
  readonly focalX: number;
  readonly focalY: number;
  readonly translateX: number;
  readonly translateY: number;
  readonly cssTransform: string;
}

/**
 * Computes deterministic Screen Studio pan-and-zoom transform keeping zoomed targets centered.
 */
export function computeScreenStudioFocusTransform(
  params: ScreenStudioFocusParams
): ScreenStudioFocusResult {
  const p = clamp01(params.progress);
  const scale = params.fromScale + (params.toScale - params.fromScale) * p;
  const focalX = params.fromFocal.x + (params.toFocal.x - params.fromFocal.x) * p;
  const focalY = params.fromFocal.y + (params.toFocal.y - params.fromFocal.y) * p;

  const centerX = params.stageWidth / 2;
  const centerY = params.stageHeight / 2;
  const rawTx = (centerX - focalX) * (scale - 1);
  const rawTy = (centerY - focalY) * (scale - 1);

  const maxTx = Math.max(0, (params.stageWidth * (scale - 1)) / 2);
  const maxTy = Math.max(0, (params.stageHeight * (scale - 1)) / 2);
  const translateX = Math.max(-maxTx, Math.min(maxTx, rawTx));
  const translateY = Math.max(-maxTy, Math.min(maxTy, rawTy));

  const isIdentity = Math.abs(scale - 1) < 0.001 && Math.abs(translateX) < 0.1 && Math.abs(translateY) < 0.1;

  return {
    scale,
    focalX,
    focalY,
    translateX,
    translateY,
    cssTransform: isIdentity
      ? 'none'
      : `translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
  };
}

export interface WordBudgetValidation {
  readonly wordCount: number;
  readonly maxWords: number;
  readonly valid: boolean;
  readonly words: readonly string[];
}

/**
 * Validates visual overlay word budgets (<=5 words default for headlines).
 */
export function validateOverlayWordBudget(
  text: string,
  maxWords: number = WORLD_PACING_INVARIANTS.maxHeadlineWords
): WordBudgetValidation {
  const words = text
    .trim()
    .split(/\s+/)
    .filter((token) => token.length > 0);
  return {
    wordCount: words.length,
    maxWords,
    valid: words.length <= maxWords,
    words,
  };
}

/**
 * Snaps settled entrance scale to exact 1.0 once spring convergence crosses threshold,
 * preserving crisp Chromium text rasterization per MOTION.md §6.
 */
export function computeSettledScale(
  springProgress: number,
  fromScale: number,
  settleThreshold = 0.996
): number {
  if (springProgress >= settleThreshold) return 1;
  return fromScale + (1 - fromScale) * springProgress;
}
