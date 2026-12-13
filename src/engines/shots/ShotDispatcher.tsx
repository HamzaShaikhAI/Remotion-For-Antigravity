import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BrandStage, useBrandTheme } from '../design/BrandContext';
import { BrandDesignConfig, BrandPresetId, hexToRgba } from '../design/BrandThemeSolver';
import { CompiledShotTimeline, ResolvedShotSpec, WordTiming } from '../audio/WordTimingSolver';
import { DebouncedSfxTrack } from '../audio/DebouncedSfxTrack';
import { AmbientBackdropVariant, AmbientDepthLayers } from '../cinematic/index';
import {
  WordSlamShot,
  WordSlamShotProps,
  StrikeFlipShot,
  StrikeFlipShotProps,
  PickListShot,
  PickListShotProps,
} from './EditorialTypographyShots';
import {
  CompareColumnsShot,
  CompareColumnsShotProps,
  AnimatedBarsShot,
  AnimatedBarsShotProps,
  SvgGaugeShot,
  SvgGaugeShotProps,
  TokenMeterShot,
  TokenMeterShotProps,
} from './DataAndComparisonShots';
import {
  RoadmapPathShot,
  RoadmapPathShotProps,
  PaperReceiptShot,
  PaperReceiptShotProps,
  TrackTimelineShot,
  TrackTimelineShotProps,
} from './StoryAndProcessShots';
import {
  MockTerminalShot,
  MockTerminalShotProps,
  MockChatWindowShot,
  MockChatWindowShotProps,
  BrowserSpotlightShot,
  BrowserSpotlightShotProps,
} from './AppAndCodeMockShots';
import {
  CinematicFocusShot,
  CinematicFocusShotProps,
  Hero3DUiShot,
  Hero3DUiShotProps,
  DataFlowStreamShot,
  DataFlowStreamShotProps,
  KineticMetricOrbShot,
  KineticMetricOrbShotProps,
  WebglHeroStageShot,
  WebglHeroStageShotProps,
  SvgMorphShot,
  SvgMorphShotProps,
  ShikiCodeMorphShot,
  ShikiCodeMorphShotProps,
  HyperFramesClipShot,
  HyperFramesClipShotProps,
  ManimProofShot,
  ManimProofShotProps,
  LottieActorShot,
  LottieActorShotProps,
  RiveActorShot,
  RiveActorShotProps,
} from './CinematicShots';

export type ShotKind =
  | 'word-slam'
  | 'strike-flip'
  | 'pick-list'
  | 'compare'
  | 'bars'
  | 'gauge'
  | 'meter'
  | 'roadmap'
  | 'receipt'
  | 'tracks'
  | 'terminal'
  | 'chat'
  | 'spotlight'
  | 'cinematic-focus'
  | 'hero-3d-ui'
  | 'data-flow-stream'
  | 'kinetic-metric-orb'
  | 'webgl-hero-stage'
  | 'svg-morph'
  | 'shiki-code-morph'
  | 'hyperframes-clip'
  | 'manim-proof'
  | 'lottie-actor'
  | 'rive-actor';

const FULL_BLEED_KINDS = new Set<ShotKind>([
  'cinematic-focus',
  'hero-3d-ui',
  'data-flow-stream',
  'kinetic-metric-orb',
  'webgl-hero-stage',
  'svg-morph',
  'shiki-code-morph',
  'hyperframes-clip',
  'manim-proof',
  'lottie-actor',
  'rive-actor',
]);

