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
import { PaperShotView, ShotData } from './kepler_doc/PaperShotView';
import { PAPER_THEMES, paperShadow, smallPaperShadow } from './kepler_doc/PaperStyles';

// Import the frame-accurate synthesized timeline
import rawTimeline from './kepler_timeline.json';

const timeline = rawTimeline as ShotData[];

export const KeplerBridgePaperDoc: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Find active shot for persistent overlays & captions
  const activeShot = timeline.find(
    (s) => frame >= s.startFrame && frame < s.endFrame
  ) || timeline[0];

  const activeTheme = PAPER_THEMES[activeShot.theme] || PAPER_THEMES.warm_parchment;

  // Kinetic word-level caption timing
  const words = activeShot.narration.split(' ');
  const shotProgress = Math.max(0, Math.min(1, (frame - activeShot.startFrame) / Math.max(1, activeShot.durationFrames)));
  // Slight 8% pacing lead so viewers read just ahead of Christopher Neural voice
  const activeWordIdx = Math.min(words.length - 1, Math.floor(shotProgress * words.length * 1.08));

  return (
    <AbsoluteFill style={{ backgroundColor: '#1C1917', fontFamily: 'Inter, sans-serif', overflow: 'hidden' }}>
      {/* ------------------------------------------------------------------- */}
      {/* LAYER 1: TACTILE GREEN CUTTING MAT & DESK TEXTURE                   */}
      {/* ------------------------------------------------------------------- */}
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile('textures/green-cutting-mat.png')})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.92,
        }}
      />

      {/* Rough Craft Paper Noise & Vignette Overlay */}
      <AbsoluteFill
        style={{
          opacity: 0.22,
          mixBlendMode: 'multiply',
          backgroundImage: `url(${staticFile('textures/paper-rough.png')})`,
          backgroundRepeat: 'repeat',
        }}
      />

      {/* Ambient Vignette for Depth */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.65) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* ------------------------------------------------------------------- */}
      {/* LAYER 2: MASTER MUSICAL SCORE & TACTILE FOLEY                       */}
      {/* ------------------------------------------------------------------- */}
      {/* Looped Rhythm-Matched Clean Instrumental Tech Pulse (Pure instrumental, 0 vocal tracks) */}
      <Loop durationInFrames={461}>
        <Audio src={staticFile('audio/music_library/minimal_tech_pulse_125bpm.wav')} volume={0.09} />
      </Loop>

      {/* Looped Tactile Paper Foley (Crinkles, slides, page flips on cuts) */}
      <Loop durationInFrames={480}>
        <Audio src={staticFile('audio/paper_foley_480f.wav')} volume={0.12} />
      </Loop>

      {/* ------------------------------------------------------------------- */}
      {/* LAYER 3: FRAME-LOCKED PER-SHOT VISUALS & VOICEOVER                  */}
      {/* ------------------------------------------------------------------- */}
      {timeline.map((shot) => (
        <Sequence
          key={shot.id}
          from={shot.startFrame}
          durationInFrames={shot.durationFrames}
        >
          {/* Exact Voiceover Audio for this shot (Starts on Frame 0 of Sequence) */}
          <Audio src={staticFile(shot.audioFile)} volume={1.0} />

          {/* Individual Dynamic Paper Craft Scene */}
          <PaperShotView
            shot={shot}
            frameInShot={frame - shot.startFrame}
            fps={fps}
          />
        </Sequence>
      ))}

      {/* ------------------------------------------------------------------- */}
      {/* LAYER 4: BRAND WATERMARK & HUD BADGE                                */}
      {/* ------------------------------------------------------------------- */}
      <div
        style={{
          position: 'absolute',
          top: '32px',
          right: '48px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          background: '#FFFDF9',
          padding: '10px 20px',
          borderRadius: '30px',
          border: '2px solid #CBD5E1',
          boxShadow: paperShadow,
          transform: 'rotate(-1deg)',
        }}
      >
        <Img
          src={staticFile('assets/brand/official_hs_logo.png')}
          style={{ width: '32px', height: '32px', objectFit: 'contain' }}
        />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '15px', fontWeight: '900', color: '#0F172A', letterSpacing: '0.5px' }}>
            @HamzaShaikhAI
          </span>
          <span style={{ fontSize: '11px', color: '#0284C7', fontWeight: 'bold' }}>
            KEPLERBRIDGE ENGINEERING DOC
          </span>
        </div>
      </div>

      {/* ------------------------------------------------------------------- */}
      {/* LAYER 5: FRAME-LOCKED TACTILE PAPER CAPTION BAR                     */}
      {/* ------------------------------------------------------------------- */}
      <div
        style={{
          position: 'absolute',
          bottom: '32px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '1540px',
          background: '#FFFDF9',
          padding: '16px 36px',
          borderRadius: '16px',
          border: `3px solid ${activeTheme.border}`,
          boxShadow: paperShadow,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '28px',
          boxSizing: 'border-box',
          minHeight: '84px',
        }}
      >
        {/* Chapter & Shot Indicator Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
          <div
            style={{
              background: activeTheme.accentBg,
              color: activeTheme.accent,
              padding: '6px 14px',
              borderRadius: '8px',
              fontWeight: '900',
              fontSize: '13px',
              letterSpacing: '1px',
              fontFamily: 'Courier New, monospace',
            }}
          >
            CH {String(activeShot.chapter).padStart(2, '0')}
          </div>
          <div
            style={{
              background: '#F1F5F9',
              color: '#475569',
              padding: '6px 12px',
              borderRadius: '8px',
              fontWeight: 'bold',
              fontSize: '13px',
              fontFamily: 'Courier New, monospace',
            }}
          >
            SHOT {String(activeShot.id).padStart(3, '0')} / {timeline.length}
          </div>
        </div>

        {/* Real-time Spoken Caption Text (Kinetic word-by-word highlighted progression) */}
        <div
          style={{
            flex: 1,
            textAlign: 'center',
            fontSize: activeShot.narration.length > 75 ? '21px' : '24px',
            lineHeight: '1.35',
            fontFamily: 'Inter, sans-serif',
          }}
        >
          {words.map((w, idx) => {
            const isSpoken = idx <= activeWordIdx;
            const isCurrent = idx === activeWordIdx;
            return (
              <span
                key={idx}
                style={{
                  color: isCurrent ? activeTheme.accent : isSpoken ? activeTheme.text : '#94A3B8',
                  fontWeight: isCurrent ? '900' : isSpoken ? '700' : '500',
                  opacity: isSpoken ? 1 : 0.65,
                  marginRight: '6px',
                  display: 'inline-block',
                  transform: isCurrent ? 'scale(1.06)' : 'scale(1)',
                  transition: 'transform 0.08s ease, color 0.08s ease',
                }}
              >
                {w}
              </span>
            );
          })}
        </div>

        {/* Verified Systems Pill */}
        <div
          style={{
            background: '#DCFCE7',
            color: '#15803D',
            padding: '6px 14px',
            borderRadius: '20px',
            fontWeight: 'bold',
            fontSize: '12px',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22C55E' }} />
          FRAME LOCKED
        </div>
      </div>
    </AbsoluteFill>
  );
};
