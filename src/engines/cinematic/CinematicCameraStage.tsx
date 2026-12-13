import React, { createContext, useContext, useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { useBrandTheme } from '../design/BrandContext';
import { hexToRgba } from '../design/BrandThemeSolver';
import {
  CINEMATIC_SPRINGS,
  CameraKeyframe,
  CinematicSpringConfig,
  FocalCameraState,
  computeVectorContinuityScale,
  interpolateFocalTrack,
} from './KineticMotionCurves';

export type CameraRigPresetId =
  | 'linear-slab'
  | 'screen-studio'
  | 'apple-dolly'
  | 'hyperframes-push'
  | 'vox-data';

const RIG_PRESET_DEFAULTS: Record<
  CameraRigPresetId,
  { perspectivePx: number; dollyFrom: number; tiltXDeg: number; tiltYDeg: number; spring: CinematicSpringConfig }
> = {
  'linear-slab': {
    perspectivePx: 1200,
    dollyFrom: 0.94,
    tiltXDeg: 5.5,
    tiltYDeg: -7.5,
    spring: CINEMATIC_SPRINGS.heroTilt3D,
  },
  'screen-studio': {
    perspectivePx: 1400,
    dollyFrom: 1.0,
    tiltXDeg: 0,
    tiltYDeg: 0,
    spring: CINEMATIC_SPRINGS.cursorGlide,
  },
  'apple-dolly': {
    perspectivePx: 1100,
    dollyFrom: 0.92,
    tiltXDeg: 4.0,
    tiltYDeg: -5.5,
    spring: CINEMATIC_SPRINGS.dollyPush,
  },
  'hyperframes-push': {
    perspectivePx: 1250,
    dollyFrom: 0.91,
    tiltXDeg: 0,
    tiltYDeg: 0,
    spring: CINEMATIC_SPRINGS.dollyPush,
  },
  'vox-data': {
    perspectivePx: 1300,
    dollyFrom: 0.96,
    tiltXDeg: 1.8,
    tiltYDeg: -2.4,
    spring: CINEMATIC_SPRINGS.dataPulse,
  },
};

export interface CinematicCameraContextValue extends FocalCameraState {
  frame: number;
  fps: number;
  width: number;
  height: number;
  /** Raw horizontal camera pan offset in px (before viewport clamping), useful for parallax backdrops. */
  cameraOffsetX: number;
  /** Raw vertical camera pan offset in px (before viewport clamping), useful for parallax backdrops. */
  cameraOffsetY: number;
}

const DEFAULT_CAMERA_CONTEXT: CinematicCameraContextValue = {
  frame: 0,
  fps: 60,
  width: 1920,
  height: 1080,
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
  cameraOffsetX: 0,
  cameraOffsetY: 0,
};

const CinematicCameraContext = createContext<CinematicCameraContextValue>(DEFAULT_CAMERA_CONTEXT);

/**
 * Reads active 3D camera state (focal target, zoom scale, parallax offset) from an ancestor
 * `<CinematicCameraStage>`. Safe fallback values are returned if used standalone.
 */
export const useCinematicCamera = (): CinematicCameraContextValue =>
  useContext(CinematicCameraContext);

export interface VectorContinuityConfig {
  /** Entry Z-scale before settling cleanly to 1.0. Default 0.93. */
  enterScale?: number;
  /** Exit Z-scale to preserve forward momentum across hard cuts. Default 1.0. */
  exitScale?: number;
  /** Total shot duration in frames (required for exit Z-push). */
  durationFrames?: number;
  /** Frames at the end of the shot to execute exit Z-push. Default 12. */
  exitWindowFrames?: number;
}

export interface CinematicCameraStageProps {
  children: React.ReactNode;
  /** Optional named world benchmark camera rig preset. */
  rigPreset?: CameraRigPresetId;
  /** Multi-keyframe focal choreography (targetX/Y in 0..1, targetScale, tilt, rackBlur). */
  focusPoints?: CameraKeyframe[];
  /** Optional HyperFrames Vector Continuity Z-axis entry/exit scale envelope. */
  vectorContinuity?: VectorContinuityConfig;
  /** Simple single-shot dolly zoom start scale (ignored when focusPoints is provided). */
  dollyFrom?: number;
  /** Simple single-shot dolly zoom target scale (defaults to 1.0 for crisp text lock). */
  dollyTo?: number;
  /** Normalized focal X [0..1] for single-shot dolly mode. Default 0.5. */
  targetX?: number;
  /** Normalized focal Y [0..1] for single-shot dolly mode. Default 0.5. */
  targetY?: number;
  /** Initial 3D X-axis pitch tilt in degrees (eases toward 0 on settle). */
  tiltXDeg?: number;
  /** Initial 3D Y-axis yaw tilt in degrees (eases toward 0 on settle). */
  tiltYDeg?: number;
  /** Subtle deterministic floating micro-tilt in degrees (keep 0 when resting text must stay locked). Default 0. */
  microTiltDeg?: number;
  /** CSS 3D perspective distance in pixels. */
  perspectivePx?: number;
  /** Peak optical rack-focus blur (px) during transition. Default 0. */
  rackBlurPx?: number;
  /** Edge optical vignette strength [0..1]. Default 0.42. */
  vignetteIntensity?: number;
  /** Enables diagonal specular keylight sweep on stage entry. Default true. */
  keylightSweep?: boolean;
  /** Darkens periphery around focal target when zoomed in (> 1.08x). Default true. */
  focalSpotlight?: boolean;
  /** Spotlight radius in px when focalSpotlight is active. Default 340. */
  spotlightRadiusPx?: number;
  /** Clamps camera pan within scaled bounds so edges never expose empty canvas. Default true. */
  clampPan?: boolean;
  /** Optional spring physics override for focal transitions. */
  springConfig?: CinematicSpringConfig;
  /** Optional parallax backdrop layer rendered behind the 3D stage (receives camera context). */
  backdrop?: React.ReactNode;
  /** Optional HUD/title layer rendered outside 3D transforms at crisp 1.0x scale (MOTION.md §6). */
  hudOverlay?: React.ReactNode;
  /** Disables subtle idle micro-tilt and sweeps for reduced-motion mode. */
  reducedMotion?: boolean;
  style?: React.CSSProperties;
}

/**
 * Deterministic 3D perspective camera rig inspired by Screen Studio, Linear, Apple Keynote,
 * HyperFrames, and Vox launch films. Animates focal zoom, pan, 3D tilt, rack focus,
 * vector continuity, optical vignette, and keylight sweep while snapping cleanly to
 * `transform: none` at rest (1.0x) to prevent Chromium subpixel text blur.
 */
export const CinematicCameraStage: React.FC<CinematicCameraStageProps> = ({
  children,
  rigPreset = 'linear-slab',
  focusPoints,
  vectorContinuity,
  dollyFrom,
  dollyTo = 1.0,
  targetX = 0.5,
  targetY = 0.5,
  tiltXDeg,
  tiltYDeg,
  microTiltDeg = 0,
  perspectivePx,
  rackBlurPx = 0,
  vignetteIntensity = 0.42,
  keylightSweep = true,
  focalSpotlight = true,
  spotlightRadiusPx = 340,
  clampPan = true,
  springConfig,
  backdrop,
  hudOverlay,
  reducedMotion = false,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const { theme } = useBrandTheme();

  const presetDefaults = RIG_PRESET_DEFAULTS[rigPreset];
  const resolvedPerspective = perspectivePx ?? presetDefaults.perspectivePx;
  const resolvedDollyFrom = dollyFrom ?? presetDefaults.dollyFrom;
  const resolvedTiltX = tiltXDeg ?? presetDefaults.tiltXDeg;
  const resolvedTiltY = tiltYDeg ?? presetDefaults.tiltYDeg;
  const resolvedSpring = springConfig ?? presetDefaults.spring;

  const resolvedKeyframes = useMemo<CameraKeyframe[]>(() => {
    if (focusPoints && focusPoints.length > 0) {
      return focusPoints;
    }
    return [
      {
        frame: 0,
        targetX,
        targetY,
        targetScale: reducedMotion ? dollyTo : resolvedDollyFrom,
        rotateXDeg: reducedMotion ? 0 : resolvedTiltX,
        rotateYDeg: reducedMotion ? 0 : resolvedTiltY,
        rackBlurPx: 0,
      },
      {
        frame: 2,
        targetX,
        targetY,
        targetScale: dollyTo,
        rotateXDeg: 0,
        rotateYDeg: 0,
        rackBlurPx: reducedMotion ? 0 : rackBlurPx,
      },
    ];
  }, [
    focusPoints,
    targetX,
    targetY,
    resolvedDollyFrom,
    dollyTo,
    resolvedTiltX,
    resolvedTiltY,
    rackBlurPx,
    reducedMotion,
  ]);

  const focalState = interpolateFocalTrack(frame, fps, resolvedKeyframes, resolvedSpring);

  // Optional HyperFrames Vector Continuity Z-envelope
  const continuityFactor =
    vectorContinuity && !reducedMotion
      ? computeVectorContinuityScale({
          frame,
          fps,
          durationFrames: vectorContinuity.durationFrames,
          enterScale: vectorContinuity.enterScale,
          exitScale: vectorContinuity.exitScale,
          exitWindowFrames: vectorContinuity.exitWindowFrames,
        })
      : 1;

  const effectiveScale =
    Math.abs(continuityFactor - 1) < 0.001 && focalState.isSettled
      ? 1
      : focalState.scale * continuityFactor;

  // Subtle ambient micro-tilt only if explicitly requested and non-resting
  const allowMicroTilt =
    !reducedMotion &&
    microTiltDeg > 0 &&
    theme.motionPolicy.allowAmbientDrift &&
    Math.abs(effectiveScale - 1) > 0.015;

  const liveMicroX = allowMicroTilt
    ? Math.sin((frame / Math.max(1, fps)) * 0.9) * microTiltDeg
    : 0;
  const liveMicroY = allowMicroTilt
    ? Math.cos((frame / Math.max(1, fps)) * 0.72) * microTiltDeg * 1.15
    : 0;

  const effectiveRotateX = focalState.rotateXDeg + liveMicroX;
  const effectiveRotateY = focalState.rotateYDeg + liveMicroY;

  // Pan stage to center (targetX, targetY) while clamping edges to prevent dead borders
  const rawOffsetX = (0.5 - focalState.targetX) * width * effectiveScale;
  const rawOffsetY = (0.5 - focalState.targetY) * height * effectiveScale;

  const maxPanX = Math.max(0, width * Math.max(0, effectiveScale - 1) * 0.5);
  const maxPanY = Math.max(0, height * Math.max(0, effectiveScale - 1) * 0.5);

  const tx = clampPan ? Math.max(-maxPanX, Math.min(maxPanX, rawOffsetX)) : rawOffsetX;
  const ty = clampPan ? Math.max(-maxPanY, Math.min(maxPanY, rawOffsetY)) : rawOffsetY;

  const parallaxOffsetX = (0.5 - focalState.targetX) * width * 0.45 + tx * 0.25;
  const parallaxOffsetY = (0.5 - focalState.targetY) * height * 0.45 + ty * 0.25;

  // MOTION.md §6 raster clarity: lock exact 1.0x settled states to `transform: none`
  const stageIsAtRest =
    !allowMicroTilt &&
    Math.abs(effectiveScale - 1) < 0.002 &&
    Math.abs(tx) < 0.3 &&
    Math.abs(ty) < 0.3 &&
    Math.abs(effectiveRotateX) < 0.05 &&
    Math.abs(effectiveRotateY) < 0.05 &&
    Math.abs(focalState.rotateZDeg) < 0.05;

  const stageTransform = stageIsAtRest
    ? 'none'
    : `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0px) scale(${effectiveScale.toFixed(4)}) rotateX(${effectiveRotateX.toFixed(2)}deg) rotateY(${effectiveRotateY.toFixed(2)}deg) rotateZ(${focalState.rotateZDeg.toFixed(2)}deg)`;

  // Diagonal keylight sweep during early reveal (0..1.1s)
  const sweepDuration = Math.max(24, Math.round(fps * 1.1));
  const sweepProgress = reducedMotion ? 1 : Math.min(1, frame / sweepDuration);
  const sweepActive = keylightSweep && !reducedMotion && sweepProgress < 0.99;
  const sweepPosPct = -35 + sweepProgress * 170;

  // Focal spotlight darkness when zoomed into a tight region
  const zoomRatio = Math.max(0, (effectiveScale - 1.06) / 0.55);
  const spotlightAlpha = focalSpotlight ? Math.min(0.58, zoomRatio * 0.52) : 0;
  const spotX = focalState.targetX * 100;
  const spotY = focalState.targetY * 100;

  // Theme-calibrated vignette colors
  const vignetteEdgeColor = theme.isDark
    ? hexToRgba('#020617', Math.min(0.85, vignetteIntensity))
    : hexToRgba(theme.colors.ink, Math.min(0.28, vignetteIntensity * 0.34));

  const contextValue = useMemo<CinematicCameraContextValue>(
    () => ({
      ...focalState,
      scale: effectiveScale,
      frame,
      fps,
      width,
      height,
      cameraOffsetX: parallaxOffsetX,
      cameraOffsetY: parallaxOffsetY,
    }),
    [focalState, effectiveScale, frame, fps, width, height, parallaxOffsetX, parallaxOffsetY]
  );

  return (
    <CinematicCameraContext.Provider value={contextValue}>
      <AbsoluteFill
        style={{
          overflow: 'hidden',
          backgroundColor: theme.colors.bg,
          ...style,
        }}
      >
        {backdrop && (
          <AbsoluteFill style={{ pointerEvents: 'none' }}>{backdrop}</AbsoluteFill>
        )}

        {/* 3D Perspective Camera Rig */}
        <AbsoluteFill
          style={{
            perspective: `${resolvedPerspective}px`,
            transformStyle: 'preserve-3d',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              transformOrigin: '50% 50%',
              transform: stageTransform,
              filter: focalState.rackBlurPx > 0 ? `blur(${focalState.rackBlurPx.toFixed(2)}px)` : 'none',
              willChange: stageIsAtRest ? 'auto' : 'transform',
            }}
          >
            {children}
          </div>
        </AbsoluteFill>

        {/* Focal Spotlight Dimmer (activates smoothly on push-ins) */}
        {spotlightAlpha > 0.015 && (
          <AbsoluteFill
            style={{
              pointerEvents: 'none',
              background: `radial-gradient(circle ${spotlightRadiusPx}px at ${spotX.toFixed(1)}% ${spotY.toFixed(1)}%, transparent 25%, ${hexToRgba('#020617', spotlightAlpha)} 100%)`,
            }}
          />
        )}

        {/* Optical Edge Vignette */}
        {vignetteIntensity > 0.01 && (
          <AbsoluteFill
            style={{
              pointerEvents: 'none',
              background: `radial-gradient(ellipse 82% 78% at 50% 48%, transparent 56%, ${vignetteEdgeColor} 100%)`,
            }}
          />
        )}

        {/* Diagonal Keylight Sheen Sweep */}
        {sweepActive && (
          <AbsoluteFill
            style={{
              pointerEvents: 'none',
              background: `linear-gradient(115deg, transparent ${sweepPosPct - 18}%, ${hexToRgba(
                theme.isDark ? '#FFFFFF' : theme.colors.accent,
                theme.isDark ? 0.08 : 0.09
              )} ${sweepPosPct}%, transparent ${sweepPosPct + 18}%)`,
            }}
          />
        )}

        {/* Isolated 1.0x Crisp HUD Layer (never inherits camera scaling/tilt) */}
        {hudOverlay && (
          <AbsoluteFill
            style={{
              pointerEvents: 'none',
              transform: 'none',
            }}
          >
            {hudOverlay}
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    </CinematicCameraContext.Provider>
  );
};
