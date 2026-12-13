import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { useBrandTheme } from '../design/BrandContext';
import { hexToRgba, mixHex } from '../design/BrandThemeSolver';
import {
  CINEMATIC_BEZIERS,
  CINEMATIC_SPRINGS,
  Point2D,
  clamp01,
  clampWordBoundary,
  computeAnticipatePushSettle,
  evalCubicBezier,
  evalMultiPointBezier,
} from './KineticMotionCurves';

export interface CursorWaypoint {
  /** Frame when cursor arrives at (or triggers action at) this waypoint. */
  frame: number;
  /** X coordinate in stage percent [0..100] (default) or px when coordMode='px'. */
  x: number;
  /** Y coordinate in stage percent [0..100] (default) or px when coordMode='px'. */
  y: number;
  /** Triggers click anticipation press + expanding sonar ripple pulse upon arrival. */
  click?: boolean;
  /** Optional concise action pill near cursor (strictly clamped to <= 3 words). */
  label?: string;
  /** Frames to rest at this waypoint before moving toward the next waypoint. */
  holdFrames?: number;
}

export interface AnimatedCursorProps {
  waypoints: CursorWaypoint[];
  /** Coordinate mode: 'percent' [0..100] (default) or 'px'. */
  coordMode?: 'percent' | 'px';
  /** Pointer visual scale multiplier. Default 1.0. */
  size?: number;
  /** Ripple and halo accent color override (defaults to theme.colors.accent). */
  accentColor?: string;
  /** Renders subtle radial glow halo behind cursor. Default true. */
  showHalo?: boolean;
  /** Cursor visual style: macOS 'pointer' arrow or precision 'reticle'. Default 'pointer'. */
  variant?: 'pointer' | 'reticle';
  /** Frame when cursor fades into frame. Default 0. */
  enterFrame?: number;
}

/**
 * Deterministic Screen-Studio-style vector cursor that glides along smooth
 * Catmull-Rom cubic Bezier splines with velocity-coupled banking tilt (<=10deg),
 * directional speed ghosting on fast slews, 3-frame click anticipation press,
 * expanding ripple rings, and optional <=3-word action chips.
 */
