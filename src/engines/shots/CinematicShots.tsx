import React from 'react';
import { AbsoluteFill, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import type { BundledLanguage, BundledTheme } from 'shiki';
import { useBrandTheme } from '../design/BrandContext';
import { hexToRgba, mixHex } from '../design/BrandThemeSolver';
import {
  AmbientBackdropVariant,
  AmbientDepthLayers,
  AnimatedCursor,
  CINEMATIC_SPRINGS,
  CameraKeyframe,
  CameraRigPresetId,
  CinematicCameraStage,
  CursorWaypoint,
  HeroFloatingChip,
  HeroSlabVariant,
  HeroUiDevice3D,
  StreamEdge,
  StreamNode,
  VisualStreamDiagram,
  clamp01,
  clampWordBoundary,
  deterministicPulse,
} from '../cinematic/index';
import { R3fHeroModelKind, R3fShaderStage } from '../three/R3fShaderStage';
import { VectorMorphEngine } from '../vector/VectorMorphEngine';
import { DeterministicLottiePlayer, LottieAnimationData } from '../vector/DeterministicLottiePlayer';
import { DeterministicRivePlayer } from '../vector/DeterministicRivePlayer';
import { ShikiCodeStage, ShikiCodeStep } from '../diagramming/ShikiCodeStage';
import { HyperFramesClip } from '../hybrid/HyperFramesBridge';
import { KickerPill, SHOT_SPRINGS, ShotHeading } from './ShotPrimitives';

/**
 * Shared HUD header isolated outside 3D camera transforms (`transform: none` at rest)
 * enforcing <=3 word kickers and <=5 word focal titles (`AGENTS.md` §8, `MOTION.md` §6).
 */
const CinematicShotHud: React.FC<{
  kicker?: string;
  headline: string;
  accentWords?: string[];
  statusPill?: string;
  tone?: 'accent' | 'success' | 'danger' | 'neutral';
  align?: 'left' | 'center';
}> = ({
  kicker,
  headline,
  accentWords = [],
  statusPill,
  tone = 'accent',
  align = 'left',
}) => {
  const { isVertical, safePadding, typeScale, theme } = useBrandTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const safeKicker = kicker ? clampWordBoundary(kicker, 3, 28) : undefined;
  const safeHeadline = clampWordBoundary(headline, 5, 44);
  const safeStatus = statusPill ? clampWordBoundary(statusPill, 3, 24) : undefined;

  const badgeP = spring({ frame: Math.max(0, frame - 6), fps, config: CINEMATIC_SPRINGS.snappyUi });

  return (
    <div
      style={{
        position: 'absolute',
        top: safePadding.top,
        left: safePadding.left,
        right: safePadding.right,
        display: 'flex',
        flexDirection: 'column',
        alignItems: align === 'center' ? 'center' : 'flex-start',
        gap: isVertical ? 10 : 12,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: align === 'center' ? 'center' : 'space-between',
          gap: 12,
        }}
      >
        {safeKicker && <KickerPill label={safeKicker} tone={tone} />}
        {safeStatus && align !== 'center' && (
          <div
            style={{
              padding: '6px 14px',
              borderRadius: 999,
              backgroundColor: hexToRgba(theme.colors.surface, theme.isDark ? 0.86 : 0.94),
              border: `1px solid ${hexToRgba(theme.colors.accent, 0.45)}`,
              color: theme.colors.accentText,
              fontFamily: theme.typography.monoFont,
              fontSize: Math.round(14 * typeScale),
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              maxWidth: 260,
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              textOverflow: 'ellipsis',
              opacity: interpolate(badgeP, [0, 0.4, 1], [0, 0.9, 1], { extrapolateRight: 'clamp' }),
            }}
          >
            {safeStatus}
          </div>
        )}
      </div>

      <ShotHeading
        text={safeHeadline}
        accentWords={accentWords}
        align={align}
        fontSize={Math.round((isVertical ? 48 : 54) * typeScale)}
      />
    </div>
  );
};

function useSafeStageBounds() {
  const { isVertical, safePadding } = useBrandTheme();
  return {
    top: isVertical ? 330 : safePadding.top + 118,
    bottom: isVertical ? 420 : 92,
    left: safePadding.left,
    right: safePadding.right,
  };
}

// ---------------------------------------------------------------------------
// 1. Hero3DUiShot (`hero-3d-ui`)
// ---------------------------------------------------------------------------

export interface Hero3DUiShotProps {
  kicker?: string;
  headline: string;
  accentWords?: string[];
  slabVariant?: HeroSlabVariant;
  contentMode?: 'studio-ui' | 'code' | 'terminal';
  windowTitle?: string;
  statusBadge?: string;
  ctaLabel?: string;
  command?: string;
  lines?: Array<{ text: string; tone?: 'muted' | 'success' | 'accent' | 'danger' }>;
  codeLines?: Array<{ text: string; highlight?: boolean }>;
  floatingChips?: HeroFloatingChip[];
  cursorWaypoints?: CursorWaypoint[];
  backdropVariant?: AmbientBackdropVariant;
  enterRotateXDeg?: number;
  enterRotateYDeg?: number;
  resolvedCues?: Record<string, number>;
  durationFrames?: number;
}

const DEFAULT_STUDIO_CODE = [
  { text: '<CinematicCameraStage' },
  { text: '  rigPreset="screen-studio"' },
  { text: '  focusPoints={[{ frame: 24, scale: 1.48 }]}', highlight: true },
  { text: '  backdrop={<AmbientDepthLayers />}' },
  { text: '  hudOverlay={<ShotHeading text={title} />}' },
  { text: '/>' },
];

/**
 * Visual-first floating 3D product/code showcase slab with 135deg specular rim,
 * 3-tier contact/ambient/bleed shadow, diagonal sheen sweep, Catmull-Rom cursor
 * click ripples, and <=5 word isolated HUD headline.
 */
export const Hero3DUiShot: React.FC<Hero3DUiShotProps> = ({
  kicker,
  headline,
  accentWords = [],
  slabVariant,
  contentMode = 'studio-ui',
  windowTitle = 'rea-studio.tsx',
  statusBadge = 'LIVE 60FPS',
  ctaLabel = 'Upgrade Stage',
  command = 'rea compile-shots --cinematic',
  lines = [
    { text: '[PASS] 3-plane depth parallax mounted', tone: 'success' },
    { text: '[PASS] Settled typography locked at 1.0x', tone: 'accent' },
    { text: '[PASS] Debounced SFX >= 0.35s verified', tone: 'success' },
  ],
  codeLines = DEFAULT_STUDIO_CODE,
  floatingChips = [],
  cursorWaypoints,
  backdropVariant = 'caustic-prism',
  enterRotateXDeg = 7.5,
  enterRotateYDeg = -9.5,
  resolvedCues = {},
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { theme, isVertical, typeScale } = useBrandTheme();
  const bounds = useSafeStageBounds();

  const clickAt = resolvedCues.clickAt ?? resolvedCues.actionAt ?? 28;
  const isActivated = frame >= clickAt;
  const activeP = spring({
    frame: Math.max(0, frame - clickAt),
    fps,
    config: CINEMATIC_SPRINGS.microPop,
  });

  const defaultWaypoints: CursorWaypoint[] =
    contentMode === 'code'
      ? [
          { frame: 4, x: 24, y: 78 },
          { frame: Math.max(14, clickAt - 8), x: 46, y: 56 },
          { frame: clickAt, x: isVertical ? 54 : 62, y: 84, click: true, label: 'Target Lock', holdFrames: 18 },
        ]
      : [
          { frame: 4, x: 22, y: 76 },
          { frame: Math.max(14, clickAt - 9), x: isVertical ? 44 : 58, y: 58 },
          {
            frame: clickAt,
            x: isVertical ? 52 : 76,
            y: isVertical ? 88 : 86,
            click: true,
            label: clampWordBoundary(ctaLabel, 3, 20),
            holdFrames: 18,
          },
        ];

  const resolvedWaypoints = cursorWaypoints ?? defaultWaypoints;
  const resolvedVariant: HeroSlabVariant =
    slabVariant ?? (contentMode === 'terminal' ? 'terminal-pro' : 'glass-window');

  const safeChips = floatingChips.slice(0, 3).map((chip) => ({
    ...chip,
    label: clampWordBoundary(chip.label, 3, 22),
  }));

  const slabHeight = isVertical ? 880 : 690;
  const typedChars = Math.min(command.length, Math.floor(Math.max(0, frame - 2) * 2.6));
  const doneTypingFrame = 2 + Math.ceil(command.length / 2.6);
  const caretOn = Math.floor(frame / 14) % 2 === 0;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <CinematicCameraStage
        rigPreset="linear-slab"
        dollyFrom={0.95}
        dollyTo={1.0}
        tiltXDeg={0}
        tiltYDeg={0}
        vectorContinuity={
          durationFrames ? { enterScale: 0.94, exitScale: 1.05, durationFrames, exitWindowFrames: 10 } : undefined
        }
        backdrop={<AmbientDepthLayers variant={backdropVariant} />}
        hudOverlay={
          <CinematicShotHud
            kicker={kicker}
            headline={headline}
            accentWords={accentWords}
            statusPill={isActivated ? '3D RIG ACTIVE' : statusBadge}
          />
        }
      >
        <div
          style={{
            position: 'absolute',
            top: bounds.top,
            bottom: bounds.bottom,
            left: bounds.left,
            right: bounds.right,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <HeroUiDevice3D
            variant={resolvedVariant}
            title={windowTitle}
            statusBadge={isActivated ? 'ACTIVE' : statusBadge}
            width={isVertical ? '100%' : 'min(100%, 1420px)'}
            height={slabHeight}
            enterRotateXDeg={enterRotateXDeg}
            enterRotateYDeg={enterRotateYDeg}
            restRotateXDeg={0}
            restRotateYDeg={0}
            specularSheen={true}
            backgroundSpotlight={true}
            cursorWaypoints={resolvedWaypoints}
            floatingChips={safeChips}
          >
            {contentMode === 'studio-ui' && (
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  padding: isVertical ? 28 : 38,
                  boxSizing: 'border-box',
                  display: 'flex',
                  flexDirection: isVertical ? 'column' : 'row',
                  gap: isVertical ? 24 : 32,
                }}
              >
                {/* Left / Top: Live Animated 3D Stage & Easing Curve Canvas */}
                <div
                  style={{
                    flex: 1.35,
                    borderRadius: 16,
                    border: `1px solid ${hexToRgba(theme.colors.accent, isActivated ? 0.55 : 0.25)}`,
                    background: theme.isDark
                      ? `radial-gradient(circle at 50% 44%, ${hexToRgba(theme.colors.accent, isActivated ? 0.2 : 0.1)}, rgba(6, 10, 22, 0.92))`
                      : `radial-gradient(circle at 50% 44%, ${hexToRgba(theme.colors.accent, 0.14)}, ${theme.colors.bgSoft})`,
                    position: 'relative',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: 24,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span
                      style={{
                        fontFamily: theme.typography.monoFont,
                        fontSize: Math.round(15 * typeScale),
                        fontWeight: 700,
                        color: theme.colors.accentText,
                        letterSpacing: '0.06em',
                      }}
                    >
                      {isActivated ? 'STAGE / 3D DEPTH' : 'STAGE / PREVIEW'}
                    </span>
                    <span
                      style={{
                        fontFamily: theme.typography.monoFont,
                        fontSize: Math.round(14 * typeScale),
                        color: theme.colors.inkMuted,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {`F${String(frame).padStart(3, '0')}`}
                    </span>
                  </div>

                  {/* Animated Orbital Wireframe + Bezier Sweep SVG */}
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width={isVertical ? 380 : 420} height={isVertical ? 300 : 320} viewBox="0 0 420 320">
                      {/* Perspective grid horizon */}
                      {[0, 1, 2, 3, 4].map((idx) => (
                        <line
                          key={`h-${idx}`}
                          x1={20 + idx * 22}
                          y1={240 + idx * 16}
                          x2={400 - idx * 22}
                          y2={240 + idx * 16}
                          stroke={hexToRgba(theme.colors.accent, 0.18 + idx * 0.04)}
                          strokeWidth={1.5}
                        />
                      ))}

                      {/* Concentric floating 3D rings */}
                      {[0, 1, 2].map((ringIdx) => {
                        const pulse = deterministicPulse(frame, fps, 2.4, ringIdx * 0.7);
                        const rx = 128 - ringIdx * 32 + pulse * 6;
                        const ry = (54 - ringIdx * 12) * (isActivated ? 1 + activeP * 0.18 : 0.75);
                        const yCenter = 148 - ringIdx * (isActivated ? 26 * activeP : 8);
                        return (
                          <ellipse
                            key={`ring-${ringIdx}`}
                            cx={210}
                            cy={yCenter}
                            rx={rx}
                            ry={ry}
                            fill="none"
                            stroke={ringIdx === 0 ? theme.colors.accent : theme.colors.success}
                            strokeWidth={ringIdx === 0 ? 3 : 2}
                            strokeDasharray={ringIdx === 1 ? '8 6' : undefined}
                            opacity={0.45 + ringIdx * 0.22}
                          />
                        );
                      })}

                      {/* Central energy node */}
                      <circle
                        cx={210}
                        cy={124}
                        r={24 + deterministicPulse(frame, fps, 1.6, 0) * 5}
                        fill={hexToRgba(theme.colors.accent, 0.22)}
                        stroke={theme.colors.accent}
                        strokeWidth={2.5}
                      />
                      <circle cx={210} cy={124} r={8} fill="#FFFFFF" />
                    </svg>
                  </div>

                  {/* Live 14-bar deterministic frequency spectrum */}
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 52 }}>
                    {Array.from({ length: 14 }).map((_, i) => {
                      const wave = deterministicPulse(frame, fps, 1.4, i * 0.42);
                      const barPct = Math.round(24 + wave * (isActivated ? 72 : 42));
                      return (
                        <div
                          key={i}
                          style={{
                            flex: 1,
                            height: `${barPct}%`,
                            borderRadius: 4,
                            background: i % 3 === 0 ? theme.colors.accent : hexToRgba(theme.colors.accent, 0.42),
                          }}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Right / Bottom: Interactive Motion Curve & Clickable CTA */}
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 18,
                  }}
                >
                  {/* Spring Bezier Curve Card */}
                  <div
                    style={{
                      flex: 1,
                      borderRadius: 16,
                      border: `1px solid ${theme.colors.border}`,
                      backgroundColor: hexToRgba(theme.colors.surface, theme.isDark ? 0.55 : 0.72),
                      padding: 22,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div
                      style={{
                        fontFamily: theme.typography.monoFont,
                        fontSize: Math.round(14 * typeScale),
                        fontWeight: 700,
                        color: theme.colors.inkMuted,
                        letterSpacing: '0.06em',
                      }}
                    >
                      SPRING CURVE
                    </div>

                    <svg width="100%" height={isVertical ? 140 : 210} viewBox="0 0 320 160">
                      <path
                        d="M 20 138 C 72 138, 92 18, 174 26 C 232 32, 260 28, 300 28"
                        fill="none"
                        stroke={hexToRgba(theme.colors.inkMuted, 0.25)}
                        strokeWidth={3}
                      />
                      <path
                        d="M 20 138 C 72 138, 92 18, 174 26 C 232 32, 260 28, 300 28"
                        pathLength={1}
                        fill="none"
                        stroke={theme.colors.accent}
                        strokeWidth={4}
                        strokeLinecap="round"
                        strokeDasharray={1}
                        strokeDashoffset={1 - clamp01(spring({ frame: Math.max(0, frame - 4), fps, config: CINEMATIC_SPRINGS.dataPulse }))}
                      />
                      {/* Animated Playhead Marker along curve */}
                      {(() => {
                        const t = ((frame % 75) / 75);
                        const px = 20 + t * 280;
                        const py = 138 - Math.pow(Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.5), 1.4) * 110;
                        return (
                          <circle
                            cx={px}
                            cy={py}
                            r={7}
                            fill="#FFFFFF"
                            stroke={theme.colors.accent}
                            strokeWidth={3}
                          />
                        );
                      })()}
                    </svg>

                    <div style={{ display: 'flex', gap: 10 }}>
                      <span
                        style={{
                          padding: '5px 12px',
                          borderRadius: 999,
                          backgroundColor: theme.colors.accentWash,
                          color: theme.colors.accentText,
                          fontFamily: theme.typography.monoFont,
                          fontSize: 13,
                          fontWeight: 700,
                        }}
                      >
                        k=180 c=18
                      </span>
                      <span
                        style={{
                          padding: '5px 12px',
                          borderRadius: 999,
                          backgroundColor: theme.colors.successWash,
                          color: theme.colors.success,
                          fontFamily: theme.typography.monoFont,
                          fontSize: 13,
                          fontWeight: 700,
                        }}
                      >
                        1.0x LOCK
                      </span>
                    </div>
                  </div>

                  {/* Interactive Action Button Target */}
                  <div
                    style={{
                      borderRadius: 14,
                      padding: '18px 24px',
                      background: isActivated
                        ? theme.colors.accentGradient
                        : hexToRgba(theme.colors.accent, theme.isDark ? 0.16 : 0.12),
                      border: `2px solid ${theme.colors.accent}`,
                      color: isActivated ? theme.colors.accentInk : theme.colors.ink,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontFamily: theme.typography.monoFont,
                      fontSize: Math.round(18 * typeScale),
                      fontWeight: 800,
                      boxShadow: isActivated
                        ? `0 0 32px ${hexToRgba(theme.colors.accent, 0.45)}`
                        : 'none',
                    }}
                  >
                    <span>{clampWordBoundary(ctaLabel, 3, 24)}</span>
                    <span>{isActivated ? 'ACTIVE ✓' : 'RUN ->'}</span>
                  </div>
                </div>
              </div>
            )}

            {contentMode === 'code' && (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  padding: isVertical ? '28px 22px' : '40px 44px',
                  boxSizing: 'border-box',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  gap: isVertical ? 14 : 18,
                  fontFamily: theme.typography.monoFont,
                  fontSize: Math.round((isVertical ? 20 : 25) * typeScale),
                  lineHeight: 1.5,
                }}
              >
                {codeLines.slice(0, 7).map((line, idx) => {
                  const lineP = spring({
                    frame: Math.max(0, frame - 4 - idx * 3),
                    fps,
                    config: SHOT_SPRINGS.snappy,
                  });
                  const isSpotlit = Boolean(line.highlight) && isActivated;
                  const dimFactor = isActivated && !line.highlight ? 0.46 : 1;
                  return (
                    <div
                      key={`${idx}-${line.text}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 18,
                        padding: '10px 18px',
                        borderRadius: 10,
                        backgroundColor: isSpotlit
                          ? hexToRgba(theme.colors.accent, theme.isDark ? 0.18 : 0.14)
                          : 'transparent',
                        borderLeft: isSpotlit
                          ? `4px solid ${theme.colors.accent}`
                          : '4px solid transparent',
                        opacity: interpolate(lineP, [0, 0.4, 1], [0, 0.9, 1], { extrapolateRight: 'clamp' }) * dimFactor,
                        overflow: 'hidden',
                      }}
                    >
                      <span
                        style={{
                          minWidth: 32,
                          color: isSpotlit ? theme.colors.accent : theme.colors.inkMuted,
                          fontWeight: 700,
                          userSelect: 'none',
                        }}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span
                        style={{
                          color: isSpotlit ? theme.colors.ink : theme.colors.inkMuted,
                          fontWeight: isSpotlit ? 700 : 500,
                          whiteSpace: 'pre-wrap',
                          overflowWrap: 'anywhere',
                        }}
                      >
                        {line.text}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {contentMode === 'terminal' && (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  padding: isVertical ? '28px 24px' : '40px 44px',
                  boxSizing: 'border-box',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  gap: 18,
                  fontFamily: theme.typography.monoFont,
                  fontSize: Math.round((isVertical ? 20 : 25) * typeScale),
                  lineHeight: 1.5,
                }}
              >
                <div style={{ color: theme.colors.terminalInk, overflowWrap: 'anywhere' }}>
                  <span style={{ color: theme.colors.accent, fontWeight: 800 }}>$ </span>
                  <span>{command.slice(0, typedChars)}</span>
                  <span style={{ opacity: caretOn ? 1 : 0, color: theme.colors.accent }}>_</span>
                </div>

                {lines.slice(0, 4).map((line, idx) => {
                  const appearAt = doneTypingFrame + 4 + idx * 6;
                  if (frame < appearAt) return null;
                  const lp = spring({
                    frame: Math.max(0, frame - appearAt),
                    fps,
                    config: SHOT_SPRINGS.snappy,
                  });
                  const col =
                    line.tone === 'success'
                      ? '#4ADE80'
                      : line.tone === 'danger'
                      ? '#FB7185'
                      : line.tone === 'accent'
                      ? theme.colors.accent
                      : theme.colors.terminalMuted;
                  return (
                    <div
                      key={`${idx}-${line.text}`}
                      style={{
                        color: col,
                        opacity: interpolate(lp, [0, 0.4, 1], [0, 0.9, 1]),
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {line.text}
                    </div>
                  );
                })}
              </div>
            )}
          </HeroUiDevice3D>
        </div>
      </CinematicCameraStage>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 2. CinematicFocusShot (`cinematic-focus`)
// ---------------------------------------------------------------------------

export interface CinematicFocusShotProps {
  kicker?: string;
  headline: string;
  accentWords?: string[];
  rigPreset?: CameraRigPresetId;
  backdropVariant?: AmbientBackdropVariant;
  sceneMode?: 'inspector' | 'terminal';
  focusTarget?: {
    x: number;
    y: number;
    scale?: number;
    pushAtFrame?: number;
    rackBlurPx?: number;
  };
  command?: string;
  badge?: string;
  resolvedCues?: Record<string, number>;
  durationFrames?: number;
}

/**
 * Screen-Studio / Apple-Keynote dolly push-in stage with focal spotlight,
 * 3-plane parallax backdrop, Catmull-Rom cursor target click, and crisp
 * 1.0x settled HUD headline outside camera zoom transforms.
 */
export const CinematicFocusShot: React.FC<CinematicFocusShotProps> = ({
  kicker,
  headline,
  accentWords = [],
  rigPreset = 'screen-studio',
  backdropVariant = 'orbital-blueprint',
  sceneMode = 'inspector',
  focusTarget,
  command = 'npx rea render CinematicVisual16x9 --png',
  badge = '60FPS READY',
  resolvedCues = {},
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { theme, isVertical, typeScale } = useBrandTheme();
  const bounds = useSafeStageBounds();

  const pushAt = focusTarget?.pushAtFrame ?? resolvedCues.focusAt ?? resolvedCues.clickAt ?? 24;
  const targetX = focusTarget?.x ?? 0.5;
  const targetY = focusTarget?.y ?? 0.5;
  const targetScale = focusTarget?.scale ?? (isVertical ? 1.24 : 1.32);
  const rackBlurPx = focusTarget?.rackBlurPx ?? 3.0;

  // Keep outer camera stage centered inside safe padding so zoomed elements never clip HUD or edges
  const outerFocusPoints: CameraKeyframe[] = [
    {
      frame: 0,
      targetX: 0.5,
      targetY: 0.5,
      targetScale: 0.96,
      rotateXDeg: 2.2,
      rotateYDeg: -2.8,
    },
    {
      frame: Math.min(12, Math.max(4, Math.floor(pushAt * 0.4))),
      targetX: 0.5,
      targetY: 0.5,
      targetScale: 1.0,
      rotateXDeg: 0,
      rotateYDeg: 0,
    },
    {
      frame: pushAt,
      targetX,
      targetY,
      targetScale: sceneMode === 'terminal' ? 1.04 : 1.0,
      rotateXDeg: 0,
      rotateYDeg: 0,
      rackBlurPx: sceneMode === 'terminal' ? rackBlurPx * 0.6 : 0,
    },
  ];

  // Internal viewport focal zoom (clipped inside inspector canvas, zero HUD overlap)
  const innerZoomP = clamp01(
    spring({
      frame: Math.max(0, frame - pushAt),
      fps,
      config: CINEMATIC_SPRINGS.dollyPush,
    })
  );
  const innerViewportScale = sceneMode === 'inspector' ? 1 + (targetScale - 1) * innerZoomP : 1;
  const innerRackBlur =
    sceneMode === 'inspector' && innerZoomP > 0.02 && innerZoomP < 0.98
      ? Math.sin(innerZoomP * Math.PI) * rackBlurPx
      : 0;

  const isLocked = frame >= pushAt + 4;
  const typedCount = Math.min(command.length, Math.floor(Math.max(0, frame - 2) * 2.5));
  const progressRatio = clamp01(
    spring({ frame: Math.max(0, frame - 10), fps, config: CINEMATIC_SPRINGS.dataPulse })
  );

  const clickX = sceneMode === 'terminal' ? (isVertical ? 76 : 84) : isVertical ? 54 : 68;
  const clickY = sceneMode === 'terminal' ? (isVertical ? 65 : 64) : isVertical ? 64 : 52;
  const cursorWaypoints: CursorWaypoint[] = [
    { frame: 4, x: 22, y: 26 },
    { frame: Math.max(12, pushAt - 6), x: Math.round((22 + clickX) / 2), y: Math.round((26 + clickY) / 2) - 6 },
    {
      frame: pushAt,
      x: clickX,
      y: clickY,
      click: true,
      label: clampWordBoundary(badge, 3, 20),
      holdFrames: 24,
    },
  ];

  const inspectorLayers = [
    { id: 'far', name: 'Far Caustics', depth: '0.2x' },
    { id: 'mid', name: 'Light Shards', depth: '0.6x' },
    { id: 'hero', name: 'Focal Target', depth: '1.0x', active: true },
    { id: 'fg', name: 'Rim Bokeh', depth: '1.3x' },
  ];

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <CinematicCameraStage
        rigPreset={rigPreset}
        focusPoints={outerFocusPoints}
        spotlightRadiusPx={isVertical ? 280 : 380}
        vectorContinuity={
          durationFrames ? { enterScale: 0.95, exitScale: 1.04, durationFrames, exitWindowFrames: 10 } : undefined
        }
        backdrop={<AmbientDepthLayers variant={backdropVariant} />}
        hudOverlay={
          <CinematicShotHud
            kicker={kicker}
            headline={headline}
            accentWords={accentWords}
            statusPill={isLocked ? `${targetScale.toFixed(2)}x FOCUS` : 'DOLLY PUSH'}
          />
        }
      >
        <div
          style={{
            position: 'absolute',
            top: bounds.top,
            bottom: bounds.bottom,
            left: bounds.left,
            right: bounds.right,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: isVertical ? '100%' : 'min(100%, 1400px)',
              height: isVertical ? 1020 : 680,
              borderRadius: theme.radii.window + 4,
              padding: 1.5,
              background: theme.isDark
                ? `linear-gradient(135deg, rgba(255,255,255,0.24) 0%, ${hexToRgba(theme.colors.accent, 0.25)} 50%, rgba(255,255,255,0.04) 100%)`
                : `linear-gradient(135deg, rgba(255,255,255,0.96) 0%, ${hexToRgba(theme.colors.ink, 0.16)} 100%)`,
              boxShadow: theme.colors.shadowElevated,
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: '100%',
                borderRadius: theme.radii.window + 2.5,
                backgroundColor: sceneMode === 'terminal' ? theme.colors.terminalBg : theme.colors.surface,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: isVertical ? 'column' : 'row',
              }}
            >
              {sceneMode === 'inspector' ? (
                <>
                  {/* Left Layer Tree */}
                  <div
                    style={{
                      width: isVertical ? '100%' : 380,
                      borderRight: isVertical ? 'none' : `1px solid ${theme.colors.border}`,
                      borderBottom: isVertical ? `1px solid ${theme.colors.border}` : 'none',
                      padding: 26,
                      display: 'flex',
                      flexDirection: isVertical ? 'row' : 'column',
                      flexWrap: 'wrap',
                      gap: 12,
                      boxSizing: 'border-box',
                    }}
                  >
                    {inspectorLayers.map((layer) => {
                      const active = Boolean(layer.active) && isLocked;
                      return (
                        <div
                          key={layer.id}
                          style={{
                            flex: isVertical ? '1 1 45%' : undefined,
                            padding: '14px 16px',
                            borderRadius: 12,
                            backgroundColor: active ? theme.colors.accentWash : theme.colors.bgSoft,
                            border: `1.5px solid ${active ? theme.colors.accent : theme.colors.border}`,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 8,
                          }}
                        >
                          <span
                            style={{
                              fontFamily: theme.typography.headingFont,
                              fontSize: Math.round(18 * typeScale),
                              fontWeight: 700,
                              color: theme.colors.ink,
                            }}
                          >
                            {layer.name}
                          </span>
                          <span
                            style={{
                              fontFamily: theme.typography.monoFont,
                              fontSize: 14,
                              fontWeight: 700,
                              color: active ? theme.colors.accentText : theme.colors.inkMuted,
                            }}
                          >
                            {layer.depth}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Focal Viewport Canvas (clipped internal Screen Studio zoom) */}
                  <div
                    style={{
                      flex: 1,
                      position: 'relative',
                      overflow: 'hidden',
                      padding: 28,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: theme.isDark
                        ? `radial-gradient(circle at 56% 50%, ${hexToRgba(theme.colors.accent, 0.16)}, transparent 68%)`
                        : `radial-gradient(circle at 56% 50%, ${hexToRgba(theme.colors.accent, 0.12)}, transparent 68%)`,
                    }}
                  >
                    <div
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transformOrigin: '55% 51%',
                        transform:
                          Math.abs(innerViewportScale - 1) < 0.002
                            ? 'none'
                            : `scale(${innerViewportScale.toFixed(4)})`,
                        filter: innerRackBlur > 0.1 ? `blur(${innerRackBlur.toFixed(2)}px)` : 'none',
                      }}
                    >
                      <svg width="100%" height="100%" viewBox="0 0 680 460">
                        {/* Optical Reticle Rings */}
                        {[180, 124, 68].map((r, idx) => (
                          <circle
                            key={r}
                            cx={374}
                            cy={235}
                            r={r + deterministicPulse(frame, fps, 2.2, idx * 0.6) * 5}
                            fill="none"
                            stroke={hexToRgba(theme.colors.accent, 0.22 + idx * 0.2)}
                            strokeWidth={idx === 2 ? 3 : 1.5}
                            strokeDasharray={idx === 1 ? '10 6' : undefined}
                          />
                        ))}

                        {/* Focal Target Crosshair */}
                        <line x1={254} y1={235} x2={494} y2={235} stroke={hexToRgba(theme.colors.accent, 0.35)} strokeWidth={1.5} />
                        <line x1={374} y1={115} x2={374} y2={355} stroke={hexToRgba(theme.colors.accent, 0.35)} strokeWidth={1.5} />

                        {/* Focal Pill Node */}
                        <rect
                          x={284}
                          y={203}
                          width={180}
                          height={64}
                          rx={16}
                          fill={theme.isDark ? '#0D1322' : '#FFFFFF'}
                          stroke={isLocked ? theme.colors.accent : theme.colors.borderStrong}
                          strokeWidth={isLocked ? 3 : 1.8}
                        />
                        <text
                          x={374}
                          y={242}
                          textAnchor="middle"
                          fill={theme.colors.ink}
                          fontSize={22}
                          fontFamily={theme.typography.monoFont}
                          fontWeight={800}
                        >
                          {isLocked ? 'FOCAL LOCK' : 'SCANNING'}
                        </text>
                      </svg>
                    </div>
                  </div>
                </>
              ) : (
                /* Terminal Finale Push-In Mode */
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    padding: isVertical ? '36px 28px' : '54px 64px',
                    boxSizing: 'border-box',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    gap: 32,
                  }}
                >
                  <div
                    style={{
                      fontFamily: theme.typography.monoFont,
                      fontSize: Math.round((isVertical ? 23 : 28) * typeScale),
                      fontWeight: 700,
                      color: theme.colors.terminalInk,
                      overflowWrap: 'anywhere',
                    }}
                  >
                    <span style={{ color: theme.colors.accent }}>$ </span>
                    {command.slice(0, typedCount)}
                  </div>

                  {/* Render Progress Bar */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div
                      style={{
                        height: 22,
                        borderRadius: 999,
                        backgroundColor: 'rgba(255,255,255,0.08)',
                        overflow: 'hidden',
                        border: `1px solid ${theme.colors.terminalBorder}`,
                      }}
                    >
                      <div
                        style={{
                          width: `${Math.round(progressRatio * 100)}%`,
                          height: '100%',
                          borderRadius: 999,
                          background: theme.colors.accentGradient,
                        }}
                      />
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontFamily: theme.typography.monoFont,
                        fontSize: Math.round((isVertical ? 20 : 23) * typeScale),
                      }}
                    >
                      <span style={{ color: '#4ADE80', fontWeight: 700 }}>
                        {isLocked ? '✓ FRAMES VERIFIED' : 'RENDERING STREAM...'}
                      </span>
                      <span
                        style={{
                          padding: '8px 18px',
                          borderRadius: 999,
                          backgroundColor: hexToRgba('#22C55E', 0.16),
                          border: '1.5px solid #22C55E',
                          color: '#4ADE80',
                          fontWeight: 800,
                        }}
                      >
                        {clampWordBoundary(badge, 3, 20)}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <AnimatedCursor waypoints={cursorWaypoints} accentColor={theme.colors.accent} />
            </div>
          </div>
        </div>
      </CinematicCameraStage>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 3. DataFlowStreamShot (`data-flow-stream`)
// ---------------------------------------------------------------------------

export interface DataFlowStreamShotProps {
  kicker?: string;
  headline: string;
  accentWords?: string[];
  nodes: Array<Omit<StreamNode, 'x' | 'y'> & { x?: number; y?: number }>;
  edges: StreamEdge[];
  diagramTitle?: string;
  backdropVariant?: AmbientBackdropVariant;
  resolvedCues?: Record<string, number>;
  durationFrames?: number;
}

function resolveResponsiveNodes(
  nodes: Array<Omit<StreamNode, 'x' | 'y'> & { x?: number; y?: number }>,
  isVertical: boolean,
  surgeFrame: number
): StreamNode[] {
  const count = Math.max(1, nodes.length);
  return nodes.map((n, idx) => {
    const t = count === 1 ? 0.5 : idx / (count - 1);
    const autoX = isVertical
      ? idx % 2 === 0
        ? 30
        : 70
      : 14 + t * 72;
    const autoY = isVertical
      ? 14 + t * 72
      : idx % 2 === 0
      ? 36
      : 64;

    const pulseFrames = n.pulseAtFrames ?? (idx >= 1 ? [surgeFrame + (idx - 1) * 6] : undefined);
    return {
      ...n,
      label: clampWordBoundary(n.label, 3, 24),
      sublabel: n.sublabel ? clampWordBoundary(n.sublabel, 3, 24) : undefined,
      x: n.x ?? autoX,
      y: n.y ?? autoY,
      enterFrame: n.enterFrame ?? idx * 5,
      pulseAtFrames: pulseFrames,
      continuousSonar: n.continuousSonar ?? idx === count - 1,
    };
  });
}

/**
 * Animated Bezier packet-flow architecture shot using VisualStreamDiagram
 * (`pathLength={1}` draw, B(t) tangent capsules + trailing wakes, sonar arrival rings)
 * with automatic 16:9 horizontal <-> 9:16 vertical S-curve layout adaptation.
 */
export const DataFlowStreamShot: React.FC<DataFlowStreamShotProps> = ({
  kicker,
  headline,
  accentWords = [],
  nodes,
  edges,
  diagramTitle = 'LIVE PIPELINE',
  backdropVariant = 'caustic-prism',
  resolvedCues = {},
  durationFrames,
}) => {
  const { isVertical } = useBrandTheme();
  const bounds = useSafeStageBounds();

  const surgeFrame = resolvedCues.surgeAt ?? resolvedCues.packetAt ?? 26;
  const resolvedNodes = resolveResponsiveNodes(nodes, isVertical, surgeFrame);
  const resolvedEdges: StreamEdge[] = edges.map((e, idx) => ({
    ...e,
    curveOffset: e.curveOffset ?? (idx % 2 === 0 ? -52 : 52),
    packetCount: e.packetCount ?? 2,
    packetPeriodFrames: e.packetPeriodFrames ?? 58,
    label: e.label ? clampWordBoundary(e.label, 3, 20) : undefined,
  }));

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <CinematicCameraStage
        rigPreset="vox-data"
        dollyFrom={0.95}
        dollyTo={1.0}
        tiltXDeg={2.2}
        tiltYDeg={-2.8}
        vectorContinuity={
          durationFrames ? { enterScale: 0.95, exitScale: 1.04, durationFrames, exitWindowFrames: 10 } : undefined
        }
        backdrop={<AmbientDepthLayers variant={backdropVariant} />}
        hudOverlay={
          <CinematicShotHud
            kicker={kicker}
            headline={headline}
            accentWords={accentWords}
            statusPill="STREAM SYNC"
          />
        }
      >
        <div
          style={{
            position: 'absolute',
            top: bounds.top,
            bottom: bounds.bottom,
            left: bounds.left,
            right: bounds.right,
          }}
        >
          <VisualStreamDiagram
            nodes={resolvedNodes}
            edges={resolvedEdges}
            coordMode="percent"
            showPacketWake={true}
            sonarOnPacketArrival={true}
            title={clampWordBoundary(diagramTitle, 4, 30)}
          />
        </div>
      </CinematicCameraStage>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 4. KineticMetricOrbShot (`kinetic-metric-orb`)
// ---------------------------------------------------------------------------

export interface TelemetryBarItem {
  label: string;
  value: number;
  maxValue?: number;
  unit?: string;
  highlight?: boolean;
}

export interface KineticMetricOrbShotProps {
  kicker?: string;
  headline: string;
  accentWords?: string[];
  value: number;
  max?: number;
  decimals?: number;
  unit?: string;
  metricLabel: string;
  statusTag?: string;
  tone?: 'accent' | 'success' | 'warn' | 'danger';
  mode?: 'orb' | 'orb-bars' | 'waveform-gauge';
  telemetryBars?: TelemetryBarItem[];
  backdropVariant?: AmbientBackdropVariant;
  resolvedCues?: Record<string, number>;
  durationFrames?: number;
}

/**
 * Vox / Kurzgesagt inspired animated SVG orbital telemetry gauge with
 * segmented ticks, orbiting energy satellite, optional animated comparison bars
 * or acoustic debounce waveform, and crisp settled numeric readout.
 */
export const KineticMetricOrbShot: React.FC<KineticMetricOrbShotProps> = ({
  kicker,
  headline,
  accentWords = [],
  value,
  max = 100,
  decimals,
  unit = '%',
  metricLabel,
  statusTag,
  tone = 'accent',
  mode = 'orb',
  telemetryBars = [],
  backdropVariant = 'orbital-blueprint',
  resolvedCues = {},
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { theme, isVertical, typeScale } = useBrandTheme();
  const bounds = useSafeStageBounds();

  const sweepP = clamp01(
    spring({ frame: Math.max(0, frame - 4), fps, config: CINEMATIC_SPRINGS.dataPulse })
  );
  const lockAt = resolvedCues.lockAt ?? 24;
  const lockElapsed = frame - lockAt;
  const lockP = lockElapsed >= 0 && lockElapsed <= 28 ? clamp01(lockElapsed / 28) : -1;

  const targetRatio = clamp01(value / Math.max(0.001, max));
  const currentRatio = targetRatio * sweepP;
  const resolvedDecimals = decimals ?? (value % 1 === 0 ? 0 : 1);
  const displayNumber = (value * sweepP).toFixed(resolvedDecimals);

  const toneColor =
    tone === 'success'
      ? theme.colors.success
      : tone === 'warn'
      ? theme.colors.warn
      : tone === 'danger'
      ? theme.colors.danger
      : theme.colors.accent;

  const hasSidePanel = mode === 'orb-bars' || mode === 'waveform-gauge' || telemetryBars.length > 0;
  const orbSize = isVertical ? (hasSidePanel ? 430 : 540) : hasSidePanel ? 460 : 520;
  const cx = orbSize / 2;
  const cy = orbSize / 2;
  const mainRadius = orbSize * 0.36;
  const orbitRadius = orbSize * 0.44;
  const strokeW = Math.round(orbSize * 0.055);
  const tickCount = 36;

  // Deterministic satellite angle
  const orbitAngleRad = ((frame / Math.max(1, fps)) * 0.95) - Math.PI / 2;
  const satX = cx + Math.cos(orbitAngleRad) * orbitRadius;
  const satY = cy + Math.sin(orbitAngleRad) * orbitRadius;

  const safeMetricLabel = clampWordBoundary(metricLabel, 3, 24);
  const safeStatusTag = statusTag ? clampWordBoundary(statusTag, 3, 24) : undefined;
  const peakBarVal = Math.max(...telemetryBars.map((b) => b.maxValue ?? b.value), 100);

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <CinematicCameraStage
        rigPreset="apple-dolly"
        dollyFrom={0.94}
        dollyTo={1.0}
        tiltXDeg={2.5}
        tiltYDeg={-3.0}
        vectorContinuity={
          durationFrames ? { enterScale: 0.94, exitScale: 1.04, durationFrames, exitWindowFrames: 10 } : undefined
        }
        backdrop={<AmbientDepthLayers variant={backdropVariant} accentColor={toneColor} />}
        hudOverlay={
          <CinematicShotHud
            kicker={kicker}
            headline={headline}
            accentWords={accentWords}
            statusPill={safeStatusTag}
            tone={tone === 'warn' ? 'accent' : tone}
            align={hasSidePanel ? 'left' : 'center'}
          />
        }
      >
        <div
          style={{
            position: 'absolute',
            top: bounds.top,
            bottom: bounds.bottom,
            left: bounds.left,
            right: bounds.right,
            display: 'flex',
            flexDirection: isVertical || !hasSidePanel ? 'column' : 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: isVertical ? 28 : 56,
          }}
        >
          {/* SVG Orbital Gauge Centerpiece */}
          <div
            style={{
              position: 'relative',
              width: orbSize,
              height: orbSize,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg width={orbSize} height={orbSize} viewBox={`0 0 ${orbSize} ${orbSize}`}>
              {/* Outer rotating dashed guide ring */}
              <circle
                cx={cx}
                cy={cy}
                r={orbitRadius}
                fill="none"
                stroke={hexToRgba(toneColor, 0.24)}
                strokeWidth={1.6}
                strokeDasharray="6 8"
                transform={`rotate(${((frame / Math.max(1, fps)) * 12).toFixed(2)} ${cx} ${cy})`}
              />

              {/* 36 Radial Telemetry Ticks */}
              {Array.from({ length: tickCount }).map((_, idx) => {
                const frac = idx / tickCount;
                const ang = frac * Math.PI * 2 - Math.PI / 2;
                const rInner = mainRadius + strokeW * 0.78;
                const rOuter = rInner + (idx % 3 === 0 ? 14 : 8);
                const lit = frac <= currentRatio;
                return (
                  <line
                    key={idx}
                    x1={cx + Math.cos(ang) * rInner}
                    y1={cy + Math.sin(ang) * rInner}
                    x2={cx + Math.cos(ang) * rOuter}
                    y2={cy + Math.sin(ang) * rOuter}
                    stroke={lit ? toneColor : hexToRgba(theme.colors.inkMuted, 0.25)}
                    strokeWidth={idx % 3 === 0 ? 3 : 1.8}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Base Track Arc */}
              <circle
                cx={cx}
                cy={cy}
                r={mainRadius}
                fill="none"
                stroke={hexToRgba(theme.colors.inkMuted, 0.16)}
                strokeWidth={strokeW}
              />

              {/* Normalized pathLength={1} Active Sweeping Gauge */}
              <circle
                cx={cx}
                cy={cy}
                r={mainRadius}
                pathLength={1}
                fill="none"
                stroke={toneColor}
                strokeWidth={strokeW}
                strokeLinecap="round"
                strokeDasharray="1"
                strokeDashoffset={1 - currentRatio}
                transform={`rotate(-90 ${cx} ${cy})`}
                style={{
                  filter: `drop-shadow(0 0 14px ${hexToRgba(toneColor, 0.55)})`,
                }}
              />

              {/* Expanding Sonar Lock Ring */}
              {lockP >= 0 && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={mainRadius + lockP * 54}
                  fill="none"
                  stroke={toneColor}
                  strokeWidth={3 * (1 - lockP) + 0.5}
                  opacity={(1 - lockP) * 0.72}
                />
              )}

              {/* Orbiting Satellite Dot */}
              <circle cx={satX} cy={satY} r={10} fill={hexToRgba(toneColor, 0.28)} />
              <circle cx={satX} cy={satY} r={4.5} fill="#FFFFFF" stroke={toneColor} strokeWidth={2} />
            </svg>

            {/* Crisp Settled Center Telemetry Display */}
            <div
              style={{
                position: 'absolute',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                transform: 'none',
              }}
            >
              <div
                style={{
                  fontFamily: theme.typography.monoFont,
                  fontSize: Math.round(Math.min(76, orbSize * 0.165) * typeScale),
                  fontWeight: 800,
                  color: theme.colors.ink,
                  lineHeight: 1.0,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {displayNumber}
                <span style={{ color: toneColor }}>{unit}</span>
              </div>
              <div
                style={{
                  fontFamily: theme.typography.monoFont,
                  fontSize: Math.round(16 * typeScale),
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: theme.colors.inkMuted,
                }}
              >
                {safeMetricLabel}
              </div>
              {safeStatusTag && !hasSidePanel && (
                <div
                  style={{
                    marginTop: 6,
                    padding: '5px 12px',
                    borderRadius: 999,
                    backgroundColor: hexToRgba(toneColor, theme.isDark ? 0.2 : 0.14),
                    border: `1px solid ${hexToRgba(toneColor, 0.5)}`,
                    color: toneColor,
                    fontFamily: theme.typography.monoFont,
                    fontSize: Math.round(13 * typeScale),
                    fontWeight: 800,
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                  }}
                >
                  {safeStatusTag}
                </div>
              )}
            </div>
          </div>

          {/* Optional Side / Lower Animated Comparison Bars */}
          {mode === 'orb-bars' && telemetryBars.length > 0 && (
            <div
              style={{
                width: isVertical ? '100%' : 620,
                maxWidth: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: isVertical ? 20 : 26,
              }}
            >
              {telemetryBars.slice(0, 4).map((bar, idx) => {
                const bp = clamp01(
                  spring({
                    frame: Math.max(0, frame - 8 - idx * 5),
                    fps,
                    config: CINEMATIC_SPRINGS.dataPulse,
                  })
                );
                const pct = Math.max(4, Math.min(100, (bar.value / peakBarVal) * 100 * bp));
                const barLabel = clampWordBoundary(bar.label, 2, 22);
                const barTone = bar.highlight ? toneColor : theme.colors.inkMuted;
                return (
                  <div key={`${idx}-${barLabel}`} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <span
                        style={{
                          fontFamily: theme.typography.headingFont,
                          fontSize: Math.round((isVertical ? 24 : 26) * typeScale),
                          fontWeight: 700,
                          color: bar.highlight ? theme.colors.ink : theme.colors.inkMuted,
                        }}
                      >
                        {barLabel}
                      </span>
                      <span
                        style={{
                          fontFamily: theme.typography.monoFont,
                          fontSize: Math.round((isVertical ? 26 : 28) * typeScale),
                          fontWeight: 800,
                          color: barTone,
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {Math.round(bar.value * bp)}
                        {bar.unit ?? '%'}
                      </span>
                    </div>

                    <div
                      style={{
                        width: '100%',
                        height: 20,
                        borderRadius: 999,
                        backgroundColor: hexToRgba(theme.colors.surface, theme.isDark ? 0.72 : 0.85),
                        border: `1px solid ${hexToRgba(barTone, 0.28)}`,
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: '100%',
                          borderRadius: 999,
                          background: bar.highlight ? theme.colors.accentGradient : theme.colors.borderStrong,
                          boxShadow: bar.highlight ? `0 0 18px ${hexToRgba(toneColor, 0.45)}` : 'none',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Optional Acoustic Debounce Waveform Mode */}
          {mode === 'waveform-gauge' && (
            <div
              style={{
                width: isVertical ? '100%' : 620,
                maxWidth: '100%',
                borderRadius: theme.radii.card,
                padding: isVertical ? 22 : 30,
                backgroundColor: hexToRgba(theme.colors.surface, theme.isDark ? 0.84 : 0.92),
                border: `1.5px solid ${hexToRgba(toneColor, 0.35)}`,
                boxShadow: theme.colors.shadowElevated,
                display: 'flex',
                flexDirection: 'column',
                gap: 18,
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  style={{
                    fontFamily: theme.typography.monoFont,
                    fontSize: 15,
                    fontWeight: 700,
                    color: toneColor,
                    letterSpacing: '0.06em',
                  }}
                >
                  SFX TRANSIENT GATE
                </span>
                <span
                  style={{
                    fontFamily: theme.typography.monoFont,
                    fontSize: 14,
                    fontWeight: 700,
                    color: theme.colors.success,
                  }}
                >
                  {'>= 0.35s GAP'}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 112 }}>
                {Array.from({ length: 24 }).map((_, idx) => {
                  const isTransientPeak = idx === 3 || idx === 10 || idx === 17 || idx === 22;
                  const pulse = deterministicPulse(frame, fps, 1.5, idx * 0.48);
                  const hPct = isTransientPeak ? 68 + pulse * 28 : 16 + pulse * 24;
                  return (
                    <div
                      key={idx}
                      style={{
                        flex: 1,
                        height: `${Math.round(hPct)}%`,
                        borderRadius: 999,
                        backgroundColor: isTransientPeak ? toneColor : hexToRgba(theme.colors.inkMuted, 0.32),
                        boxShadow: isTransientPeak ? `0 0 12px ${hexToRgba(toneColor, 0.5)}` : 'none',
                      }}
                    />
                  );
                })}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: theme.typography.monoFont, fontSize: 14, color: theme.colors.inkMuted }}>
                {['0.00s SLAM', '0.45s POP', '0.92s SWIPE', '1.40s LOCK'].map((tag) => (
                  <span key={tag} style={{ fontWeight: 700 }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </CinematicCameraStage>
    </AbsoluteFill>
  );
};

export interface WebglHeroStageShotProps {
  kicker?: string;
  headline: string;
  accentWords?: string[];
  statusPill?: string;
  shader?: 'plasma' | 'aurora' | 'holo-grid';
  model?: R3fHeroModelKind;
  colorA?: string;
  colorB?: string;
  orbitSpeed?: number;
}

export const WebglHeroStageShot: React.FC<WebglHeroStageShotProps> = ({
  kicker = 'WebGL 3D Core',
  headline,
  accentWords = [],
  statusPill = '60 FPS R3F',
  shader = 'plasma',
  model = 'icosa-core',
  colorA,
  colorB,
  orbitSpeed = 0.7,
}) => {
  const { theme } = useBrandTheme();
  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: theme.colors.bg }}>
      <R3fShaderStage
        shader={shader}
        model={model}
        colorA={colorA || theme.colors.accent}
        colorB={colorB || theme.colors.success}
        orbitSpeed={orbitSpeed}
      />
      <CinematicShotHud
        kicker={kicker}
        headline={headline}
        accentWords={accentWords}
        statusPill={statusPill}
      />
    </AbsoluteFill>
  );
};

export interface SvgMorphShotProps {
  kicker?: string;
  headline: string;
  accentWords?: string[];
  statusPill?: string;
  fromPath?: string;
  toPath?: string;
  startPoints?: Array<[number, number]>;
  endPoints?: Array<[number, number]>;
  startFrame?: number;
  durationInFrames?: number;
}

export const SvgMorphShot: React.FC<SvgMorphShotProps> = ({
  kicker = 'Topological Morph',
  headline,
  accentWords = [],
  statusPill = 'Flubber + Manim',
  fromPath,
  toPath,
  startPoints,
  endPoints,
  startFrame = 10,
  durationInFrames = 36,
}) => {
  const { theme } = useBrandTheme();
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AmbientDepthLayers variant="orbital-blueprint" parallaxIntensity={0.7} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingTop: 120 }}>
        <div style={{ width: 420, height: 420 }}>
          <VectorMorphEngine
            fromPath={fromPath}
            toPath={toPath}
            startPoints={startPoints}
            endPoints={endPoints}
            strokeColor={theme.colors.accent}
            fillColor={hexToRgba(theme.colors.accent, 0.2)}
            startFrame={startFrame}
            durationInFrames={durationInFrames}
            curve="manim-smooth"
          />
        </div>
      </AbsoluteFill>
      <CinematicShotHud
        kicker={kicker}
        headline={headline}
        accentWords={accentWords}
        statusPill={statusPill}
      />
    </AbsoluteFill>
  );
};

export interface ShikiCodeMorphShotProps {
  kicker?: string;
  headline?: string;
  filename?: string;
  language?: BundledLanguage;
  shikiTheme?: BundledTheme;
  steps: ShikiCodeStep[];
  stepDurationFrames?: number;
  fontSize?: number;
}

export const ShikiCodeMorphShot: React.FC<ShikiCodeMorphShotProps> = ({
  kicker,
  headline,
  filename,
  language = 'typescript',
  shikiTheme = 'github-dark-default',
  steps,
  stepDurationFrames = 90,
  fontSize = 24,
}) => {
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AmbientDepthLayers variant="studio-grid" parallaxIntensity={0.5} />
      <AbsoluteFill style={{ paddingTop: headline ? 120 : 0 }}>
        <ShikiCodeStage
          filename={filename}
          language={language}
          theme={shikiTheme}
          steps={steps}
          stepDurationFrames={stepDurationFrames}
          fontSize={fontSize}
        />
      </AbsoluteFill>
      {headline && <CinematicShotHud kicker={kicker} headline={headline} />}
    </AbsoluteFill>
  );
};

export interface HyperFramesClipShotProps {
  kicker?: string;
  headline?: string;
  src: string;
  alphaMaskSrc?: string;
  startFrom?: number;
  endAt?: number;
  muted?: boolean;
}

export const HyperFramesClipShot: React.FC<HyperFramesClipShotProps> = ({
  kicker = 'HyperFrames Clip',
  headline,
  src,
  alphaMaskSrc,
  startFrom = 0,
  endAt,
  muted = false,
}) => {
  return (
    <HyperFramesClip
      src={src}
      alphaMaskSrc={alphaMaskSrc}
      startFrom={startFrom}
      endAt={endAt}
      muted={muted}
      hudSlot={headline ? <CinematicShotHud kicker={kicker} headline={headline} /> : undefined}
    />
  );
};

export interface ManimProofShotProps {
  kicker?: string;
  headline: string;
  videoSrc: string;
  formulaLabel?: string;
  muted?: boolean;
}

export const ManimProofShot: React.FC<ManimProofShotProps> = ({
  kicker = 'Manim Proof',
  headline,
  videoSrc,
  formulaLabel = 'Vector Calculus',
  muted = true,
}) => {
  const resolved = videoSrc.startsWith('http') || videoSrc.startsWith('/') ? videoSrc : staticFile(videoSrc);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: '#040712' }}>
      <OffthreadVideo
        src={resolved}
        muted={muted}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
      <CinematicShotHud kicker={kicker} headline={headline} statusPill={formulaLabel} />
    </AbsoluteFill>
  );
};

export interface LottieActorShotProps {
  kicker?: string;
  headline: string;
  src?: string;
  animationData?: LottieAnimationData;
  speed?: number;
  loop?: boolean;
}

export const LottieActorShot: React.FC<LottieActorShotProps> = ({
  kicker = 'Lottie Vector',
  headline,
  src,
  animationData,
  speed = 1,
  loop = true,
}) => {
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AmbientDepthLayers variant="minimal-silk" parallaxIntensity={0.6} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingTop: 110 }}>
        <div style={{ width: 520, height: 520 }}>
          <DeterministicLottiePlayer src={src} animationData={animationData} speed={speed} loop={loop} />
        </div>
      </AbsoluteFill>
      <CinematicShotHud kicker={kicker} headline={headline} />
    </AbsoluteFill>
  );
};

export interface RiveActorShotProps {
  kicker?: string;
  headline: string;
  src: string;
  artboard?: string;
  animationName?: string;
  stateMachine?: string;
  durationSec?: number;
}

export const RiveActorShot: React.FC<RiveActorShotProps> = ({
  kicker = 'Rive State Rig',
  headline,
  src,
  artboard,
  animationName,
  stateMachine,
  durationSec = 2,
}) => {
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AmbientDepthLayers variant="caustic-prism" parallaxIntensity={0.6} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingTop: 110 }}>
        <div style={{ width: 520, height: 520 }}>
          <DeterministicRivePlayer
            src={src}
            artboard={artboard}
            animationName={animationName}
            stateMachine={stateMachine}
            durationSec={durationSec}
          />
        </div>
      </AbsoluteFill>
      <CinematicShotHud kicker={kicker} headline={headline} />
    </AbsoluteFill>
  );
};
