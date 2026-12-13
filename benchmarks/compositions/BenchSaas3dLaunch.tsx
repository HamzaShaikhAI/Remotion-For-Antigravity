import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BrandStage } from '../../src/engines/design/BrandContext';
import {
  AmbientDepthLayers,
  AnimatedCursor,
  CinematicCameraStage,
  HeroUiDevice3D,
} from '../../src/engines/cinematic';
import { CanvasEffectsMatrix } from '../../src/engines/effects/CanvasEffectsMatrix';
import { R3fShaderStage } from '../../src/engines/three/R3fShaderStage';

export const BenchSaas3dLaunch: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const settled = frame >= 18;
  const enterOffsetY = settled ? 0 : Math.max(0, (18 - frame) * 1.0);
  const activeStep = Math.floor(frame / 180) % 4;
  const latencyMs = (4.2 + Math.sin(frame * 0.08) * 1.1).toFixed(1);
  const throughputKps = Math.round(142 + Math.cos(frame * 0.06) * 18);

  const metrics = [
    { label: 'GPU Draw', value: `${latencyMs} ms`, bar: 0.55 + Math.sin(frame * 0.09) * 0.2 },
    { label: 'Frame Lock', value: '60.0 FPS', bar: 0.92 + Math.cos(frame * 0.05) * 0.05 },
    { label: 'Edge QPS', value: `${throughputKps}K/s`, bar: 0.68 + Math.sin(frame * 0.07 + 1) * 0.18 },
    { label: 'Drift Score', value: '0.00 px', bar: 0.85 + Math.cos(frame * 0.08 + 2) * 0.1 },
  ];

  void fps;

  return (
    <BrandStage design="darkObsidian" showCornerGlow showSubtleGrid>
      <Audio src={staticFile('audio/cinematic_visual/vo_tight.wav')} volume={1} />
      <AmbientDepthLayers variant="orbital-blueprint" ambientDriftPx={16} />

      <AbsoluteFill style={{ opacity: 0.48 }}>
        <R3fShaderStage
          shader="aurora"
          model="icosa-core"
          colorA="#38bdf8"
          colorB="#818cf8"
          intensity={1.15}
          orbitSpeed={0.55}
          bassEnergy={Math.abs(Math.sin(frame * 0.07)) * 0.5}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: 0.35, pointerEvents: 'none' }}>
        <CanvasEffectsMatrix effects={[{ type: 'lightLeak', intensity: 0.35 }]}>
          <div style={{ width: '100%', height: '100%' }} />
        </CanvasEffectsMatrix>
      </AbsoluteFill>

      <CinematicCameraStage
        rigPreset="linear-slab"
        focusPoints={[
          { frame: 0, targetX: 0.5, targetY: 0.52, targetScale: 0.96, rotateXDeg: 4, rotateYDeg: -6 },
          { frame: 240, targetX: 0.42, targetY: 0.48, targetScale: 1.06, rotateXDeg: 0, rotateYDeg: 0 },
          { frame: 600, targetX: 0.58, targetY: 0.54, targetScale: 1.08, rotateXDeg: 0, rotateYDeg: 0 },
          { frame: 960, targetX: 0.5, targetY: 0.5, targetScale: 1.0, rotateXDeg: 0, rotateYDeg: 0 },
        ]}
      >
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            padding: '56px 96px',
          }}
        >
          <div style={{ width: '100%', maxWidth: 1220, display: 'flex', flexDirection: 'column', gap: 28 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transform: settled ? 'none' : `translateY(${enterOffsetY.toFixed(1)}px)`,
              }}
            >
              <h1
                style={{
                  margin: 0,
                  fontSize: 48,
                  fontWeight: 900,
                  color: '#f8fafc',
                  letterSpacing: '-0.02em',
                }}
              >
                Zero-Drift 3D Stage
              </h1>
              <span
                style={{
                  padding: '8px 16px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(15, 23, 42, 0.92)',
                  border: '1px solid rgba(56, 189, 248, 0.65)',
                  color: '#38bdf8',
                  fontSize: 18,
                  fontWeight: 700,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {throughputKps}K OPS LIVE
              </span>
            </div>

            <HeroUiDevice3D
              variant="glass-window"
              title="mesh-runtime.ts"
              statusBadge="LOCKED 60FPS"
              width={1180}
              height={520}
              enterRotateXDeg={7}
              enterRotateYDeg={-9}
              restRotateXDeg={0}
              restRotateYDeg={0}
              floatingChips={[
                { label: 'ANGLE WebGL', anchor: 'bottom-right', tone: 'accent' },
                { label: '0px Jitter', anchor: 'bottom-left', tone: 'success' },
              ]}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 24,
                  padding: 36,
                  height: '100%',
                  backgroundColor: '#090f1e',
                  boxSizing: 'border-box',
                }}
              >
                {metrics.map((m, idx) => {
                  const isFocused = idx === activeStep;
                  const fillPct = Math.round(Math.min(0.98, Math.max(0.18, m.bar)) * 100);
                  return (
                    <div
                      key={m.label}
                      style={{
                        padding: 24,
                        borderRadius: 16,
                        backgroundColor: isFocused ? '#111c35' : '#0d1528',
                        border: isFocused ? '2px solid #38bdf8' : '1px solid rgba(148, 163, 184, 0.25)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 20, fontWeight: 700, color: '#cbd5e1' }}>{m.label}</span>
                        <span
                          style={{
                            fontSize: 28,
                            fontWeight: 800,
                            color: '#f8fafc',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {m.value}
                        </span>
                      </div>
                      <div
                        style={{
                          height: 14,
                          borderRadius: 999,
                          backgroundColor: '#1e293b',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${fillPct}%`,
                            height: '100%',
                            borderRadius: 999,
                            background: 'linear-gradient(90deg, #38bdf8, #818cf8)',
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
                  { frame: 0, x: 18, y: 42, click: false },
                  { frame: 180, x: 68, y: 42, click: true },
                  { frame: 360, x: 68, y: 85, click: true },
                  { frame: 540, x: 18, y: 85, click: true },
                  { frame: 900, x: 46, y: 44, click: false },
                ]}
              />
            </HeroUiDevice3D>
          </div>
        </AbsoluteFill>
      </CinematicCameraStage>
    </BrandStage>
  );
};