export const ShotRenderer: React.FC<{ shot: ResolvedShotSpec }> = ({ shot }) => {
  const { safePadding, isVertical } = useBrandTheme();
  const props = shot.props || {};
  const cues = shot.resolvedCues || {};
  const kind = shot.kind as ShotKind;

  let content: React.ReactNode;
  switch (kind) {
    case 'word-slam':
      content = <WordSlamShot {...(props as unknown as WordSlamShotProps)} />;
      break;
    case 'strike-flip':
      content = <StrikeFlipShot {...(props as unknown as StrikeFlipShotProps)} resolvedCues={cues} />;
      break;
    case 'pick-list':
      content = <PickListShot {...(props as unknown as PickListShotProps)} resolvedCues={cues} />;
      break;
    case 'compare':
      content = <CompareColumnsShot {...(props as unknown as CompareColumnsShotProps)} resolvedCues={cues} />;
      break;
    case 'bars':
      content = <AnimatedBarsShot {...(props as unknown as AnimatedBarsShotProps)} />;
      break;
    case 'gauge':
      content = <SvgGaugeShot {...(props as unknown as SvgGaugeShotProps)} />;
      break;
    case 'meter':
      content = <TokenMeterShot {...(props as unknown as TokenMeterShotProps)} resolvedCues={cues} />;
      break;
    case 'roadmap':
      content = <RoadmapPathShot {...(props as unknown as RoadmapPathShotProps)} />;
      break;
    case 'receipt':
      content = <PaperReceiptShot {...(props as unknown as PaperReceiptShotProps)} resolvedCues={cues} />;
      break;
    case 'tracks':
      content = <TrackTimelineShot {...(props as unknown as TrackTimelineShotProps)} />;
      break;
    case 'terminal':
      content = <MockTerminalShot {...(props as unknown as MockTerminalShotProps)} resolvedCues={cues} />;
      break;
    case 'chat':
      content = <MockChatWindowShot {...(props as unknown as MockChatWindowShotProps)} />;
      break;
    case 'spotlight':
      content = <BrowserSpotlightShot {...(props as unknown as BrowserSpotlightShotProps)} resolvedCues={cues} />;
      break;
    case 'cinematic-focus':
      content = (
        <CinematicFocusShot
          {...(props as unknown as CinematicFocusShotProps)}
          resolvedCues={cues}
          durationFrames={shot.durationInFrames}
        />
      );
      break;
    case 'hero-3d-ui':
      content = (
        <Hero3DUiShot
          {...(props as unknown as Hero3DUiShotProps)}
          resolvedCues={cues}
          durationFrames={shot.durationInFrames}
        />
      );
      break;
    case 'data-flow-stream':
      content = (
        <DataFlowStreamShot
          {...(props as unknown as DataFlowStreamShotProps)}
          resolvedCues={cues}
          durationFrames={shot.durationInFrames}
        />
      );
      break;
    case 'kinetic-metric-orb':
      content = (
        <KineticMetricOrbShot
          {...(props as unknown as KineticMetricOrbShotProps)}
          resolvedCues={cues}
          durationFrames={shot.durationInFrames}
        />
      );
      break;
    case 'webgl-hero-stage':
      content = <WebglHeroStageShot {...(props as unknown as WebglHeroStageShotProps)} />;
      break;
    case 'svg-morph':
      content = <SvgMorphShot {...(props as unknown as SvgMorphShotProps)} durationInFrames={shot.durationInFrames} />;
      break;
    case 'shiki-code-morph':
      content = <ShikiCodeMorphShot {...(props as unknown as ShikiCodeMorphShotProps)} />;
      break;
    case 'hyperframes-clip':
      content = <HyperFramesClipShot {...(props as unknown as HyperFramesClipShotProps)} />;
      break;
    case 'manim-proof':
      content = <ManimProofShot {...(props as unknown as ManimProofShotProps)} />;
      break;
    case 'lottie-actor':
      content = <LottieActorShot {...(props as unknown as LottieActorShotProps)} />;
      break;
    case 'rive-actor':
      content = <RiveActorShot {...(props as unknown as RiveActorShotProps)} />;
      break;
    default:
      content = (
        <WordSlamShot
          kicker={`Unknown shot kind: ${shot.kind}`}
          headline={String((props as { headline?: string }).headline || shot.id)}
        />
      );
  }

  if (FULL_BLEED_KINDS.has(kind)) {
    return (
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        {content}
      </div>
    );
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        paddingTop: safePadding.top,
        paddingBottom: isVertical ? 220 : safePadding.bottom,
        paddingLeft: safePadding.left,
        paddingRight: isVertical ? 64 : safePadding.right,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'stretch',
      }}
    >
      {content}
    </div>
  );
};

/**
 * Deterministic rolling word-timed caption strip locked to spoken WordBoundary timestamps.
 * Maintains uniform fontWeight and zero per-word transform scaling (`MOTION.md` §6.2).
 */
