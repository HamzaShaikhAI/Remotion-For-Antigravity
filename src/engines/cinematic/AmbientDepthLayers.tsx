import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { useBrandTheme } from '../design/BrandContext';
import { hexToRgba, mixHex } from '../design/BrandThemeSolver';
import { useCinematicCamera } from './CinematicCameraStage';
import { Point2D, deterministicHash } from './KineticMotionCurves';

export type AmbientBackdropVariant =
  | 'studio-grid'
  | 'caustic-prism'
  | 'orbital-blueprint'
  | 'minimal-silk';

export interface AmbientDepthLayersProps {
  /** Explicit camera parallax offset in px (overrides ancestor CinematicCameraStage offset). */
  parallaxOffset?: Point2D;
  /** Multiplier for 0.2x / 0.6x / 1.3x optical parallax separation. Default 1.0. */
  parallaxIntensity?: number;
  /** Visual texture style across depth planes. Default 'caustic-prism'. */
  variant?: AmbientBackdropVariant;
  /** Optional primary accent color override (defaults to active BrandContext accent). */
  accentColor?: string;
  /** Optional secondary color override (defaults to active BrandContext accentSecondary). */
  secondaryColor?: string;
  /** Render Plane 1 (far caustics + radial-masked grid at 0.2x parallax). Default true. */
  showFarGrid?: boolean;
  /** Render Plane 2 (mid translucent glass geometry & orbital rings at 0.6x parallax). Default true. */
  showMidGeometry?: boolean;
  /** Render Plane 3 (foreground peripheral bokeh & optical rim light at 1.3x parallax). Default true. */
  showForegroundBokeh?: boolean;
  /** Continuous subtle Lissajous drift amplitude in px (applied only to backdrop planes). Default 18. */
  ambientDriftPx?: number;
  /** Deterministic seed for bokeh orbs and crosshairs. Default 42. */
  seed?: number;
  /** Disables idle drift for reduced-motion accessibility. */
  reducedMotion?: boolean;
  /** Optional stage content rendered above mid geometry and beneath foreground rim light. */
  children?: React.ReactNode;
  style?: React.CSSProperties;
}

interface BokehNode {
  id: number;
  xPct: number;
  yPct: number;
  sizePx: number;
  blurPx: number;
  alpha: number;
  phase: number;
  useSecondary: boolean;
}

function buildPeripheralBokeh(count: number, seed: number): BokehNode[] {
  const nodes: BokehNode[] = [];
  const goldenAngle = 2.39996323; // ~137.508 deg for uniform non-clustering distribution
  for (let i = 0; i < count; i++) {
    const theta = i * goldenAngle + deterministicHash(i, seed) * 0.45;
    // Place orbs strictly in outer perimeter [0.38..0.52] so central hero area remains clean
    const radius = 0.39 + deterministicHash(i + 31, seed) * 0.14;
    const xPct = 50 + Math.cos(theta) * radius * 92;
    const yPct = 50 + Math.sin(theta) * radius * 88;
    const sizePx = Math.round(90 + deterministicHash(i + 67, seed) * 140);
    const blurPx = Math.round(18 + deterministicHash(i + 101, seed) * 24);
    const alpha = 0.055 + deterministicHash(i + 139, seed) * 0.085;
    nodes.push({
      id: i,
      xPct,
      yPct,
      sizePx,
      blurPx,
      alpha,
      phase: deterministicHash(i + 173, seed) * Math.PI * 2,
      useSecondary: i % 2 === 1,
    });
  }
  return nodes;
}

/**
 * 3-plane optical depth backdrop engineered for Linear, Apple, Raycast, and Vox visual staging:
 * - Plane 1 (Far, 0.2x parallax): radial-masked micro-grid + soft caustic atmosphere
 * - Plane 2 (Mid, 0.6x parallax): translucent glass light geometry + orbital radar rings
 * - Plane 3 (Foreground, 1.3x parallax): peripheral soft bokeh + directional optical rim light
 * All motion is 100% deterministic from frame/fps and isolated from settled foreground typography.
 */