export const AnimatedCursor: React.FC<AnimatedCursorProps> = ({
  waypoints,
  coordMode = 'percent',
  size = 1,
  accentColor,
  showHalo = true,
  variant = 'pointer',
  enterFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { theme } = useBrandTheme();

  if (!waypoints || waypoints.length === 0 || frame < enterFrame) {
    return null;
  }

  const sorted = [...waypoints].sort((a, b) => a.frame - b.frame);
  const accent = accentColor ?? theme.colors.accent;

  const enterP = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: CINEMATIC_SPRINGS.cursorGlide,
  });

  // Compute exact Catmull-Rom Bezier spline position + trailing speed vector
  let posX = sorted[0].x;
  let posY = sorted[0].y;
  let prevX = sorted[0].x;
  let prevY = sorted[0].y;
  let velocityTiltDeg = 0;
  let speedMag = 0;

  if (sorted.length > 1) {
    const points: Point2D[] = sorted.map((w) => ({ x: w.x, y: w.y }));
    let segIdx = 0;
    let localEased = 0;
    let isMoving = false;

    if (frame <= sorted[0].frame) {
      segIdx = 0;
      localEased = 0;
    } else if (frame >= sorted[sorted.length - 1].frame) {
      segIdx = sorted.length - 2;
      localEased = 1;
    } else {
      for (let i = 0; i < sorted.length - 1; i++) {
        const curr = sorted[i];
        const next = sorted[i + 1];
        const moveStart = curr.frame + Math.max(0, curr.holdFrames ?? 0);
        const moveEnd = Math.max(moveStart + 1, next.frame);

        if (frame <= next.frame) {
          segIdx = i;
          if (frame <= moveStart) {
            localEased = 0;
          } else {
            const rawT = clamp01((frame - moveStart) / (moveEnd - moveStart));
            localEased = evalCubicBezier(rawT, CINEMATIC_BEZIERS.cursorArc);
            isMoving = rawT > 0.02 && rawT < 0.96;
          }
          break;
        }
      }
    }

    const globalT = (segIdx + localEased) / (sorted.length - 1);
    const sample = evalMultiPointBezier(globalT, points, 0.5);
    posX = sample.x;
    posY = sample.y;

    if (isMoving) {
      const lookBack = evalMultiPointBezier(Math.max(0, globalT - 0.022), points, 0.5);
      prevX = lookBack.x;
      prevY = lookBack.y;
      const dx = sample.x - lookBack.x;
      const dy = sample.y - lookBack.y;
      speedMag = Math.hypot(dx, dy);
      velocityTiltDeg = Math.max(-10, Math.min(10, dx * (coordMode === 'percent' ? 2.8 : 0.3)));
    }
  }

  // Click anticipation (3 frames pre-click compression) + release snap + ripple
  let activeClickWp: CursorWaypoint | null = null;
  for (let i = sorted.length - 1; i >= 0; i--) {
    if (sorted[i].click && frame >= sorted[i].frame - 3) {
      activeClickWp = sorted[i];
      break;
    }
  }

  const clickDelta = activeClickWp ? frame - activeClickWp.frame : 999;
  const pressScale =
    activeClickWp && clickDelta >= -3 && clickDelta <= 10
      ? interpolate(clickDelta, [-3, 0, 5, 10], [1, 0.86, 0.88, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  const showRipple = activeClickWp !== null && clickDelta >= 0 && clickDelta <= 24;
  const rippleProgress = showRipple ? clamp01(clickDelta / 22) : 0;
  const rippleEase = evalCubicBezier(rippleProgress, CINEMATIC_BEZIERS.appleExpoOut);
  const rippleRadius = (8 + rippleEase * 48) * size;
  const rippleOpacity = showRipple ? (1 - rippleProgress) * 0.85 : 0;

  // Determine active hover/click label pill (<= 3 words)
  let activeLabelWp: CursorWaypoint | null = null;
  for (let i = sorted.length - 1; i >= 0; i--) {
    if (sorted[i].label && frame >= sorted[i].frame) {
      activeLabelWp = sorted[i];
      break;
    }
  }
  const labelText = activeLabelWp?.label ? clampWordBoundary(activeLabelWp.label, 3, 22) : '';
  const labelElapsed = activeLabelWp ? frame - activeLabelWp.frame : 0;
  const labelP = activeLabelWp
    ? spring({ frame: Math.max(0, labelElapsed), fps, config: CINEMATIC_SPRINGS.microPop })
    : 0;
  const labelVisible = Boolean(labelText) && labelElapsed <= 72;

  const coordLeft = coordMode === 'percent' ? `${posX.toFixed(3)}%` : `${posX.toFixed(2)}px`;
  const coordTop = coordMode === 'percent' ? `${posY.toFixed(3)}%` : `${posY.toFixed(2)}px`;
  const combinedScale = enterP * pressScale * size;
  const cursorOpacity = interpolate(enterP, [0, 0.4, 1], [0, 0.9, 1], { extrapolateRight: 'clamp' });

  const renderPointerSvg = (opacityVal: number) =>
    variant === 'reticle' ? (
      <svg width={34} height={34} viewBox="0 0 34 34" style={{ marginLeft: -17, marginTop: -17, opacity: opacityVal }}>
        <circle cx={17} cy={17} r={12} fill="none" stroke={accent} strokeWidth={2.2} />
        <circle cx={17} cy={17} r={3.2} fill="#FFFFFF" stroke={accent} strokeWidth={1.5} />
      </svg>
    ) : (
      <svg width={32} height={36} viewBox="0 0 32 36" style={{ opacity: opacityVal }}>
        <path
          d="M3.5 2.5L26.5 18.2L15.8 20.4L20.8 30.8L16.2 33L11.2 22.6L3.5 28.8V2.5Z"
          fill={theme.isDark ? '#0F172A' : '#18181B'}
          stroke="#FFFFFF"
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
      </svg>
    );

  // Subtle deterministic motion-blur trail during rapid cursor slews
  const trailActive = speedMag > (coordMode === 'percent' ? 1.15 : 14);
  const ghostDx = posX - prevX;
  const ghostDy = posY - prevY;

  return (
    <div
      style={{
        position: 'absolute',
        left: coordLeft,
        top: coordTop,
        pointerEvents: 'none',
        zIndex: 40,
        opacity: cursorOpacity,
      }}
    >
      {/* Subtle Spotlight Halo Around Cursor */}
      {showHalo && (
        <div
          style={{
            position: 'absolute',
            left: -80 * size,
            top: -80 * size,
            width: 160 * size,
            height: 160 * size,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${hexToRgba(accent, 0.2)} 0%, transparent 70%)`,
          }}
        />
      )}

      {/* Expanding Click Ripple Rings */}
      {showRipple && (
        <>
          <div
            style={{
              position: 'absolute',
              left: -rippleRadius,
              top: -rippleRadius,
              width: rippleRadius * 2,
              height: rippleRadius * 2,
              borderRadius: '50%',
              border: `2.5px solid ${accent}`,
              opacity: rippleOpacity,
              boxShadow: `0 0 18px ${hexToRgba(accent, 0.45)}`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: -(rippleRadius * 0.62),
              top: -(rippleRadius * 0.62),
              width: rippleRadius * 1.24,
              height: rippleRadius * 1.24,
              borderRadius: '50%',
              backgroundColor: hexToRgba(accent, 0.24),
              opacity: rippleOpacity * 0.78,
            }}
          />
        </>
      )}

      {/* Velocity-Coupled Motion Ghost Trail (fast cursor slews only) */}
      {trailActive &&
        [0.45, 0.9].map((mult, idx) => (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: coordMode === 'percent' ? `${(-ghostDx * mult * 5).toFixed(1)}px` : `${(-ghostDx * mult).toFixed(1)}px`,
              top: coordMode === 'percent' ? `${(-ghostDy * mult * 5).toFixed(1)}px` : `${(-ghostDy * mult).toFixed(1)}px`,
              transformOrigin: '0px 0px',
              transform: `scale(${combinedScale.toFixed(3)}) rotate(${velocityTiltDeg.toFixed(2)}deg)`,
            }}
          >
            {renderPointerSvg(idx === 0 ? 0.22 : 0.1)}
          </div>
        ))}

      {/* Primary Crisp Pointer Graphic */}
      <div
        style={{
          transformOrigin: '0px 0px',
          transform: `scale(${combinedScale.toFixed(3)}) rotate(${velocityTiltDeg.toFixed(2)}deg)`,
          filter: 'drop-shadow(0 8px 16px rgba(2, 6, 23, 0.48))',
        }}
      >
        {renderPointerSvg(1)}
      </div>

      {/* Compact <=3-Word Action Pill */}
      {labelVisible && (
        <div
          style={{
            position: 'absolute',
            left: Math.round(22 * size),
            top: Math.round(20 * size),
            maxWidth: 220,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            padding: '5px 12px',
            borderRadius: 999,
            backgroundColor: theme.isDark ? 'rgba(13, 19, 34, 0.94)' : 'rgba(24, 23, 21, 0.92)',
            border: `1px solid ${hexToRgba(accent, 0.65)}`,
            boxShadow: `0 10px 24px rgba(2, 6, 23, 0.35), 0 0 16px ${hexToRgba(accent, 0.22)}`,
            color: '#F8FAFC',
            fontFamily: theme.typography.monoFont,
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: '0.03em',
            opacity: interpolate(labelP, [0, 0.4, 1], [0, 0.9, 1], { extrapolateRight: 'clamp' }),
            transform: labelP > 0.985 ? 'none' : `translateY(${((1 - labelP) * 8).toFixed(1)}px)`,
          }}
        >
          {labelText}
        </div>
      )}
    </div>
  );
};

export interface HeroFloatingChip {
  /** Concise chip text (strictly clamped to <= 3 words). */
  label: string;
  /** Corner anchor relative to the 3D showcase slab. */
  anchor: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  /** Semantic tone. */
  tone?: 'accent' | 'success' | 'warn' | 'danger' | 'neutral';
  /** Entrance delay in frames. Default 12. */
  delayFrames?: number;
}

export type HeroSlabVariant = 'glass-window' | 'terminal-pro' | 'floating-deck' | 'frameless-slab';

export interface HeroUiDevice3DProps {
  children: React.ReactNode;
  /** Showcase slab chrome style. Default 'glass-window'. */
  variant?: HeroSlabVariant;
  /** Optional header label (clamped cleanly). */
  title?: string;
  /** Optional header badge (strictly <= 3 words). */
  statusBadge?: string;
  /** Width inside container (px or CSS string). Default '100%'. */
  width?: number | string;
  /** Optional explicit height. */
  height?: number | string;
  /** Entrance delay in frames. Default 0. */
  startFrame?: number;
  /** Perspective depth in px. Default 1200 (Linear/Apple 35-50mm feel). */
  perspectivePx?: number;
  /** Entrance 3D X pitch (deg). Default 8. */
  enterRotateXDeg?: number;
  /** Entrance 3D Y yaw (deg). Default -10. */
  enterRotateYDeg?: number;
  /** Resting 3D X pitch (deg). Default 0 (snaps to transform:none for crisp text). */
  restRotateXDeg?: number;
  /** Resting 3D Y yaw (deg). Default 0 (snaps to transform:none for crisp text). */
  restRotateYDeg?: number;
  /** Entrance vertical travel distance (px). Default 40. */
  enterOffsetY?: number;
  /** Sweeps diagonal specular sheen across the slab surface. Default true. */
  specularSheen?: boolean;
  /** Frame when sheen starts sweeping. Default 6. */
  sheenStartFrame?: number;
  /** Renders ambient depth spotlight halo behind the slab. Default true. */
  backgroundSpotlight?: boolean;
  /** Accent color override (defaults to active BrandContext accent). */
  accentColor?: string;
  /** Optional Screen-Studio Bezier cursor waypoints overlaid inside the device slab. */
  cursorWaypoints?: CursorWaypoint[];
  /** Cursor coordinate mode. Default 'percent'. */
  cursorCoordMode?: 'percent' | 'px';
  /** Optional floating 3D-elevated peripheral badges (<= 3 words each). */
  floatingChips?: HeroFloatingChip[];
  /** Disables entrance tilt & sheen sweeps for reduced-motion mode. */
  reducedMotion?: boolean;
  style?: React.CSSProperties;
}

const CHIP_ANCHOR_POS: Record<HeroFloatingChip['anchor'], React.CSSProperties> = {
  'top-left': { top: -18, left: 26 },
  'top-right': { top: -18, right: 26 },
  'bottom-left': { bottom: -18, left: 26 },
  'bottom-right': { bottom: -18, right: 26 },
};

/**
 * Floating 3D-angled product showcase slab with 135deg directional specular rim gradient,
 * 3-tier contact/ambient/bleed shadow stack, anticipate-push-settle 3D entrance tilt
 * (snapping cleanly to `transform: none` at rest when rest angles are 0), diagonal sheen
 * sweep, peripheral 3D depth chips, and integrated Catmull-Rom `<AnimatedCursor>`.
 */
export const HeroUiDevice3D: React.FC<HeroUiDevice3DProps> = ({
  children,
  variant = 'glass-window',
  title,
  statusBadge,
  width = '100%',
  height,
  startFrame = 0,
  perspectivePx = 1200,
  enterRotateXDeg = 8,
  enterRotateYDeg = -10,
  restRotateXDeg = 0,
  restRotateYDeg = 0,
  enterOffsetY = 40,
  specularSheen = true,
  sheenStartFrame = 6,
  backgroundSpotlight = true,
  accentColor,
  cursorWaypoints,
  cursorCoordMode = 'percent',
  floatingChips = [],
  reducedMotion = false,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { theme } = useBrandTheme();

  const accent = accentColor ?? theme.colors.accent;
  const kinetic = computeAnticipatePushSettle({
    frame,
    fps,
    startFrame,
    anticipateFrames: reducedMotion ? 0 : 4,
    recoilAmount: reducedMotion ? 0 : 0.04,
    springConfig: CINEMATIC_SPRINGS.heroTilt3D,
  });

  const p = reducedMotion ? 1 : clamp01(kinetic.value);
  const opacity =
    frame < startFrame
      ? 0
      : startFrame === 0
      ? interpolate(p, [0, 0.35, 1], [0.9, 0.98, 1], { extrapolateRight: 'clamp' })
      : interpolate(p, [0, 0.35, 1], [0, 0.92, 1], { extrapolateRight: 'clamp' });

  const rx = reducedMotion ? restRotateXDeg : enterRotateXDeg + (restRotateXDeg - enterRotateXDeg) * p;
  const ry = reducedMotion ? restRotateYDeg : enterRotateYDeg + (restRotateYDeg - enterRotateYDeg) * p;
  const ty = reducedMotion ? 0 : (1 - kinetic.value) * enterOffsetY;
  const tz = reducedMotion ? 0 : (1 - p) * -64;

  // Lock exact 1.0x un-rotated slab to `transform: none` after settle (`MOTION.md` §6)
  const isFlatRest =
    Math.abs(rx) < 0.06 &&
    Math.abs(ry) < 0.06 &&
    Math.abs(ty) < 0.3 &&
    Math.abs(tz) < 0.5 &&
    kinetic.settled;

  const slabTransform = isFlatRest
    ? 'none'
    : `translate3d(0px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;

  // Diagonal specular sheen sweep across slab surface
  const sheenDuration = Math.max(24, Math.round(fps * 0.9));
  const sheenElapsed = frame - (startFrame + sheenStartFrame);
  const sheenT = clamp01(sheenElapsed / sheenDuration);
  const sheenActive = specularSheen && !reducedMotion && sheenElapsed >= 0 && sheenT < 0.99;
  const sheenPos = -45 + evalCubicBezier(sheenT, CINEMATIC_BEZIERS.appleExpoOut) * 190;

  const isTerminal = variant === 'terminal-pro';
  const isGlass = variant === 'glass-window';
  const surfaceBg = isTerminal
    ? theme.colors.terminalBg
    : isGlass
    ? theme.isDark
      ? `linear-gradient(155deg, rgba(13, 19, 34, 0.94) 0%, ${hexToRgba(mixHex(theme.colors.bg, '#020617', 0.42), 0.96)} 100%)`
      : `linear-gradient(155deg, rgba(255,255,255,0.94) 0%, ${hexToRgba(theme.colors.surface, 0.92)} 100%)`
    : theme.colors.surface;

  // 135deg directional specular rim gradient shell (Linear / Apple hardware bevel)
  const rimGradient =
    theme.isDark || isTerminal
      ? `linear-gradient(135deg, rgba(255, 255, 255, 0.25) 0%, ${hexToRgba(accent, 0.22)} 45%, rgba(255, 255, 255, 0.04) 100%)`
      : `linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, ${hexToRgba(theme.colors.ink, 0.16)} 58%, rgba(255, 255, 255, 0.4) 100%)`;

  const innerBevel =
    theme.isDark || isTerminal
      ? 'inset 0 1px 0 rgba(255, 255, 255, 0.14)'
      : 'inset 0 1px 0 rgba(255, 255, 255, 0.96)';

  // 3-Tier Shadow Stack: Contact + Ambient + Colored Brand Bleed
  const slabShadow =
    theme.isDark || isTerminal
      ? `${innerBevel}, 0 2px 8px rgba(0, 0, 0, 0.62), 0 34px 86px -16px rgba(0, 0, 0, 0.8), 0 0 56px ${hexToRgba(accent, 0.18)}`
      : `${innerBevel}, 0 2px 6px rgba(15, 23, 42, 0.08), 0 28px 70px -14px rgba(15, 23, 42, 0.16), 0 0 44px ${hexToRgba(accent, 0.12)}`;

  const headerDivider = isTerminal
    ? theme.colors.terminalBorder
    : theme.isDark
    ? 'rgba(255, 255, 255, 0.1)'
    : 'rgba(15, 23, 42, 0.1)';

  const safeTitle = title ? clampWordBoundary(title, 5, 42) : undefined;
  const safeBadge = statusBadge ? clampWordBoundary(statusBadge, 3, 22) : undefined;
  const outerRadius = theme.radii.window + 5;
  const innerRadius = theme.radii.window + 3.5;

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        perspective: `${perspectivePx}px`,
        transformStyle: 'preserve-3d',
        ...style,
      }}
    >
      {/* Optional Studio Defocus Spotlight Halo Behind Slab */}
      {backgroundSpotlight && (
        <div
          style={{
            position: 'absolute',
            inset: '-10% -6%',
            pointerEvents: 'none',
            background: `radial-gradient(62% 58% at 50% 48%, ${hexToRgba(
              accent,
              theme.isDark ? 0.24 : 0.13
            )} 0%, transparent 72%)`,
            opacity: opacity * 0.9,
            zIndex: 0,
          }}
        />
      )}

      {/* 3D Angled Device Slab with 135deg Directional Rim Shell */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: height ?? 'auto',
          borderRadius: outerRadius,
          padding: 1.5,
          background: rimGradient,
          boxShadow: slabShadow,
          transformStyle: 'preserve-3d',
          transform: slabTransform,
          opacity,
          zIndex: 1,
          boxSizing: 'border-box',
        }}
      >
        {/* Clipped Interior Frame (Surface + Header + Stage + Sheen + Cursor) */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: height ? '100%' : 'auto',
            borderRadius: innerRadius,
            background: surfaceBg,
            backdropFilter: isGlass ? 'blur(24px)' : undefined,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Minimal Chrome Bar (omitted for frameless-slab) */}
          {variant !== 'frameless-slab' && (
            <div
              style={{
                height: 44,
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 18px',
                backgroundColor: isTerminal
                  ? theme.colors.terminalHeaderBg
                  : theme.isDark
                  ? 'rgba(255, 255, 255, 0.03)'
                  : 'rgba(15, 23, 42, 0.03)',
                borderBottom: `1px solid ${headerDivider}`,
              }}
            >
              {/* Window Dots */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 11, height: 11, borderRadius: 999, backgroundColor: '#EF4444' }} />
                <span style={{ width: 11, height: 11, borderRadius: 999, backgroundColor: '#F59E0B' }} />
                <span style={{ width: 11, height: 11, borderRadius: 999, backgroundColor: '#22C55E' }} />
                {safeTitle && (
                  <span
                    style={{
                      marginLeft: 10,
                      maxWidth: 380,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      fontFamily: theme.typography.monoFont,
                      fontSize: 13,
                      fontWeight: 600,
                      color: isTerminal ? theme.colors.terminalMuted : theme.colors.inkMuted,
                    }}
                  >
                    {safeTitle}
                  </span>
                )}
              </div>

              {/* Status Pill (<= 3 words) */}
              {safeBadge && (
                <div
                  style={{
                    maxWidth: 200,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    padding: '4px 12px',
                    borderRadius: 999,
                    backgroundColor: hexToRgba(accent, 0.14),
                    border: `1px solid ${hexToRgba(accent, 0.42)}`,
                    color: isTerminal ? accent : theme.colors.accentText,
                    fontFamily: theme.typography.monoFont,
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                  }}
                >
                  {safeBadge}
                </div>
              )}
            </div>
          )}

          {/* Device Content Stage */}
          <div style={{ position: 'relative', flex: 1, width: '100%' }}>
            {children}
          </div>

          {/* Diagonal Specular Sheen Sweep Overlay */}
          {sheenActive && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                zIndex: 25,
                background: `linear-gradient(115deg, transparent ${sheenPos - 14}%, rgba(255, 255, 255, ${
                  theme.isDark || isTerminal ? 0.15 : 0.45
                }) ${sheenPos}%, transparent ${sheenPos + 14}%)`,
              }}
            />
          )}

          {/* Screen-Studio Catmull-Rom Bezier Animated Cursor */}
          {cursorWaypoints && cursorWaypoints.length > 0 && (
            <AnimatedCursor
              waypoints={cursorWaypoints}
              coordMode={cursorCoordMode}
              accentColor={accent}
            />
          )}
        </div>

        {/* Floating 3D Peripheral Depth Chips (<= 3 words each) */}
        {floatingChips.map((chip, idx) => {
          const delay = startFrame + (chip.delayFrames ?? 12 + idx * 6);
          const chipP = reducedMotion
            ? 1
            : spring({
                frame: Math.max(0, frame - delay),
                fps,
                config: CINEMATIC_SPRINGS.microPop,
              });
          if (frame < delay && !reducedMotion) return null;

          const toneMap = {
            accent: accent,
            success: theme.colors.success,
            warn: theme.colors.warn,
            danger: theme.colors.danger,
            neutral: theme.colors.inkMuted,
          };
          const toneColor = toneMap[chip.tone ?? 'accent'];
          const chipText = clampWordBoundary(chip.label, 3, 22);
          const chipY = chipP > 0.985 ? 0 : (1 - chipP) * 14;

          return (
            <div
              key={`${chip.anchor}-${idx}-${chipText}`}
              style={{
                position: 'absolute',
                ...CHIP_ANCHOR_POS[chip.anchor],
                zIndex: 35,
                maxWidth: 220,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                padding: '7px 14px',
                borderRadius: 999,
                backgroundColor: theme.isDark
                  ? 'rgba(13, 19, 34, 0.95)'
                  : 'rgba(255, 255, 255, 0.96)',
                border: `1.5px solid ${hexToRgba(toneColor, 0.55)}`,
                boxShadow: `0 12px 28px rgba(2, 6, 23, ${theme.isDark ? 0.48 : 0.16}), 0 0 20px ${hexToRgba(toneColor, 0.18)}`,
                color: theme.isDark ? '#F8FAFC' : theme.colors.ink,
                fontFamily: theme.typography.monoFont,
                fontSize: 13,
                fontWeight: 800,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                opacity: interpolate(chipP, [0, 0.4, 1], [0, 0.9, 1], { extrapolateRight: 'clamp' }),
                transform: chipY === 0 ? 'none' : `translate3d(0px, ${chipY.toFixed(1)}px, 28px)`,
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: toneColor,
                  boxShadow: `0 0 8px ${toneColor}`,
                  flexShrink: 0,
                }}
              />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{chipText}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