export const SyncedCaptionOverlay: React.FC<{
  words: WordTiming[];
  wordsPerWindow?: number;
}> = ({ words, wordsPerWindow = 4 }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const { theme, isVertical, safePadding } = useBrandTheme();

  if (!words || words.length === 0) return null;

  const tSec = frame / Math.max(1, fps);
  let activeIdx = words.findIndex((w) => tSec >= w.start && tSec <= w.end);
  if (activeIdx === -1) {
    const nextIdx = words.findIndex((w) => w.start > tSec);
    activeIdx = nextIdx === -1 ? words.length - 1 : Math.max(0, nextIdx - 1);
  }

  const size = Math.max(1, wordsPerWindow);
  const winStart = Math.floor(activeIdx / size) * size;
  const visible = words.slice(winStart, winStart + size);

  const rightClearance = isVertical ? 160 : safePadding.right;
  const leftClearance = isVertical ? Math.max(60, safePadding.left) : safePadding.left;
  const usableWidth = width - leftClearance - rightClearance;
  const centerX = leftClearance + usableWidth / 2;

  return (
    <div
      data-rea-caption="true"
      style={{
        position: 'absolute',
        bottom: isVertical ? 420 : 28,
        left: centerX,
        transform: 'translateX(-50%)',
        maxWidth: Math.min(usableWidth, isVertical ? 840 : 980),
        padding: isVertical ? '10px 18px' : '9px 20px',
        borderRadius: 999,
        backgroundColor: theme.isDark ? 'rgba(9, 14, 28, 0.88)' : 'rgba(255, 253, 247, 0.94)',
        border: `1px solid ${hexToRgba(theme.colors.borderStrong, 0.65)}`,
        boxShadow: theme.colors.shadowElevated,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'nowrap',
        gap: 10,
        pointerEvents: 'none',
        zIndex: 80,
        overflow: 'hidden',
        whiteSpace: 'nowrap',
      }}
    >
      {visible.map((w, idx) => {
        const gIdx = winStart + idx;
        const isActive = gIdx === activeIdx && tSec >= w.start && tSec <= w.end;
        const isPast = tSec > w.end;
        return (
          <span
            key={`${gIdx}-${w.word}`}
            style={{
              fontFamily: theme.typography.bodyFont,
              fontSize: isVertical ? 30 : 26,
              fontWeight: 700,
              lineHeight: 1.15,
              padding: '3px 9px',
              borderRadius: 8,
              backgroundColor: isActive ? hexToRgba(theme.colors.accent, theme.isDark ? 0.24 : 0.18) : 'transparent',
              color: isActive ? theme.colors.accentText : isPast ? theme.colors.ink : theme.colors.inkMuted,
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};

export interface WordTimedMovieProps {
  timeline: CompiledShotTimeline;
  design?: BrandPresetId | BrandDesignConfig;
  voiceSrc?: string;
  musicSrc?: string;
  musicVolume?: number;
  sfxVolume?: number;
  showSubtleGrid?: boolean;
  showCornerGlow?: boolean;
  backdropVariant?: AmbientBackdropVariant | false;
  captionWords?: WordTiming[];
  showSyncedCaptions?: boolean;
  children?: React.ReactNode;
}

const resolveMediaSrc = (src: string) =>
  src.startsWith('http') || src.startsWith('data:') ? src : staticFile(src);

/**
 * Executes a compiled word-timed shot list inside BrandStage with synchronized
 * voiceover, ducked music underscore, >=0.35s debounced rotating SFX, optional
 * 3-plane parallax backdrop, and non-jittering synced bottom captions.
 */
export const WordTimedMovie: React.FC<WordTimedMovieProps> = ({
  timeline,
  design = 'editorialCream',
  voiceSrc,
  musicSrc,
  musicVolume = 0.13,
  sfxVolume = 0.28,
  showSubtleGrid = false,
  showCornerGlow = true,
  backdropVariant = false,
  captionWords,
  showSyncedCaptions = Boolean(captionWords && captionWords.length > 0),
  children,
}) => {
  return (
    <BrandStage
      design={design}
      showSubtleGrid={showSubtleGrid}
      showCornerGlow={showCornerGlow}
    >
      {backdropVariant && <AmbientDepthLayers variant={backdropVariant} />}

      {voiceSrc && <Audio src={resolveMediaSrc(voiceSrc)} volume={1.0} />}
      {musicSrc && <Audio src={resolveMediaSrc(musicSrc)} volume={musicVolume} loop />}

      {timeline.sfx.length > 0 && (
        <DebouncedSfxTrack cues={timeline.sfx} defaultVolume={sfxVolume} />
      )}

      {timeline.shots.map((shot) => (
        <Sequence
          key={shot.id}
          from={shot.fromFrame}
          durationInFrames={shot.durationInFrames}
          name={`${shot.kind}:${shot.id}`}
        >
          <ShotRenderer shot={shot} />
        </Sequence>
      ))}

      {showSyncedCaptions && captionWords && captionWords.length > 0 && (
        <SyncedCaptionOverlay words={captionWords} />
      )}

      {children}
    </BrandStage>
  );
};
