import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BrandStage } from '../../src/engines/design/BrandContext';
import { AmbientDepthLayers, CinematicCameraStage, VisualStreamDiagram } from '../../src/engines/cinematic';
import { evalManimSmooth } from '../../src/engines/cinematic/KineticMotionCurves';
import { VectorMorphEngine } from '../../src/engines/vector/VectorMorphEngine';

const PATH_CYCLE = [
  'M 50 12 L 88 38 L 74 84 L 26 84 L 12 38 Z',
  'M 50 8 L 62 36 L 92 40 L 68 62 L 76 92 L 50 76 L 24 92 L 32 62 L 8 40 L 38 36 Z',
  'M 18 18 L 82 18 L 82 82 L 18 82 Z',
  'M 50 10 L 88 50 L 50 90 L 12 50 Z',
];

export const BenchFlubberManimProof: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phaseLen = 150;
  const idx = Math.floor(frame / phaseLen) % PATH_CYCLE.length;
  const nextIdx = (idx + 1) % PATH_CYCLE.length;
  const localFrame = frame % phaseLen;
  const smoothVal = evalManimSmooth(Math.min(1, localFrame / Math.max(1, fps * 1.4)));

  return (
    <BrandStage design="darkObsidian" showCornerGlow showSubtleGrid>
      <Audio src={staticFile('audio/cinematic_visual/vo_tight.wav')} volume={1} />
      <AmbientDepthLayers variant="orbital-blueprint" ambientDriftPx={14} />

      <CinematicCameraStage rigPreset="vox-data" dollyFrom={0.97} dollyTo={1.0}>
        <AbsoluteFill style={{ padding: '56px 96px', display: 'flex', flexDirection: 'column', gap: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h1 style={{ margin: 0, fontSize: 48, fontWeight: 900, color: '#f8fafc' }}>
              Topological Flow Proof
            </h1>
            <span
              style={{
                padding: '8px 18px',
                borderRadius: 999,
                backgroundColor: '#0f172a',
                border: '1px solid #38bdf8',
                color: '#38bdf8',
                fontSize: 18,
                fontWeight: 700,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              smooth(t) = {smoothVal.toFixed(3)}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '420px 1fr', gap: 32, flex: 1, minHeight: 0 }}>
            <div
              style={{
                borderRadius: 20,
                backgroundColor: '#0f172a',
                border: '1px solid rgba(56, 189, 248, 0.35)',
                padding: 32,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <VectorMorphEngine
                fromPath={PATH_CYCLE[idx]}
                toPath={PATH_CYCLE[nextIdx]}
                startFrame={0}
                durationInFrames={90}
                curve="manim-smooth"
                strokeColor="#38bdf8"
                fillColor="rgba(56, 189, 248, 0.25)"
                strokeWidth={3.5}
              />
            </div>

            <div
              style={{
                borderRadius: 20,
                padding: 20,
                display: 'flex',
              }}
            >
              <VisualStreamDiagram
                coordMode="percent"
                title="Bezier B(t) Flux"
                nodes={[
                  { id: 'ast', label: 'AST Parse', sublabel: 'Schema', x: 16, y: 50, tone: 'accent', continuousSonar: true },
                  { id: 'morph', label: 'Flubber', sublabel: 'Topology', x: 50, y: 28, tone: 'success' },
                  { id: 'render', label: 'Chromium', sublabel: '60Hz', x: 84, y: 50, tone: 'accent' },
                ]}
                edges={[
                  { from: 'ast', to: 'morph', curveOffset: -60, packetCount: 2, label: 'Morph Vec' },
                  { from: 'morph', to: 'render', curveOffset: -60, packetCount: 2, label: 'Lock Frame' },
                ]}
              />
            </div>
          </div>
        </AbsoluteFill>
      </CinematicCameraStage>
    </BrandStage>
  );
};
