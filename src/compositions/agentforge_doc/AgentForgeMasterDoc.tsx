import React from 'react';
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  staticFile,
  Sequence,
  Audio,
  Img,
  Loop,
} from 'remotion';
import { AFTheme, AF_THEMES, editorialShadow } from './AgentForgeStyles';
import { AFShotData } from './AgentForgePrimitives';
import { AgentForgeShotView } from './AgentForgeShotView';
import rawTimeline from '../agentforge_timeline.json';

const ALL_SHOTS = rawTimeline as AFShotData[];

/** Returns total frames for a specific chapter (or full documentary if omitted). */
export function getAgentForgeDuration(chapterNumber?: number): number {
  const shots = chapterNumber
    ? ALL_SHOTS.filter((s) => s.chapter === chapterNumber)
    : ALL_SHOTS;
  return shots.reduce((acc, s) => acc + s.durationFrames, 0) || 300;
}

export interface AgentForgeDocProps {
  chapterNumber?: number;
}

export const AgentForgeMasterDoc: React.FC<AgentForgeDocProps> = ({ chapterNumber }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Build normalized local timeline (starts cleanly at frame 0 even for individual Act chunk renders!)
  const shots = React.useMemo(() => {
    const filtered = chapterNumber
      ? ALL_SHOTS.filter((s) => s.chapter === chapterNumber)
      : ALL_SHOTS;
    let cursor = 0;
    return filtered.map((s) => {
      const localShot: AFShotData = {
        ...s,
        startFrame: cursor,
        endFrame: cursor + s.durationFrames,
      };
      cursor += s.durationFrames;
      return localShot;
    });
  }, [chapterNumber]);

  const activeShot =
    shots.find((s) => frame >= s.startFrame && frame < s.endFrame) || shots[0];

  const activeTheme: AFTheme =
    AF_THEMES[activeShot.theme] || AF_THEMES.blueprint_navy;

  // Word-by-word kinetic captions locked tightly to active audio duration
  const words = activeShot.narration.split(' ');
  const shotProgress = Math.max(
    0,
    Math.min(1, (frame - activeShot.startFrame) / Math.max(1, activeShot.durationFrames - 4))
  );
  const activeWordIdx = Math.min(
    words.length - 1,
    Math.floor(shotProgress * words.length * 1.05)
  );

  // Subtle architectural grid texture & non-AI gradient contrast
  const gridBg = `
    linear-gradient(to right, ${activeTheme.bgPattern} 1px, transparent 1px),
    linear-gradient(to bottom, ${activeTheme.bgPattern} 1px, transparent 1px)
  `;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: activeTheme.bg,
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        overflow: 'hidden',
        color: activeTheme.text,
      }}
    >
      {/* Layer 1: Architectural Drafting Grid */}
      <AbsoluteFill
        style={{
          backgroundImage: gridBg,
          backgroundSize: '44px 44px',
        }}
      />

      {/* Subtle Paper/Matte Noise Grain */}
      <AbsoluteFill
        style={{
          opacity: activeTheme.isLight ? 0.08 : 0.14,
          mixBlendMode: activeTheme.isLight ? 'multiply' : 'overlay',
          backgroundImage: `url(${staticFile('textures/paper-rough.png')})`,
          backgroundRepeat: 'repeat',
          pointerEvents: 'none',
        }}
      />

      {/* Soft Directional Depth Vignette */}
      <AbsoluteFill
        style={{
          background: activeTheme.isLight
            ? 'radial-gradient(circle at 50% 45%, rgba(255,255,255,0) 55%, rgba(0,0,0,0.12) 100%)'
            : 'radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.62) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Layer 2: Pure Instrumental Background Pulse (0 Vocals, quiet -23dB) */}
      <Loop durationInFrames={461}>
        <Audio
          src={staticFile('audio/music_library/minimal_tech_pulse_125bpm.wav')}
          volume={0.07}
        />
      </Loop>

      {/* Layer 3: Frame-Locked Per-Shot Audio & Animated Scenes */}
      {shots.map((shot) => (
        <Sequence
          key={shot.id}
          from={shot.startFrame}
          durationInFrames={shot.durationFrames}
        >
          {/* Single Clear Narrator Voice Track */}
          <Audio src={staticFile(shot.audioFile)} volume={1.0} />

          {/* Shot Visual Component */}
          <AgentForgeShotView
            shot={shot}
            frameInShot={frame - shot.startFrame}
            fps={fps}
            theme={activeTheme}
          />
        </Sequence>
      ))}

      {/* Layer 4a: Top-Left Chapter Navigation Pill */}
      <div
        style={{
          position: 'absolute',
          top: 30,
          left: 46,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          background: activeTheme.isLight ? '#FFFFFF' : 'rgba(15, 23, 42, 0.9)',
          padding: '10px 18px',
          borderRadius: 12,
          border: `1.5px solid ${activeTheme.cardBorder}`,
          boxShadow: editorialShadow,
          zIndex: 50,
        }}
      >
        <span
          style={{
            background: activeTheme.accent,
            color: '#FFFFFF',
            padding: '4px 10px',
            borderRadius: 6,
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 12,
            fontWeight: 900,
          }}
        >
          CH {String(activeShot.chapter).padStart(2, '0')} / 10
        </span>
        <span
          style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 13,
            fontWeight: 800,
            color: activeTheme.text,
            letterSpacing: '0.04em',
          }}
        >
          {activeShot.chapterTitle}
        </span>
      </div>

      {/* Layer 4b: Top-Right Brand Watermark Pill */}
      <div
        style={{
          position: 'absolute',
          top: 30,
          right: 46,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          background: activeTheme.isLight ? '#FFFFFF' : 'rgba(15, 23, 42, 0.9)',
          padding: '8px 18px',
          borderRadius: 999,
          border: `1.5px solid ${activeTheme.cardBorder}`,
          boxShadow: editorialShadow,
          zIndex: 50,
        }}
      >
        <Img
          src={staticFile('assets/agentforge_doc/agentforge-icon.png')}
          style={{ width: 30, height: 30, borderRadius: 7, objectFit: 'cover' }}
        />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span
            style={{
              fontSize: 14,
              fontWeight: 900,
              color: activeTheme.text,
              letterSpacing: '0.01em',
            }}
          >
            AgentForge v1.1.0
          </span>
          <span
            style={{
              fontSize: 11,
              fontWeight: 800,
              color: activeTheme.accent,
              fontFamily: 'JetBrains Mono, monospace',
            }}
          >
            @HamzaShaikhAI · MIT
          </span>
        </div>
      </div>

      {/* Layer 5: Frame-Synced Multi-Line Caption Bar */}
      <div
        style={{
          position: 'absolute',
          bottom: 28,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 1520,
          background: activeTheme.isLight ? '#FFFFFF' : 'rgba(10, 14, 23, 0.95)',
          borderRadius: 16,
          padding: '15px 32px 12px 32px',
          border: `2px solid ${activeTheme.accent}66`,
          boxShadow: editorialShadow,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          zIndex: 50,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
          }}
        >
          <span
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 13,
              fontWeight: 900,
              color: activeTheme.accent,
              flexShrink: 0,
              background: activeTheme.accentSoft,
              padding: '6px 12px',
              borderRadius: 8,
            }}
          >
            {String(activeShot.id).padStart(2, '0')} / {ALL_SHOTS.length}
          </span>

          <div
            style={{
              flex: 1,
              textAlign: 'center',
              fontSize: activeShot.narration.length > 90 ? 20 : 22,
              lineHeight: 1.38,
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '0.40em',
            }}
          >
            {words.map((w, idx) => {
              const isCurrent = idx === activeWordIdx;
              const isSpoken = idx <= activeWordIdx;
              return (
                <span
                  key={`${w}-${idx}`}
                  style={{
                    color: isCurrent
                      ? activeTheme.accent
                      : isSpoken
                      ? activeTheme.text
                      : activeTheme.textMuted,
                    opacity: isSpoken ? 1 : 0.45,
                    fontWeight: isCurrent ? 900 : 700,
                    transform: isCurrent ? 'scale(1.06)' : 'scale(1)',
                    display: 'inline-block',
                  }}
                >
                  {w}
                </span>
              );
            })}
          </div>
        </div>

        {/* Shot timeline progress track */}
        <div
          style={{
            width: '100%',
            height: 3,
            background: activeTheme.isLight ? '#E2E8F0' : 'rgba(255,255,255,0.08)',
            borderRadius: 2,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${shotProgress * 100}%`,
              height: '100%',
              background: activeTheme.accent,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
