import { interpolate, spring } from 'remotion';
import { motionTokens } from '../../tokens/motion';

/** 2D coordinate or vector in pixel or percentage stage space. */
export interface Point2D {
  x: number;
  y: number;
}

/** Standard normalized [x1, y1, x2, y2] cubic Bezier control-point tuple. */
export type CubicBezierTuple = readonly [number, number, number, number];

/** Deterministic Remotion spring physics parameters. */
export interface CinematicSpringConfig {
  stiffness: number;
  damping: number;
  mass: number;
  overshootClamping?: boolean;
}

export type CinematicSpringPreset =
  | 'anticipate'
  | 'pushIn'
  | 'heroSlab3D'
  | 'snappyCursor'
  | 'packetPulse'
  | 'dollyGlide'
  | 'butterSettle'
  | 'whipPan'
  | 'snappyUi'
  | 'heroTilt3D'
  | 'cursorGlide'
  | 'dollyPush'
  | 'tactileSheet'
  | 'dataPulse'
  | 'microPop'
  | 'heavyHardware';

export type CinematicBezierPreset =
  | 'appleExpoOut'
  | 'linearSnappy'
  | 'raycastPop'
  | 'voxEditorial'
  | 'cameraEaseInOut'
  | 'cursorArc'
  | 'uiEnterEaseOut'
  | 'onScreenMorph'
  | 'iosSheet'
  | 'sharpExit'
  | 'hyperframesBlurWord';

/**
 * Curated physics presets inspired by Linear, Apple Keynote, Raycast,
 * Screen Studio, Emil Kowalski, Jhey Tompkins, and Vox motion grammar.
 */
export const CINEMATIC_SPRINGS: Record<CinematicSpringPreset, CinematicSpringConfig> = {
  anticipate: { stiffness: 440, damping: 26, mass: 0.72 },
  pushIn: { stiffness: 175, damping: 20, mass: 0.5 },
  heroSlab3D: { stiffness: 180, damping: 18, mass: 0.95 },
  snappyCursor: { stiffness: 460, damping: 32, mass: 0.6 },
  packetPulse: { stiffness: 140, damping: 16, mass: 0.75 },
  dollyGlide: { stiffness: 120, damping: 20, mass: 1.1, overshootClamping: true },
  butterSettle: { stiffness: 210, damping: 28, mass: 0.9, overshootClamping: true },
  whipPan: { stiffness: 360, damping: 24, mass: 0.65 },
  // Exact WORLD_SPRING_PRESETS parity aliases:
  snappyUi: { stiffness: 520, damping: 36, mass: 0.8 },
  heroTilt3D: { stiffness: 180, damping: 18, mass: 0.95 },
  cursorGlide: { stiffness: 260, damping: 26, mass: 0.85, overshootClamping: true },
  dollyPush: { stiffness: 120, damping: 20, mass: 1.1, overshootClamping: true },
  tactileSheet: { stiffness: 380, damping: 32, mass: 1.0 },
  dataPulse: { stiffness: 140, damping: 16, mass: 0.75 },
  microPop: { stiffness: 460, damping: 22, mass: 0.7 },
  heavyHardware: { stiffness: 95, damping: 20, mass: 1.25, overshootClamping: true },
};

/**
 * Named Bezier tuples evaluated mathematically per-frame in TypeScript
 * (never emitted as inline CSS cubic-bezier transitions).
 */
export const CINEMATIC_BEZIERS: Record<CinematicBezierPreset, CubicBezierTuple> = {
  appleExpoOut: motionTokens.ease.enter,
  linearSnappy: [0.22, 1, 0.36, 1] as const,
  raycastPop: motionTokens.ease.emphasis,
  voxEditorial: [0.25, 0.92, 0.3, 1] as const,
  cameraEaseInOut: [0.45, 0.02, 0.2, 1] as const,
  cursorArc: [0.28, 0.9, 0.22, 1] as const,
  // Emil Kowalski / HyperFrames parity curves:
  uiEnterEaseOut: [0.23, 1, 0.32, 1] as const,
  onScreenMorph: [0.77, 0, 0.175, 1] as const,
  iosSheet: [0.32, 0.72, 0, 1] as const,
  sharpExit: motionTokens.ease.exit,
  hyperframesBlurWord: [0.22, 1, 0.36, 1] as const,
};

/** Clamps a numeric scalar to the inclusive [0, 1] range. */
export function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

/** Linear interpolation between a and b at progress t. */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Evaluates a normalized 1D cubic Bezier easing curve at normalized time `t` in [0, 1].
 * Uses Newton-Raphson iteration with bisection fallback for exact deterministic timing.
 */
