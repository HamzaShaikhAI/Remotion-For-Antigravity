import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { BrandStage } from '../../src/engines/design/BrandContext';
import { AmbientDepthLayers, CinematicCameraStage, HeroUiDevice3D } from '../../src/engines/cinematic';
import { HyperFramesClip } from '../../src/engines/hybrid/HyperFramesBridge';

export interface BenchHyperFramesHybridProps {
  hybridClipSrc?: string;
}

export const BenchHyperFramesHybrid: React.FC<BenchHyperFramesHybridProps> = ({ hybridClipSrc }) => {
  const frame = useCurrentFrame();
  const phase = (frame * 0.05) % (Math.PI * 2);

  return (
    <BrandStage design="darkObsidian" showCornerGlow showSubtleGrid>
      <Audio src={staticFile('audio/cinematic_visual/vo_tight.wav')} volume={1} />
      <AmbientDepthLayers variant="caustic-prism" ambientDriftPx={18} />

      <CinematicCameraStage rigPreset="hyperframes-push" dollyFrom={0.95} dollyTo={1.0}>
        {hybridClipSrc ? (
          <HyperFramesClip src={hybridClipSrc} muted />
        ) : null}

        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '56px 96px' }}>
          <div style={{ width: '100%', maxWidth: 1220, display: 'flex', flexDirection: 'column', gap: 26 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h1 style={{ margin: 0, fontSize: 48, fontWeight: 900, color: '#f8fafc' }}>
                Hybrid Alpha Stream
              </h1>
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: '#34d399',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                CHROMA 4:4:4
              </span>
            </div>

            <HeroUiDevice3D
              variant="glass-window"
              title="hyperframes.compositor"
              statusBadge="SYNC READY"
              width={1180}
              height={520}
              enterRotateXDeg={5}
              enterRotateYDeg={-7}
              restRotateXDeg={0}
              restRotateYDeg={0}
            >
              <svg viewBox="0 0 1180 520" width="100%" height="100%" style={{ backgroundColor: '#090f1e' }}>
                <defs>
                  <linearGradient id="hfWave" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="50%" stopColor="#818cf8" />
                    <stop offset="100%" stopColor="#34d399" />
                  </linearGradient>
                </defs>
                {[0, 1, 2, 3].map((row) => {
                  const yBase = 130 + row * 85;
                  const pts = Array.from({ length: 24 }, (_, idx) => {
                    const x = 60 + idx * 46;
                    const y = yBase + Math.sin(phase + idx * 0.45 + row * 0.8) * 34;
                    return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                  }).join(' ');
                  return (
                    <path
                      key={row}
                      d={pts}
                      fill="none"
                      stroke="url(#hfWave)"
                      strokeWidth={4 - row * 0.5}
                      strokeLinecap="round"
                      opacity={0.95 - row * 0.18}
                    />
                  );
                })}
              </svg>
            </HeroUiDevice3D>
          </div>
        </AbsoluteFill>
      </CinematicCameraStage>
    </BrandStage>
  );
};
