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
  spring,
} from 'remotion';
import { MasterShotView, MasterShotData } from './rea_master/MasterShotView';
import { MASTER_THEMES } from './rea_master/MasterStyles';

// Import frame-locked synthesized timeline
import rawTimeline from './rea_master_timeline.json';

const timeline = rawTimeline as MasterShotData[];

export const ReaMasterShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Active shot lookup
  const activeShot = timeline.find(
    (s) => frame >= s.startFrame && frame < s.endFrame
  ) || timeline[0];

  const activeTheme = MASTER_THEMES[activeShot.theme] || MASTER_THEMES.obsidian_cyan;

  // Kinetic word-by-word caption calculation
  const words = activeShot.narration.split(' ');
  const shotProgress = Math.max(
    0,
    Math.min(1, (frame - activeShot.startFrame) / Math.max(1, activeShot.durationFrames))
  );
  // 6% lead so visual highlight matches voice cadence
  const activeWordIdx = Math.min(
    words.length - 1,
    Math.floor(shotProgress * words.length * 1.06)
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: activeTheme.bg,
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        overflow: 'hidden',
        color: '#FFFFFF',
      }}
    >
      {/* ------------------------------------------------------------------- */}
      {/* LAYER 1: AMBIENT TECHNICAL GRID & VIGNETTE                          */}
      {/* ------------------------------------------------------------------- */}
      <AbsoluteFill
        style={{
          backgroundImage: `
            linear-gradient(to right, ${activeTheme.gridLine} 1px, transparent 1px),
            linear-gradient(to bottom, ${activeTheme.gridLine} 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          opacity: 0.8,
        }}
      />

      {/* Ambient Radial Glow around active accent */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 45%, ${activeTheme.accentSoft} 0%, rgba(0,0,0,0.85) 75%)`,
          mixBlendMode: 'screen',
          pointerEvents: 'none',
        }}
      />

      {/* Cinematic Edge Vignette */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.75) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* ------------------------------------------------------------------- */}
      {/* LAYER 2: MASTER INSTRUMENTAL SCORE (PURE INSTRUMENTAL, 0 VOCALS)    */}
      {/* ------------------------------------------------------------------- */}
      <Loop durationInFrames={461}>
        <Audio
          src={staticFile('audio/music_library/minimal_tech_pulse_125bpm.wav')}
          volume={0.09}
        />
      </Loop>

      {/* ------------------------------------------------------------------- */}
      {/* LAYER 3: FRAME-LOCKED PER-SHOT SEQUENCES                            */}
      {/* ------------------------------------------------------------------- */}
      {timeline.map((shot) => (
        <Sequence
          key={shot.id}
          from={shot.startFrame}
          durationInFrames={shot.durationFrames}
        >
          {/* Exact Voiceover Audio for this shot (Starts on Frame 0) */}
          <Audio src={staticFile(shot.audioFile)} volume={1.0} />

          {/* Dynamic Shot Scene */}
          <MasterShotView
            shot={shot}
            frameInShot={frame - shot.startFrame}
            fps={fps}
          />
        </Sequence>
      ))}

      {/* ------------------------------------------------------------------- */}
      {/* LAYER 4: PERSISTENT BRANDING OVERLAY (TOP-RIGHT)                    */}
      {/* ------------------------------------------------------------------- */}
      <div
        style={{
          position: 'absolute',
          top: 36,
          right: 50,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          background: 'rgba(15, 23, 42, 0.85)',
          padding: '8px 18px',
          borderRadius: 30,
          border: '1px solid rgba(255, 255, 255, 0.15)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
          zIndex: 100,
        }}
      >
        <div style={{ width: 28, height: 28, borderRadius: '50%', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FFFFFF' }}>
          <Img
            src={staticFile('assets/brand/official_hs_logo.png')}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: 13, fontWeight: 900, color: '#FFFFFF', letterSpacing: '0.02em' }}>
            @HamzaShaikhAI
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10B981', boxShadow: '0 0 8px #10B981' }} />
            <span style={{ fontSize: 10, fontWeight: 700, color: '#34D399', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              100% PURE CODE
            </span>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------------- */}
      {/* LAYER 5: WORD-BY-WORD SYNCHRONIZED CAPTION BAR                      */}
      {/* ------------------------------------------------------------------- */}
      <div
        style={{
          position: 'absolute',
          bottom: 38,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '88%',
          maxWidth: 1500,
          background: 'rgba(8, 12, 22, 0.94)',
          borderRadius: 18,
          padding: '16px 28px',
          border: `1px solid ${activeTheme.borderColor}`,
          boxShadow: '0 16px 40px rgba(0,0,0,0.7)',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          zIndex: 100,
        }}
      >
        {/* Caption text with highlighted current word */}
        <div
          style={{
            fontSize: 22,
            fontWeight: 700,
            lineHeight: 1.45,
            textAlign: 'center',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '0.35em',
          }}
        >
          {words.map((word, idx) => {
            const isSpoken = idx <= activeWordIdx;
            const isCurrent = idx === activeWordIdx;
            return (
              <span
                key={`${word}-${idx}`}
                style={{
                  color: isCurrent
                    ? activeTheme.accent
                    : isSpoken
                    ? '#F8FAFC'
                    : 'rgba(255, 255, 255, 0.35)',
                  textShadow: isCurrent ? `0 0 16px ${activeTheme.accent}` : 'none',
                  fontWeight: isCurrent ? 900 : 700,
                  transform: isCurrent ? 'scale(1.08)' : 'scale(1)',
                  transition: 'all 0.08s ease',
                  display: 'inline-block',
                }}
              >
                {word}
              </span>
            );
          })}
        </div>

        {/* Dynamic Shot Progress Micro-Bar */}
        <div
          style={{
            width: '100%',
            height: 3,
            background: 'rgba(255, 255, 255, 0.08)',
            borderRadius: 2,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${shotProgress * 100}%`,
              height: '100%',
              background: activeTheme.accent,
              boxShadow: `0 0 8px ${activeTheme.accent}`,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