export function evalCubicBezier(t: number, curve: CubicBezierTuple): number {
  const xTarget = clamp01(t);
  if (xTarget === 0) return 0;
  if (xTarget === 1) return 1;

  const [p1x, p1y, p2x, p2y] = curve;
  const cx = 3 * p1x;
  const bx = 3 * (p2x - p1x) - cx;
  const ax = 1 - cx - bx;

  const cy = 3 * p1y;
  const by = 3 * (p2y - p1y) - cy;
  const ay = 1 - cy - by;

  const sampleX = (u: number) => ((ax * u + bx) * u + cx) * u;
  const sampleDX = (u: number) => (3 * ax * u + 2 * bx) * u + cx;
  const sampleY = (u: number) => ((ay * u + by) * u + cy) * u;

  let u = xTarget;
  for (let i = 0; i < 6; i++) {
    const err = sampleX(u) - xTarget;
    if (Math.abs(err) < 1e-6) break;
    const dx = sampleDX(u);
    if (Math.abs(dx) < 1e-6) break;
    u -= err / dx;
  }

  if (u < 0 || u > 1 || Number.isNaN(u)) {
    let lo = 0;
    let hi = 1;
    u = xTarget;
    for (let i = 0; i < 14; i++) {
      const x = sampleX(u);
      if (Math.abs(x - xTarget) < 1e-6) break;
      if (x < xTarget) lo = u;
      else hi = u;
      u = 0.5 * (lo + hi);
    }
  }

  return sampleY(clamp01(u));
}

/**
 * Evaluates a 2D cubic Bezier curve at parameter `t` in [0, 1].
 */
export function evalCubicBezier2D(
  t: number,
  p0: Point2D,
  cp1: Point2D,
  cp2: Point2D,
  p1: Point2D
): Point2D {
  const u = clamp01(t);
  const inv = 1 - u;
  const inv2 = inv * inv;
  const u2 = u * u;
  const b0 = inv2 * inv;
  const b1 = 3 * inv2 * u;
  const b2 = 3 * inv * u2;
  const b3 = u2 * u;

  return {
    x: b0 * p0.x + b1 * cp1.x + b2 * cp2.x + b3 * p1.x,
    y: b0 * p0.y + b1 * cp1.y + b2 * cp2.y + b3 * p1.y,
  };
}

/**
 * Computes the unnormalized tangent vector of a 2D cubic Bezier curve at `t`.
 */
export function evalCubicBezierTangent(
  t: number,
  p0: Point2D,
  cp1: Point2D,
  cp2: Point2D,
  p1: Point2D
): Point2D {
  const u = clamp01(t);
  const inv = 1 - u;
  return {
    x:
      3 * inv * inv * (cp1.x - p0.x) +
      6 * inv * u * (cp2.x - cp1.x) +
      3 * u * u * (p1.x - cp2.x),
    y:
      3 * inv * inv * (cp1.y - p0.y) +
      6 * inv * u * (cp2.y - cp1.y) +
      3 * u * u * (p1.y - cp2.y),
  };
}

/**
 * Evaluates a smooth multi-point Catmull-Rom spline converted to cubic Bezier segments.
 * Ideal for organic cursor trajectories and camera flight paths across multiple focal targets.
 */
export function evalMultiPointBezier(
  t: number,
  points: Point2D[],
  tension: number = 0.5
): { x: number; y: number; angleDeg: number } {
  if (points.length === 0) return { x: 0, y: 0, angleDeg: 0 };
  if (points.length === 1) return { x: points[0].x, y: points[0].y, angleDeg: 0 };

  const clamped = clamp01(t);
  const segCount = points.length - 1;
  const scaled = clamped * segCount;
  const segIdx = Math.min(segCount - 1, Math.floor(scaled));
  const localT = scaled - segIdx;

  const pPrev = points[Math.max(0, segIdx - 1)];
  const p0 = points[segIdx];
  const p1 = points[segIdx + 1];
  const pNext = points[Math.min(points.length - 1, segIdx + 2)];

  const factor = tension / 3;
  const cp1: Point2D = {
    x: p0.x + (p1.x - pPrev.x) * factor,
    y: p0.y + (p1.y - pPrev.y) * factor,
  };
  const cp2: Point2D = {
    x: p1.x - (pNext.x - p0.x) * factor,
    y: p1.y - (pNext.y - p0.y) * factor,
  };

  const pos = evalCubicBezier2D(localT, p0, cp1, cp2, p1);
  const tan = evalCubicBezierTangent(localT, p0, cp1, cp2, p1);
  const angleDeg = (Math.atan2(tan.y, tan.x) * 180) / Math.PI;
  return { x: pos.x, y: pos.y, angleDeg };
}

