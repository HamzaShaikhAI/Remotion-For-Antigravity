import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { BrandStage } from '../../src/engines/design/BrandContext';
import {
  AmbientDepthLayers,
  AnimatedCursor,
  CinematicCameraStage,
  HeroUiDevice3D,
} from '../../src/engines/cinematic';

const PANEL_STAGES = [
  { id: 'capture', title: 'BeginFrame Capture', detail: '60Hz' },
  { id: 'spline', title: 'Spline Pointer', detail: 'Bezier' },
  { id: 'dolly', title: 'Focal Push-In', detail: '1.0x Lock' },
  { id: 'qa', title: 'DOM Sweep', detail: '0 Clip' },
];

export const BenchScreenStudioApp: React.FC = () => {
  const frame = useCurrentFrame();
  const activeStage = Math.floor(frame / 120) % PANEL_STAGES.length;
  const progressPct = Math.round(((frame % 240) / 240) * 100);

  return (
    <BrandStage design="darkObsidian" showCornerGlow showSubtleGrid>
      <Audio src={staticFile('audio/word_timed_proof/vo_tight.wav')} volume={1} />
      <AmbientDepthLayers variant="caustic-prism" ambientDriftPx={14} />

      {/* Settled outside 3D focal push-in so headers stay 1.0x crisp inside viewport */}
      <div
        style={{
          position: 'absolute',
          top: 52,
          left: 96,
          right: 96,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          zIndex: 20,
        }}
      >
        <h1 style={{ margin: 0, fontSize: 48, fontWeight: 900, color: '#f8fafc' }}>
          Spline Focal Walkthrough
        </h1>
        <span
          style={{
            fontSize: 19,
            fontWeight: 700,
            color: '#38bdf8',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {progressPct}% BUFFERED
        </span>
      </div>

      <CinematicCameraStage
        rigPreset="screen-studio"
        focusPoints={[
          { frame: 0, targetX: 0.5, targetY: 0.55, targetScale: 1.0, rotateXDeg: 0, rotateYDeg: 0 },
          { frame: 150, targetX: 0.42, targetY: 0.52, targetScale: 1.12, rotateXDeg: 0, rotateYDeg: 0 },
          { frame: 360, targetX: 0.58, targetY: 0.52, targetScale: 1.12, rotateXDeg: 0, rotateYDeg: 0 },
          { frame: 600, targetX: 0.58, targetY: 0.62, targetScale: 1.12, rotateXDeg: 0, rotateYDeg: 0 },
          { frame: 840, targetX: 0.5, targetY: 0.55, targetScale: 1.0, rotateXDeg: 0, rotateYDeg: 0 },
        ]}
      >
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '140px 96px 64px' }}>
          <HeroUiDevice3D
            variant="glass-window"
            title="screen-studio.capture"
            statusBadge="SPLINE TRACKED"
            width={1180}
            height={520}
            enterRotateXDeg={4}
            enterRotateYDeg={-6}
            restRotateXDeg={0}
            restRotateYDeg={0}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 28,
                padding: 40,
                height: '100%',
                backgroundColor: '#090f1e',
                boxSizing: 'border-box',
              }}
            >
              {PANEL_STAGES.map((stage, idx) => {
                const active = idx === activeStage;
                const pulseWidth = active ? Math.min(96, 35 + (frame % 120) * 0.5) : 28;
                return (
                  <div
                    key={stage.id}
                    style={{
                      padding: 28,
                      borderRadius: 16,
                      backgroundColor: active ? '#13203d' : '#0e1629',
                      border: active ? '2px solid #38bdf8' : '1px solid rgba(148, 163, 184, 0.24)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 26, fontWeight: 800, color: '#f8fafc' }}>{stage.title}</span>
                      <span style={{ fontSize: 16, fontWeight: 700, color: '#38bdf8' }}>{stage.detail}</span>
                    </div>
                    <div style={{ height: 12, borderRadius: 999, backgroundColor: '#1e293b', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${pulseWidth}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, #38bdf8, #34d399)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <AnimatedCursor
              coordMode="percent"
              waypoints={[
                { frame: 0, x: 18, y: 40, click: false },
                { frame: 120, x: 70, y: 40, click: true },
                { frame: 360, x: 70, y: 86, click: true },
                { frame: 600, x: 18, y: 86, click: true },
                { frame: 840, x: 48, y: 50, click: false },
              ]}
            />
          </HeroUiDevice3D>
        </AbsoluteFill>
      </CinematicCameraStage>
    </BrandStage>
  );
};