export const AmbientDepthLayers: React.FC<AmbientDepthLayersProps> = ({
  parallaxOffset,
  parallaxIntensity = 1.0,
  variant = 'caustic-prism',
  accentColor,
  secondaryColor,
  showFarGrid = true,
  showMidGeometry = true,
  showForegroundBokeh = true,
  ambientDriftPx = 18,
  seed = 42,
  reducedMotion = false,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const { theme } = useBrandTheme();
  const cam = useCinematicCamera();

  const accent = accentColor ?? theme.colors.accent;
  const secondary = secondaryColor ?? theme.colors.accentSecondary;

  const tSec = frame / Math.max(1, fps);
  const allowDrift = !reducedMotion && theme.motionPolicy.allowAmbientDrift;

  const driftX = allowDrift ? Math.sin(tSec * 0.55) * ambientDriftPx : 0;
  const driftY = allowDrift ? Math.cos(tSec * 0.42) * ambientDriftPx * 0.72 : 0;

  const baseX = ((parallaxOffset?.x ?? cam.cameraOffsetX) + driftX) * parallaxIntensity;
  const baseY = ((parallaxOffset?.y ?? cam.cameraOffsetY) + driftY) * parallaxIntensity;

  // True 3-plane parallax separation factors: 0.2x, 0.6x, 1.3x
  const farX = baseX * 0.2;
  const farY = baseY * 0.2;
  const midX = baseX * 0.6;
  const midY = baseY * 0.6;
  const fgX = baseX * 1.3;
  const fgY = baseY * 1.3;

  const bokehNodes = React.useMemo(() => buildPeripheralBokeh(6, seed), [seed]);

  const causticPrimaryAlpha = theme.isDark ? 0.19 : 0.11;
  const causticSecondaryAlpha = theme.isDark ? 0.14 : 0.08;
  const gridStrokeColor = theme.isDark
    ? hexToRgba(accent, variant === 'orbital-blueprint' ? 0.12 : 0.075)
    : hexToRgba(theme.colors.ink, variant === 'orbital-blueprint' ? 0.07 : 0.045);

  const glassStroke = theme.isDark
    ? hexToRgba('#FFFFFF', 0.11)
    : hexToRgba(theme.colors.ink, 0.09);
  const glassFillTop = theme.isDark
    ? hexToRgba(accent, 0.08)
    : hexToRgba(accent, 0.06);
  const glassFillBottom = theme.isDark
    ? hexToRgba(secondary, 0.02)
    : hexToRgba('#FFFFFF', 0.24);

  const rimColor = theme.isDark
    ? hexToRgba(mixHex(accent, '#FFFFFF', 0.45), 0.16)
    : hexToRgba('#FFFFFF', 0.55);

  const bgGradient = theme.isDark
    ? `radial-gradient(120% 95% at 50% 18%, ${mixHex(theme.colors.bg, accent, 0.08)} 0%, ${theme.colors.bg} 62%, ${mixHex(theme.colors.bg, '#000000', 0.35)} 100%)`
    : `radial-gradient(115% 95% at 50% 15%, ${theme.colors.surface} 0%, ${theme.colors.bg} 68%, ${mixHex(theme.colors.bg, theme.colors.ink, 0.04)} 100%)`;

  const gridSpacing = width > height ? 64 : 56;
  const ringDiameter = Math.round(Math.min(width, height) * 0.78);

  return (
    <AbsoluteFill
      style={{
        overflow: 'hidden',
        background: bgGradient,
        ...style,
      }}
    >
      {/* PLANE 1: Far Caustics + Precision Micro-Grid (0.2x Parallax) */}
      <div
        style={{
          position: 'absolute',
          inset: -96,
          pointerEvents: 'none',
          transform: `translate3d(${farX.toFixed(2)}px, ${farY.toFixed(2)}px, 0px)`,
        }}
      >
        {/* Soft Far Caustic Glows */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `
              radial-gradient(52% 46% at ${(76 + Math.sin(tSec * 0.35) * 4).toFixed(2)}% ${(22 + Math.cos(tSec * 0.28) * 3).toFixed(2)}%, ${hexToRgba(accent, causticPrimaryAlpha)} 0%, transparent 72%),
              radial-gradient(48% 44% at ${(24 + Math.cos(tSec * 0.3) * 4).toFixed(2)}% ${(78 + Math.sin(tSec * 0.25) * 3).toFixed(2)}%, ${hexToRgba(secondary, causticSecondaryAlpha)} 0%, transparent 74%)
            `,
          }}
        />

        {/* Far Architectural Grid with soft radial falloff mask */}
        {showFarGrid && variant !== 'minimal-silk' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                variant === 'studio-grid' || variant === 'orbital-blueprint'
                  ? `linear-gradient(${gridStrokeColor} 1px, transparent 1px), linear-gradient(90deg, ${gridStrokeColor} 1px, transparent 1px)`
                  : `radial-gradient(circle, ${gridStrokeColor} 1.4px, transparent 1.4px)`,
              backgroundSize: `${gridSpacing}px ${gridSpacing}px`,
              WebkitMaskImage:
                'radial-gradient(ellipse 76% 72% at 50% 48%, rgba(0,0,0,0.95) 28%, transparent 100%)',
              maskImage:
                'radial-gradient(ellipse 76% 72% at 50% 48%, rgba(0,0,0,0.95) 28%, transparent 100%)',
            }}
          />
        )}
      </div>

      {/* PLANE 2: Mid Translucent Light Geometry & Orbital Arcs (0.6x Parallax) */}
      {showMidGeometry && (
        <div
          style={{
            position: 'absolute',
            inset: -110,
            pointerEvents: 'none',
            transform: `translate3d(${midX.toFixed(2)}px, ${midY.toFixed(2)}px, 0px)`,
          }}
        >
          {/* Large Glass Prism Shard (Top-Left Framing) */}
          <div
            style={{
              position: 'absolute',
              left: '6%',
              top: '12%',
              width: Math.round(width * 0.34),
              height: Math.round(height * 0.44),
              borderRadius: 36,
              border: `1px solid ${glassStroke}`,
              background: `linear-gradient(140deg, ${glassFillTop} 0%, ${glassFillBottom} 72%, transparent 100%)`,
              transform: `rotate(${(-14 + (allowDrift ? Math.sin(tSec * 0.22) * 1.4 : 0)).toFixed(2)}deg)`,
            }}
          />

          {/* Secondary Translucent Light Plane (Bottom-Right Framing) */}
          {variant !== 'minimal-silk' && (
            <div
              style={{
                position: 'absolute',
                right: '5%',
                bottom: '10%',
                width: Math.round(width * 0.38),
                height: Math.round(height * 0.42),
                borderRadius: 40,
                border: `1px solid ${glassStroke}`,
                background: `linear-gradient(315deg, ${hexToRgba(secondary, theme.isDark ? 0.09 : 0.05)} 0%, transparent 68%)`,
                transform: `rotate(${(11 + (allowDrift ? Math.cos(tSec * 0.2) * 1.2 : 0)).toFixed(2)}deg)`,
              }}
            />
          )}

          {/* Concentric Orbital Geometry Ring */}
          {(variant === 'orbital-blueprint' || variant === 'caustic-prism') && (
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: ringDiameter,
                height: ringDiameter,
                marginLeft: -ringDiameter / 2,
                marginTop: -ringDiameter / 2,
                borderRadius: '50%',
                border: `1px dashed ${hexToRgba(accent, theme.isDark ? 0.14 : 0.11)}`,
                transform: `rotate(${(allowDrift ? tSec * 4.2 : 0).toFixed(2)}deg)`,
              }}
            />
          )}
        </div>
      )}

      {/* Optional Mid-Stage Children */}
      {children && (
        <AbsoluteFill style={{ position: 'relative' }}>{children}</AbsoluteFill>
      )}

      {/* PLANE 3: Foreground Soft Peripheral Bokeh & Optical Edge Rim Light (1.3x Parallax) */}
      {showForegroundBokeh && (
        <div
          style={{
            position: 'absolute',
            inset: -140,
            pointerEvents: 'none',
            transform: `translate3d(${fgX.toFixed(2)}px, ${fgY.toFixed(2)}px, 0px)`,
          }}
        >
          {bokehNodes.map((orb) => {
            const floatOffset = allowDrift ? Math.sin(tSec * 0.65 + orb.phase) * 14 : 0;
            const orbColor = orb.useSecondary ? secondary : accent;
            return (
              <div
                key={orb.id}
                style={{
                  position: 'absolute',
                  left: `${orb.xPct.toFixed(2)}%`,
                  top: `${orb.yPct.toFixed(2)}%`,
                  width: orb.sizePx,
                  height: orb.sizePx,
                  marginLeft: -orb.sizePx / 2,
                  marginTop: -orb.sizePx / 2,
                  borderRadius: '50%',
                  background: `radial-gradient(circle, ${hexToRgba(
                    orbColor,
                    theme.isDark ? orb.alpha : orb.alpha * 0.7
                  )} 0%, transparent 72%)`,
                  filter: `blur(${orb.blurPx}px)`,
                  transform: `translate3d(0px, ${floatOffset.toFixed(2)}px, 0px)`,
                }}
              />
            );
          })}
        </div>
      )}

      {/* Optical Lens Edge Rim Light & Softbox Top Wrap */}
      {showForegroundBokeh && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            background: `linear-gradient(180deg, ${hexToRgba(
              theme.isDark ? '#FFFFFF' : theme.colors.surface,
              theme.isDark ? 0.04 : 0.32
            )} 0%, transparent 26%)`,
            boxShadow: `inset 0 1px 0 ${rimColor}, inset 0 -48px 90px ${hexToRgba(
              theme.isDark ? '#020617' : theme.colors.bg,
              theme.isDark ? 0.45 : 0.16
            )}`,
          }}
        />
      )}

      {/* Subtle Deterministic Micro-Grain (<= 3% CSS texture, zero SVG URI overhead) */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          opacity: theme.isDark ? 0.032 : 0.025,
          backgroundImage: `radial-gradient(${theme.isDark ? '#FFFFFF' : theme.colors.ink} 0.75px, transparent 0.75px)`,
          backgroundSize: '18px 18px',
        }}
      />
    </AbsoluteFill>
  );
};
