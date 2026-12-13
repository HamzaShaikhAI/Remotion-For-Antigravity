import React from 'react';
import { AbsoluteFill, Audio, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BrandStage } from '../../src/engines/design/BrandContext';
import { AmbientDepthLayers } from '../../src/engines/cinematic';
import { DeterministicLottiePlayer, LottieAnimationData } from '../../src/engines/vector/DeterministicLottiePlayer';
import { SyncedCaptionOverlay } from '../../src/engines/shots/ShotDispatcher';
import { WORD_TIMED_PROOF_WORDS } from '../../src/compositions/WordTimedEditorialProof';

const PULSE_LOTTIE_DATA: LottieAnimationData = {
  v: '5.7.1',
  fr: 60,
  ip: 0,
  op: 120,
  w: 240,
  h: 240,
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: 'OrbitRing',
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: {
          a: 1,
          k: [
            { t: 0, s: [0], e: [360], i: { x: [1], y: [1] }, o: { x: [0], y: [0] } },
            { t: 120 },
          ],
        },
        p: { a: 0, k: [120, 120, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: 'el',
          p: { a: 0, k: [0, 0] },
          s: { a: 0, k: [160, 160] },
        },
        {
          ty: 'st',
          c: { a: 0, k: [0.22, 0.74, 0.97, 1] },
          o: { a: 0, k: 100 },
          w: { a: 0, k: 14 },
        },
      ],
      ip: 0,
      op: 120,
      st: 0,
    },
  ],
};

export const BenchShortsRetention9x16: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bars = [0, 1, 2, 3, 4].map((idx) => {
    const wave = 0.45 + 0.45 * Math.sin(frame * 0.08 + idx * 0.9);
    return Math.round(wave * 100);
  });

  const enterP = spring({ frame, fps, config: { damping: 22, stiffness: 170 } });
  const settled = frame >= 18;

  return (
    <BrandStage design="darkObsidian" showCornerGlow showSubtleGrid>
      <Audio src={staticFile('audio/word_timed_proof/vo_tight.wav')} volume={1} />
      <AmbientDepthLayers variant="caustic-prism" ambientDriftPx={14} />

      {/* Universal 860x1280 Safe Stage Inside 1080x1920 Portrait */}
      <AbsoluteFill
        style={{
          padding: '230px 165px 520px 68px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            transform: settled ? 'none' : `translateY(${((1 - enterP) * 16).toFixed(1)}px)`,
          }}
        >
          <span style={{ fontSize: 22, fontWeight: 800, color: '#38bdf8', letterSpacing: '0.06em' }}>
            SAFE-ZONE VERIFIED
          </span>
          <h1 style={{ margin: 0, fontSize: 52, fontWeight: 900, color: '#f8fafc', lineHeight: 1.08 }}>
            Zero Reflow Captions
          </h1>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 28,
            padding: 32,
            borderRadius: 24,
            backgroundColor: '#0f172a',
            border: '1px solid rgba(56, 189, 248, 0.4)',
          }}
        >
          <div style={{ width: 220, height: 220 }}>
            <DeterministicLottiePlayer animationData={PULSE_LOTTIE_DATA} renderer="svg" width={220} height={220} />
          </div>

          <div
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 16,
              height: 220,
            }}
          >
            {bars.map((pct, idx) => (
              <div
                key={idx}
                style={{
                  flex: 1,
                  height: `${pct}%`,
                  borderRadius: 12,
                  background: 'linear-gradient(180deg, #38bdf8 0%, #818cf8 100%)',
                }}
              />
            ))}
          </div>
        </div>
      </AbsoluteFill>

      <SyncedCaptionOverlay words={WORD_TIMED_PROOF_WORDS} wordsPerWindow={3} />
    </BrandStage>
  );
};
