import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Loop,
  Sequence,
  Img,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
} from 'remotion';
import timelineJson from './ai_demo_timeline.json';
import { ACT_THEMES, AiDemoShot, AiDemoTimeline } from './AiDemoTypes';
import { AiDemoSceneRenderer } from './AiDemoScenes';

export const AI_DEMO_TIMELINE = timelineJson as AiDemoTimeline;

export const AI_DEMO_ACTS_MANIFEST = AI_DEMO_TIMELINE.acts.map((a) => ({
  id: a.actId,
  actNumber: a.act,
  title: a.actTitle,
  durationInFrames: a.durationFrames,
}));

export function getAiDemoDuration(actNumber?: number): number {
  if (!actNumber) return AI_DEMO_TIMELINE.totalFrames;
  const act = AI_DEMO_TIMELINE.acts.find((a) => a.act === actNumber);
  return act ? act.durationFrames : 300;
}

export const AiDemoMasterComposition: React.FC<{ actNumber?: number }> = ({ actNumber }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const shots = React.useMemo(() => {
    const filtered = actNumber
      ? AI_DEMO_TIMELINE.shots.filter((s) => s.act === actNumber)
      : AI_DEMO_TIMELINE.shots;
    let cursor = 0;
    return filtered.map((s) => {
      const localShot: AiDemoShot = {
        ...s,
        actStartFrame: cursor,
        actEndFrame: cursor + s.durationFrames,
      };
      cursor += s.durationFrames;
      return localShot;
    });
  }, [actNumber]);

  const activeShot =
    shots.find((s) => frame >= s.actStartFrame && frame < s.actEndFrame) || shots[0];

  const theme = ACT_THEMES[activeShot.act] || ACT_THEMES[1];

  // Dynamic ambient radial sweep on background layer ONLY (keeps all text DOM at 1:1 raster scale!)
  const sweepPctX = 20 + ((frame * 0.45) % 60);
  const sweepPctY = 25 + Math.abs(Math.sin(frame / (fps * 2.2))) * 45;

  // Word-locked caption tracker: constant fontWeight and scale to guarantee zero horizontal jitter!
  const words = activeShot.narration.split(' ');
  const frameInActive = Math.max(0, frame - activeShot.actStartFrame);
  const speechWindow = Math.max(1, activeShot.durationFrames - activeShot.preRollFrames - 10);
  const speechProgress = Math.max(0, Math.min(1, (frameInActive - activeShot.preRollFrames) / speechWindow));
  const activeWordIdx = Math.min(words.length - 1, Math.floor(speechProgress * words.length * 1.03));

  const overallProgressPct = Math.min(
    100,
    ((activeShot.globalStartFrame + frameInActive) / AI_DEMO_TIMELINE.totalFrames) * 100
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bg,
        fontFamily: 'Inter, "Segoe UI", system-ui, sans-serif',
        color: theme.text,
        overflow: 'hidden',
      }}
    >
      {/* Background Layer 1: Architectural Drafting Grid */}
      <AbsoluteFill
        style={{
          backgroundImage: `
            linear-gradient(to right, ${theme.gridColor} 1.5px, transparent 1.5px),
            linear-gradient(to bottom, ${theme.gridColor} 1.5px, transparent 1.5px)
          `,
          backgroundSize: '48px 48px',
          pointerEvents: 'none',
        }}
      />

      {/* Background Layer 2: Moving radial light accent (purely backdrop, zero text children!) */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${sweepPctX}% ${sweepPctY}%, ${theme.accent}22 0%, transparent 60%)`,
          pointerEvents: 'none',
        }}
      />

      {/* Subtle Paper Grain */}
      <AbsoluteFill
        style={{
          opacity: 0.1,
          backgroundImage: `url(${staticFile('textures/paper-rough.png')})`,
          backgroundRepeat: 'repeat',
          pointerEvents: 'none',
        }}
      />

      {/* Background instrumental pulse tightly bounded (no overlapping tracks) */}
      <Loop durationInFrames={461}>
        <Audio src={staticFile('audio/music_library/minimal_tech_pulse_125bpm.wav')} volume={0.08} />
      </Loop>

      {/* Per-shot synchronized voiceover, tactile SFX & scene views */}
      {shots.map((shot) => {
        const localFrame = frame - shot.actStartFrame;
        const fade = interpolate(
          localFrame,
          [0, 5, Math.max(6, shot.durationFrames - 4), shot.durationFrames],
          [0, 1, 1, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        );
        const isCliScene =
          shot.visualType.includes('cli') ||
          shot.visualType.includes('code') ||
          shot.visualType.includes('phonetic');

        return (
          <Sequence
            key={shot.id}
            from={shot.actStartFrame}
            durationInFrames={shot.durationFrames}
          >
            {/* Voiceover delayed by preRollFrames so motion settles before voice enters */}
            <Sequence from={shot.preRollFrames} durationInFrames={Math.max(10, shot.durationFrames - shot.preRollFrames)}>
              <Audio src={staticFile(shot.audioFile)} volume={1.0} />
            </Sequence>

            {/* Bounded entrance SFX */}
            <Sequence from={0} durationInFrames={16}>
              <Audio
                src={staticFile(isCliScene ? 'sfx/typewriter.wav' : shot.id % 2 === 0 ? 'sfx/pop.wav' : 'sfx/whoosh.wav')}
                volume={0.14}
              />
            </Sequence>

            <AbsoluteFill style={{ opacity: fade }}>
              <AiDemoSceneRenderer shot={shot} frame={localFrame} fps={fps} theme={theme} />
            </AbsoluteFill>
          </Sequence>
        );
      })}

      {/* Top HUD Bar: Crisp 1:1 DOM (zero fractional scale drift!) */}
      <div
        style={{
          position: 'absolute',
          top: 26,
          left: 44,
          right: 44,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          zIndex: 40,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            background: 'rgba(10, 15, 28, 0.92)',
            border: `2px solid ${theme.cardBorder}`,
            borderRadius: 12,
            padding: '9px 18px',
            boxShadow: '0 14px 30px rgba(0,0,0,0.45)',
          }}
        >
          <span
            style={{
              background: theme.accent,
              color: '#030712',
              padding: '4px 10px',
              borderRadius: 6,
              fontFamily: 'Consolas, monospace',
              fontSize: 15,
              fontWeight: 900,
            }}
          >
            ACT {String(activeShot.act).padStart(2, '0')} / 06
          </span>
          <span
            style={{
              fontFamily: 'Consolas, monospace',
              fontSize: 16,
              fontWeight: 800,
              color: '#F8FAFC',
              letterSpacing: '0.04em',
            }}
          >
            {activeShot.actTitle} · {activeShot.title.toUpperCase()}
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            background: 'rgba(10, 15, 28, 0.92)',
            border: `2px solid ${theme.cardBorder}`,
            borderRadius: 999,
            padding: '7px 18px 7px 10px',
            boxShadow: '0 14px 30px rgba(0,0,0,0.45)',
          }}
        >
          <Img
            src={staticFile('assets/brand/official_hs_logo.png')}
            style={{ width: 32, height: 32, borderRadius: 8 }}
          />
          <span
            style={{
              fontFamily: 'Consolas, monospace',
              fontSize: 16,
              fontWeight: 800,
              color: '#F8FAFC',
            }}
          >
            @HamzaShaikhAI
          </span>
          <span
            style={{
              background: 'rgba(16,185,129,0.16)',
              border: '1px solid #10B981',
              color: '#34D399',
              fontFamily: 'Consolas, monospace',
              fontSize: 13,
              fontWeight: 800,
              padding: '3px 9px',
              borderRadius: 999,
            }}
          >
            REA LIVE CODE
          </span>
        </div>
      </div>

      {/* Bottom Safe Zero-Shift Word-Locked Caption Bar */}
      <div
        style={{
          position: 'absolute',
          bottom: 34,
          left: 110,
          right: 110,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
          zIndex: 45,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            background: 'rgba(6, 10, 20, 0.94)',
            border: `2px solid ${theme.cardBorder}`,
            borderRadius: 16,
            padding: '13px 26px',
            boxShadow: '0 18px 44px rgba(0,0,0,0.72)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '6px 9px',
            maxWidth: 1520,
          }}
        >
          {words.map((w, idx) => {
            const isActive = idx === activeWordIdx;
            const isSpoken = idx < activeWordIdx;
            return (
              <span
                key={idx}
                style={{
                  fontSize: 25,
                  fontWeight: 700, // Constant fontWeight across all states -> ZERO horizontal word jitter!
                  lineHeight: 1.3,
                  padding: '2px 7px',
                  borderRadius: 7,
                  backgroundColor: isActive ? `${theme.accent}33` : 'transparent',
                  color: isActive ? theme.accent : isSpoken ? '#F8FAFC' : '#94A3B8',
                }}
              >
                {w}
              </span>
            );
          })}
        </div>

        {/* Continuous overall episode progress meter */}
        <div
          style={{
            width: 580,
            height: 6,
            background: 'rgba(255,255,255,0.1)',
            borderRadius: 99,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${overallProgressPct}%`,
              height: '100%',
              background: `linear-gradient(90deg, ${theme.accent}, ${theme.accentSecondary})`,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
