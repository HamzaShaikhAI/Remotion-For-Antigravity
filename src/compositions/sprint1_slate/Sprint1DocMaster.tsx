import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Loop,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Sprint1SceneRenderer } from './Sprint1DocScenes';
import { SprintDocShot, SprintDocTimeline } from './Sprint1DocTypes';

export const Sprint1DocMaster: React.FC<{
  timeline: SprintDocTimeline;
  actNumber?: number;
}> = ({ timeline, actNumber }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const shots = React.useMemo(() => {
    const filtered = actNumber
      ? timeline.shots.filter((s) => s.act === actNumber)
      : timeline.shots;
    let cursor = 0;
    return filtered.map((s) => {
      const mapped: SprintDocShot = {
        ...s,
        actStartFrame: cursor,
        actEndFrame: cursor + s.durationFrames,
      };
      cursor += s.durationFrames;
      return mapped;
    });
  }, [timeline, actNumber]);

  const activeShot =
    shots.find((s) => frame >= s.actStartFrame && frame < s.actEndFrame) || shots[0];

  const theme = timeline.themes[activeShot.act] || timeline.themes[1];
  const sweepPctX = 18 + Math.abs(Math.sin(frame / (fps * 1.4))) * 64;
  const sweepPctY = 20 + Math.abs(Math.cos(frame / (fps * 1.1))) * 60;
  const gridShiftX = (frame * 1.6) % 48;
  const gridShiftY = (frame * 0.9) % 48;

  // Word-locked caption tracker: constant fontWeight and 1.0 scale to avoid horizontal jitter
  const words = activeShot.narration.split(/\s+/).filter(Boolean);
  const frameInActive = Math.max(0, frame - activeShot.actStartFrame);
  const speechWindow = Math.max(1, activeShot.durationFrames - activeShot.preRollFrames - 8);
  const speechProgress = Math.max(0, Math.min(1, (frameInActive - activeShot.preRollFrames) / speechWindow));
  const activeWordIdx = Math.min(words.length - 1, Math.floor(speechProgress * words.length * 1.02));
  const wordsPerWindow = 7;
  const winStart = Math.floor(Math.max(0, activeWordIdx) / wordsPerWindow) * wordsPerWindow;
  const visibleWords = words.slice(winStart, winStart + wordsPerWindow);

  const overallPct = Math.min(100, ((activeShot.globalStartFrame + frameInActive) / Math.max(1, timeline.totalFrames)) * 100);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bg,
        fontFamily: 'Inter, "Segoe UI", system-ui, sans-serif',
        color: '#F8FAFC',
        overflow: 'hidden',
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage: `
            linear-gradient(to right, ${theme.grid} 1.5px, transparent 1.5px),
            linear-gradient(to bottom, ${theme.grid} 1.5px, transparent 1.5px)
          `,
          backgroundSize: '48px 48px',
          backgroundPosition: `${gridShiftX}px ${gridShiftY}px`,
          pointerEvents: 'none',
        }}
      />

      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${sweepPctX}% ${sweepPctY}%, ${theme.accent}3D 0%, transparent 52%), radial-gradient(circle at ${100 - sweepPctX}% ${100 - sweepPctY}%, ${theme.accentAlt}26 0%, transparent 48%)`,
          pointerEvents: 'none',
        }}
      />

      {/* Voiceover audio strictly bounded per shot Sequence */}
      {shots.map((shot) => (
        <Sequence key={shot.id} from={shot.actStartFrame} durationInFrames={shot.durationFrames}>
          <Sequence from={shot.preRollFrames} durationInFrames={Math.max(1, shot.voiceFrames + 6)}>
            <Audio src={staticFile(shot.audioFile)} volume={1.0} />
          </Sequence>
          <Sequence from={0} durationInFrames={30}>
            <Audio src={staticFile('sfx/whoosh.wav')} volume={0.18} />
          </Sequence>
        </Sequence>
      ))}

      {/* Subtle ducked ambient bed continuously looped across full Act length (15.36s = 460.8f source) */}
      <Loop durationInFrames={456}>
        <Audio
          src={staticFile(timeline.musicTrack)}
          volume={() => {
            const total = actNumber ? shots.reduce((a, b) => a + b.durationFrames, 0) : timeline.totalFrames;
            if (frame > total - 15) {
              return interpolate(frame, [total - 15, total], [0.10, 0.0], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
            }
            return 0.10;
          }}
        />
      </Loop>

      {/* Top Editorial Header Bar (Clean Act Pill + Progress Line, no debug frame clutter) */}
      <div
        style={{
          position: 'relative',
          zIndex: 5,
          height: 68,
          padding: '16px 56px 0 56px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span
            style={{
              background: '#0F172A',
              border: `2px solid ${theme.accent}`,
              color: theme.accent,
              padding: '6px 14px',
              borderRadius: 10,
              fontFamily: 'Consolas, monospace',
              fontSize: 16,
              fontWeight: 800,
            }}
          >
            {timeline.brandTag}
          </span>
          <span style={{ fontSize: 20, fontWeight: 800, color: '#E2E8F0' }}>
            {activeShot.actTitle}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 240, height: 8, background: '#1E293B', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ width: `${overallPct}%`, height: '100%', background: theme.accent }} />
          </div>
          <span style={{ fontFamily: 'Consolas, monospace', fontSize: 16, fontWeight: 700, color: '#94A3B8' }}>
            @HamzaShaikhAI
          </span>
        </div>
      </div>

      {/* Main Content Stage wrapped per-shot so child hooks like LowerThirdSlugBadge align to shot frame 0 */}
      <div style={{ position: 'relative', zIndex: 4, flex: 1, height: 'calc(100% - 68px)' }}>
        <Sequence
          key={activeShot.id}
          from={activeShot.actStartFrame}
          durationInFrames={activeShot.durationFrames}
        >
          <Sprint1SceneRenderer
            shot={activeShot}
            frame={frameInActive}
            fps={fps}
            theme={theme}
            repoSlug={timeline.repoSlug}
            siteUrl={timeline.siteUrl}
          />
        </Sequence>
      </div>

      {/* Zero-Shift Word-Locked Bottom Caption Strip */}
      <div
        style={{
          position: 'absolute',
          bottom: 24,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 40,
          background: 'rgba(5, 8, 17, 0.90)',
          border: `1.5px solid ${theme.accent}44`,
          borderRadius: 14,
          padding: '12px 24px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '8px',
          maxWidth: 1480,
          boxShadow: '0 14px 40px rgba(0,0,0,0.85)',
        }}
      >
        {visibleWords.map((w, i) => {
          const globalI = winStart + i;
          const isAct = globalI === activeWordIdx;
          const isPast = globalI < activeWordIdx;
          return (
            <span
              key={globalI}
              style={{
                fontSize: 28,
                fontWeight: 800,
                padding: '3px 9px',
                borderRadius: 8,
                color: isAct ? '#030712' : isPast ? '#FFFFFF' : '#94A3B8',
                background: isAct ? theme.accent : 'transparent',
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