export interface AnticipatePushSettleOptions {
  frame: number;
  fps: number;
  startFrame?: number;
  anticipateFrames?: number;
  recoilAmount?: number;
  springConfig?: CinematicSpringConfig;
  settleThreshold?: number;
}

export interface AnticipatePushSettleResult {
  value: number;
  rawSpring: number;
  phase: 'idle' | 'anticipate' | 'push' | 'settle';
  settled: boolean;
}

/**
 * Multi-stage kinetic curve:
 * 1. Anticipate: crisp negative recoil (`0 -> -recoilAmount`) to build physical weight.
 * 2. Push: spring surge from recoil across target.
 * 3. Settle: locks strictly to `1` past `settleThreshold` for zero raster jitter (`MOTION.md` §6).
 */
export function computeAnticipatePushSettle({
  frame,
  fps,
  startFrame = 0,
  anticipateFrames = 5,
  recoilAmount = 0.08,
  springConfig = CINEMATIC_SPRINGS.heroSlab3D,
  settleThreshold = 0.004,
}: AnticipatePushSettleOptions): AnticipatePushSettleResult {
  const localFrame = frame - startFrame;
  if (localFrame < 0) {
    return { value: 0, rawSpring: 0, phase: 'idle', settled: false };
  }

  const safeAnticipate = Math.max(0, anticipateFrames);
  if (safeAnticipate > 0 && localFrame < safeAnticipate) {
    const t = localFrame / safeAnticipate;
    const eased = Math.sin(t * Math.PI);
    return {
      value: -recoilAmount * eased,
      rawSpring: 0,
      phase: 'anticipate',
      settled: false,
    };
  }

  const pushFrame = Math.max(0, localFrame - safeAnticipate);
  const rawSpring = spring({
    frame: pushFrame,
    fps,
    config: springConfig,
  });

  const settled = pushFrame > 14 && Math.abs(1 - rawSpring) <= settleThreshold;
  const value = settled ? 1 : rawSpring;
  return {
    value,
    rawSpring,
    phase: settled ? 'settle' : 'push',
    settled,
  };
}

/**
 * Snaps settled entrance scale to exact `1.0` once progress crosses threshold,
 * preventing Chromium subpixel text blur on settled cards (`MOTION.md` §6).
 */
export function computeSettledScale(
  progress: number,
  fromScale: number,
  settleThreshold: number = 0.996
): number {
  if (progress >= settleThreshold) return 1;
  return lerp(fromScale, 1, progress);
}

/** Returns true when a spring/eased scalar has converged close enough to rest cleanly at 1.0x. */
export function isMotionSettled(progress: number, threshold: number = 0.004): boolean {
  return Math.abs(1 - progress) <= threshold;
}

export interface VectorContinuityOptions {
  frame: number;
  fps: number;
  durationFrames?: number;
  /** Entry start scale (e.g. 0.92 pushes forward into 1.0). Default 0.93. */
  enterScale?: number;
  /** Exit target scale (e.g. 1.08 continues Z-momentum out). Default 1.0. */
  exitScale?: number;
  /** Number of frames before durationFrames where exit Z-push begins. Default 12. */
  exitWindowFrames?: number;
}

/**
 * HyperFrames Vector Continuity Law: aligns scene entry Z-velocity with
 * optional exit Z-momentum while holding dead-still 1.0x during the middle beat.
 */
export function computeVectorContinuityScale({
  frame,
  fps,
  durationFrames,
  enterScale = 0.93,
  exitScale = 1.0,
  exitWindowFrames = 12,
}: VectorContinuityOptions): number {
  const enterP = spring({
    frame: Math.max(0, frame),
    fps,
    config: CINEMATIC_SPRINGS.dollyPush,
  });
  const baseScale = computeSettledScale(enterP, enterScale, 0.995);

  if (
    durationFrames &&
    Math.abs(exitScale - 1) > 0.002 &&
    frame >= durationFrames - exitWindowFrames
  ) {
    const exitT = clamp01((frame - (durationFrames - exitWindowFrames)) / Math.max(1, exitWindowFrames));
    const easedExit = evalCubicBezier(exitT, CINEMATIC_BEZIERS.sharpExit);
    return lerp(1, exitScale, easedExit);
  }

  return baseScale;
}

export interface WordBlurRevealState {
  opacity: number;
  blurPx: number;
  settled: boolean;
}

/**
 * HyperFrames zero-translation word-by-word blur reveal (`blur(6px) -> 0` + `opacity 0 -> 1`).
 * Eliminates uniform `translateY` entrance fatigue while preserving crisp settled text.
 */
export function computeWordBlurReveal(
  frame: number,
  fps: number,
  wordIndex: number,
  startFrame: number = 0,
  staggerMs: number = 67,
  revealDurationMs: number = 135
): WordBlurRevealState {
  const staggerFrames = (staggerMs / 1000) * fps;
  const durFrames = Math.max(2, (revealDurationMs / 1000) * fps);
  const localFrame = frame - (startFrame + wordIndex * staggerFrames);
  if (localFrame <= 0) {
    return { opacity: 0, blurPx: 6, settled: false };
  }
  const t = clamp01(localFrame / durFrames);
  const eased = evalCubicBezier(t, CINEMATIC_BEZIERS.hyperframesBlurWord);
  const settled = t >= 0.99;
  return {
    opacity: settled ? 1 : eased,
    blurPx: settled ? 0 : (1 - eased) * 6,
    settled,
  };
}

export interface CameraKeyframe {
  /** Frame when transition toward this focal state begins. */
  frame: number;
  /** Normalized focal X coordinate in [0, 1] (0.5 = horizontal center). */
  targetX: number;
  /** Normalized focal Y coordinate in [0, 1] (0.5 = vertical center). */
  targetY: number;
  /** Target zoom magnification (1.0 = full crisp 1:1 stage). */
  targetScale: number;
  /** Optional 3D pitch angle in degrees. */
  rotateXDeg?: number;
  /** Optional 3D yaw angle in degrees. */
  rotateYDeg?: number;
  /** Optional Z-axis roll angle in degrees. */
  rotateZDeg?: number;
  /** Optional peak optical rack-focus blur (px) during transition mid-point. */
  rackBlurPx?: number;
  /** Optional short label for debug/timeline overlays. */
  label?: string;
  /** Optional override spring physics for arriving at this keyframe. */
  springConfig?: CinematicSpringConfig;
  /** Optional Bezier shaping applied on top of normalized spring progress. */
  bezier?: CubicBezierTuple;
}

export interface FocalCameraState {
  targetX: number;
  targetY: number;
  scale: number;
  rotateXDeg: number;
  rotateYDeg: number;
  rotateZDeg: number;
  rackBlurPx: number;
  activeIndex: number;
  isTransitioning: boolean;
  isSettled: boolean;
  transitionProgress: number;
}

/**
 * Interpolates a sequence of camera keyframes into a continuous, deterministic
 * 3D focal camera state. Enforces crisp exact lock when resting at scale 1.0 and 0deg tilt.
 */
export function interpolateFocalTrack(
  frame: number,
  fps: number,
  keyframes: CameraKeyframe[],
  defaultSpring: CinematicSpringConfig = CINEMATIC_SPRINGS.pushIn
): FocalCameraState {
  if (keyframes.length === 0) {
    return {
      targetX: 0.5,
      targetY: 0.5,
      scale: 1,
      rotateXDeg: 0,
      rotateYDeg: 0,
      rotateZDeg: 0,
      rackBlurPx: 0,
      activeIndex: 0,
      isTransitioning: false,
      isSettled: true,
      transitionProgress: 1,
    };
  }

  const sorted = [...keyframes].sort((a, b) => a.frame - b.frame);
  let activeIndex = 0;
  for (let i = 0; i < sorted.length; i++) {
    if (frame >= sorted[i].frame) {
      activeIndex = i;
    } else {
      break;
    }
  }

  const current = sorted[activeIndex];
  const prev = activeIndex > 0 ? sorted[activeIndex - 1] : current;
  const elapsed = Math.max(0, frame - current.frame);

  const rawP =
    activeIndex === 0 && frame <= current.frame
      ? 1
      : spring({
          frame: elapsed,
          fps,
          config: current.springConfig ?? defaultSpring,
        });

  const shapedP = current.bezier ? evalCubicBezier(clamp01(rawP), current.bezier) : rawP;
  const clampedP = clamp01(shapedP);

  const targetX = lerp(prev.targetX, current.targetX, clampedP);
  const targetY = lerp(prev.targetY, current.targetY, clampedP);
  const rawScale = lerp(prev.targetScale, current.targetScale, shapedP);
  const rotateXDeg = lerp(prev.rotateXDeg ?? 0, current.rotateXDeg ?? 0, clampedP);
  const rotateYDeg = lerp(prev.rotateYDeg ?? 0, current.rotateYDeg ?? 0, clampedP);
  const rotateZDeg = lerp(prev.rotateZDeg ?? 0, current.rotateZDeg ?? 0, clampedP);

  const peakBlur = current.rackBlurPx ?? 0;
  const rackBlurPx =
    activeIndex === 0 || clampedP >= 0.985 || clampedP <= 0.015
      ? 0
      : Math.sin(clampedP * Math.PI) * peakBlur;

  const isTransitioning = activeIndex > 0 && clampedP < 0.992;
  const atUnitScale = Math.abs(rawScale - 1) <= 0.0025;
  const atZeroTilt =
    Math.abs(rotateXDeg) <= 0.06 &&
    Math.abs(rotateYDeg) <= 0.06 &&
    Math.abs(rotateZDeg) <= 0.06;
  const isSettled = !isTransitioning && atUnitScale && atZeroTilt;

  return {
    targetX,
    targetY,
    scale: isSettled ? 1 : rawScale,
    rotateXDeg: isSettled ? 0 : rotateXDeg,
    rotateYDeg: isSettled ? 0 : rotateYDeg,
    rotateZDeg: isSettled ? 0 : rotateZDeg,
    rackBlurPx: rackBlurPx < 0.08 ? 0 : rackBlurPx,
    activeIndex,
    isTransitioning,
    isSettled,
    transitionProgress: clampedP,
  };
}

/**
 * Pure deterministic hash in [0, 1) keyed by integer index and seed.
 * Zero Math.random() — safe for concurrent out-of-order Remotion frame renders.
 */
export function deterministicHash(index: number, seed: number = 1337): number {
  let n = (Math.imul(index + 1, 0x45d9f3b) ^ Math.imul(seed + 17, 0x27d4eb2d)) >>> 0;
  n = Math.imul(n ^ (n >>> 15), 0x85ebca6b) >>> 0;
  n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35) >>> 0;
  n = (n ^ (n >>> 16)) >>> 0;
  return n / 4294967296;
}

/**
 * Smooth periodic wave clamped to [0, 1] for deterministic ambient breathing/pulses.
 */
export function deterministicPulse(
  frame: number,
  fps: number,
  periodSec: number = 2.4,
  phaseOffset: number = 0
): number {
  const safeFps = Math.max(1, fps);
  const safePeriod = Math.max(0.1, periodSec);
  const rad = ((frame / safeFps) / safePeriod) * Math.PI * 2 + phaseOffset;
  return interpolate(Math.sin(rad), [-1, 1], [0, 1]);
}

/**
 * Truncates labels strictly at complete word boundaries (never slicing mid-token)
 * and limits token count (e.g. <= 3 words for diagram pills, <= 5 words for overlays).
 */
export function clampWordBoundary(
  text: string,
  maxWords: number = 3,
  maxChars?: number
): string {
  const cleaned = String(text ?? '').trim().replace(/\s+/g, ' ');
  if (!cleaned) return '';

  const words = cleaned.split(' ');
  let slicedWords = words.slice(0, Math.max(1, maxWords));
  let wasTruncated = words.length > slicedWords.length;

  if (maxChars && maxChars > 3) {
    const fitted: string[] = [];
    let runningLen = 0;
    for (const w of slicedWords) {
      const nextLen = runningLen === 0 ? w.length : runningLen + 1 + w.length;
      if (nextLen <= maxChars || fitted.length === 0) {
        fitted.push(w);
        runningLen = nextLen;
      } else {
        wasTruncated = true;
        break;
      }
    }
    slicedWords = fitted;
    if (slicedWords.length === 1 && slicedWords[0].length > maxChars) {
      return `${slicedWords[0].slice(0, Math.max(1, maxChars - 3))}...`;
    }
  }

  const joined = slicedWords.join(' ');
  return wasTruncated ? `${joined}...` : joined;
}

/**
 * Exact Manim `smooth(t, inflection)` S-curve sigmoid normalized cleanly so
 * `evalManimSmooth(0) === 0` and `evalManimSmooth(1) === 1`.
 */
export function evalManimSmooth(t: number, inflection: number = 10): number {
  const clamped = clamp01(t);
  if (clamped <= 0) return 0;
  if (clamped >= 1) return 1;
  const sig = (x: number) => 1 / (1 + Math.exp(-x));
  const errorAtEnd = sig(-inflection / 2);
  const raw = sig(inflection * (clamped - 0.5));
  return clamp01((raw - errorAtEnd) / Math.max(1e-6, 1 - 2 * errorAtEnd));
}
