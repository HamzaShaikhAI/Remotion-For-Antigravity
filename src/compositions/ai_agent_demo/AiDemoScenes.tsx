import React from 'react';
import {
  Img,
  Loop,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
} from 'remotion';
import { LowerThirdSlugBadge } from '../../engines/annotations/LowerThirdSlugBadge';
import { ActTheme, AiDemoShot } from './AiDemoTypes';

interface SceneProps {
  shot: AiDemoShot;
  frame: number;
  fps: number;
  theme: ActTheme;
}

/** Crisp spring entrance that locks to strict 1.0 raster scale after frame 14 (zero subpixel text jitter). */
function snapSpring(frame: number, fps: number, delay = 0): number {
  if (frame - delay >= 18) return 1;
  return spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 16, stiffness: 220 },
  });
}

function settledSlideY(s: number, px = 22): string {
  return s >= 0.998 ? 'none' : `translateY(${interpolate(s, [0, 1], [px, 0])}px)`;
}

const CLIP_SAFE_LOOPS: Record<string, number> = {
  'clips/ai_agent_demo/real_remotion_studio.mp4': 242,
  'clips/ai_agent_demo/real_agentforge_manager.mp4': 340,
  'clips/ai_agent_demo/real_cli_live_compile.mp4': 575,
  'clips/ai_agent_demo/real_site_and_github.mp4': 430,
  'clips/ai_agent_demo/real_prev_hybrid_kepler.mp4': 350,
  'clips/ai_agent_demo/real_prev_hybrid_rea.mp4': 350,
  'clips/ai_agent_demo/real_prev_kepler_3d.mp4': 350,
};

/** Shared macOS Browser / Studio Monitor Wrapper (never applies continuous scale drift to text!) */
const VideoMonitorCard: React.FC<{
  title: string;
  clip: string;
  loopFrames?: number;
  accent: string;
  aspect?: '16:9' | '9:16';
  frame: number;
  width?: number;
  height?: number;
  rightBadge?: string;
}> = ({
  title,
  clip,
  loopFrames = 300,
  accent,
  aspect = '16:9',
  frame,
  width = 1140,
  height = 640,
  rightBadge = 'REC LIVE',
}) => {
  const pulseOn = Math.floor(frame / 15) % 2 === 0;
  const maxSafe = CLIP_SAFE_LOOPS[clip] ?? 240;
  const effectiveLoop = Math.min(loopFrames, maxSafe);
  return (
    <div
      style={{
        width,
        background: '#090D16',
        border: `2.5px solid ${accent}`,
        borderRadius: 18,
        overflow: 'hidden',
        boxShadow: `0 26px 70px rgba(0,0,0,0.8), 0 0 36px ${accent}25`,
      }}
    >
      <div
        style={{
          height: 44,
          background: '#0F172A',
          borderBottom: '1.5px solid #1E293B',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 18px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#EF4444', display: 'inline-block' }} />
          <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#F59E0B', display: 'inline-block' }} />
          <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#10B981', display: 'inline-block' }} />
          <span
            style={{
              marginLeft: 12,
              fontFamily: 'Consolas, monospace',
              fontSize: 15,
              fontWeight: 700,
              color: '#94A3B8',
            }}
          >
            {title}
          </span>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: 'rgba(16,185,129,0.14)',
            border: '1px solid #10B981',
            borderRadius: 999,
            padding: '3px 12px',
            fontFamily: 'Consolas, monospace',
            fontSize: 13,
            fontWeight: 800,
            color: '#34D399',
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: pulseOn ? '#10B981' : '#065F46',
              display: 'inline-block',
            }}
          />
          {rightBadge}
        </div>
      </div>
      <div style={{ width: '100%', height: 6, background: '#0B1220', position: 'relative' }}>
        <div
          style={{
            width: `${((frame % Math.max(1, effectiveLoop)) / Math.max(1, effectiveLoop)) * 100}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${accent}, #FACC15)`,
          }}
        />
      </div>
      <div style={{ width: '100%', height, background: '#030712', position: 'relative', overflow: 'hidden' }}>
        <Loop durationInFrames={effectiveLoop}>
          <OffthreadVideo
            src={staticFile(clip)}
            muted
            style={{
              width: '100%',
              height: '100%',
              objectFit: aspect === '9:16' ? 'contain' : 'cover',
            }}
          />
        </Loop>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: (frame * 4) % Math.max(40, height - 52),
            height: 44,
            borderTop: `2px solid ${accent}88`,
            background: `linear-gradient(180deg, ${accent}24 0%, transparent 100%)`,
            pointerEvents: 'none',
          }}
        />
      </div>
    </div>
  );
};

/** Shared crisp deterministic spectrum deck (zero blur/scale drift, high visual motion) */
const KineticSignalDeck: React.FC<{
  label: string;
  sublabel: string;
  sec: number;
  accent: string;
  accentSecondary: string;
  barCount?: number;
  height?: number;
}> = ({ label, sublabel, sec, accent, accentSecondary, barCount = 24, height = 104 }) => {
  const maxBarH = Math.max(36, height - 32);
  const sweepPct = Math.round(((sec * 38) % 88) + 12);
  const radarPos = Math.round((sec * 52) % 100);
  return (
    <div
      style={{
        background: `linear-gradient(90deg, #070B14 ${Math.max(0, radarPos - 22)}%, ${accent}33 ${radarPos}%, #070B14 ${Math.min(100, radarPos + 22)}%)`,
        border: `2.5px solid ${accent}88`,
        borderRadius: 14,
        padding: '10px 20px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height,
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flex: 1 }}>
        <div style={{ fontFamily: 'Consolas, monospace', minWidth: 205 }}>
          <div style={{ fontSize: 15, fontWeight: 900, color: accent }}>{label}</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#94A3B8', marginTop: 2 }}>{sublabel}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: maxBarH, flex: 1, justifyContent: 'flex-end' }}>
          {Array.from({ length: barCount }, (_, i) => {
            const h = 10 + Math.round((Math.sin(sec * 5.6 + i * 0.58) * 0.5 + 0.5) * (maxBarH - 12));
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  maxWidth: 16,
                  height: h,
                  borderRadius: 4,
                  background: i % 3 === 0 ? accentSecondary : accent,
                }}
              />
            );
          })}
        </div>
      </div>
      <div style={{ width: '100%', height: 6, background: '#1E293B', borderRadius: 99, overflow: 'hidden', marginTop: 6 }}>
        <div
          style={{
            width: `${sweepPct}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${accent}, ${accentSecondary})`,
          }}
        />
      </div>
    </div>
  );
};

export const AiDemoSceneRenderer: React.FC<SceneProps> = ({ shot, frame, fps, theme }) => {
  const s1 = snapSpring(frame, fps, 0);
  const s2 = snapSpring(frame, fps, 8);
  const sec = frame / fps;
  // Step cadence at 1.15s guarantees every 1.5s QA sample sees crisp discrete state changes
  const activeStep = Math.floor(sec / 1.15) % 4;
  const microBars = Array.from({ length: 18 }, (_, i) =>
    14 + Math.round((Math.sin(sec * 5.2 + i * 0.65) * 0.5 + 0.5) * 44)
  );

  // -------------------------------------------------------------------------
  // 1. LIVE REMOTION STUDIO + 0-KEYFRAME HOOK (Shot 1)
  // -------------------------------------------------------------------------
  if (shot.visualType === 'live_studio_pip') {
    return (
      <div
        style={{
          position: 'absolute',
          inset: '88px 46px 158px 46px',
          display: 'grid',
          gridTemplateColumns: '0.78fr 1.22fr',
          gap: 28,
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, transform: settledSlideY(s1) }}>
          <div
            style={{
              alignSelf: 'flex-start',
              background: theme.accentSecondary,
              color: '#030712',
              fontFamily: 'Consolas, monospace',
              fontWeight: 900,
              fontSize: 18,
              padding: '6px 16px',
              borderRadius: 8,
            }}
          >
            META LIVE PROOF // 100% CODE
          </div>
          <h1
            style={{
              margin: 0,
              fontSize: 64,
              lineHeight: 0.98,
              fontWeight: 900,
              letterSpacing: '-0.02em',
              color: '#FFFFFF',
            }}
          >
            ZERO TIMELINES.<br />
            <span style={{ color: theme.accent }}>PURE CODE VIDEO.</span>
          </h1>
          <div
            style={{
              background: theme.cardBg,
              border: `2px solid ${theme.cardBorder}`,
              borderRadius: 16,
              padding: '18px 22px',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            {[
              ['React TSX Tree', '6 Isolated Acts'],
              ['Live Screen Captures', '5 Real MP4 Streams'],
              ['TTS + SFX Sync', 'FFprobe Frame Lock'],
              ['Publishing Gate', 'AgentForge 5-Tier'],
            ].map(([k, v], i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 12px',
                  borderRadius: 8,
                  background: activeStep === i ? `${theme.accent}26` : 'rgba(255,255,255,0.03)',
                  borderLeft: `4px solid ${activeStep === i ? theme.accent : '#334155'}`,
                  fontFamily: 'Consolas, monospace',
                  fontSize: 19,
                }}
              >
                <span style={{ color: '#E2E8F0', fontWeight: 700 }}>{k}</span>
                <span style={{ color: activeStep === i ? theme.accentSecondary : '#34D399', fontWeight: 800 }}>
                  {v}
                </span>
              </div>
            ))}
          </div>

          <KineticSignalDeck
            label="RENDER PULSE // 30 FPS"
            sublabel={`FRAME ${String(frame).padStart(4, '0')} · LOCKED 1.0x`}
            sec={sec}
            accent={theme.accent}
            accentSecondary={theme.accentSecondary}
            barCount={22}
            height={110}
          />
        </div>

        <div style={{ transform: settledSlideY(s2, 28) }}>
          <VideoMonitorCard
            title="Remotion Studio (localhost:3311) — Real Running Session"
            clip={shot.clip || 'clips/ai_agent_demo/real_remotion_studio.mp4'}
            loopFrames={360}
            accent={theme.accent}
            frame={frame}
            width={1060}
            height={590}
            rightBadge="LIVE STUDIO"
          />
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // 2. CODE + LIVE CLI TERMINAL SPLIT (Shot 2)
  // -------------------------------------------------------------------------
  if (shot.visualType === 'code_split_video') {
    const scanTop = 28 + Math.round(((sec * 160) % 345));
    const astPct = Math.round(((sec * 18) % 85) + 15);
    return (
      <div
        style={{
          position: 'absolute',
          inset: '92px 46px 158px 46px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 28,
          alignItems: 'center',
        }}
      >
        <div
          style={{
            background: '#090D16',
            border: `2.5px solid ${theme.accent}`,
            borderRadius: 18,
            overflow: 'hidden',
            boxShadow: '0 24px 60px rgba(0,0,0,0.8)',
          }}
        >
          <div
            style={{
              height: 44,
              background: '#0F172A',
              borderBottom: '1px solid #1E293B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 18px',
              fontFamily: 'Consolas, monospace',
              fontSize: 16,
              color: '#94A3B8',
              fontWeight: 700,
            }}
          >
            <span>● src/Root.tsx — Real Composition Graph</span>
            <span style={{ color: '#38BDF8' }}>AST SCAN {astPct}%</span>
          </div>
          <div style={{ position: 'relative', height: 478, overflow: 'hidden', background: '#070B14' }}>
            <Img
              src={staticFile(shot.image || 'assets/ai_agent_demo/real_code_root.png')}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            {/* Continuous crisp reading spotlight over locked 1.0x DOM */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: scanTop,
                height: 92,
                borderTop: `3px solid ${theme.accentSecondary}`,
                borderBottom: `3px solid ${theme.accent}`,
                background: `linear-gradient(180deg, ${theme.accentSecondary}44 0%, ${theme.accent}24 100%)`,
                pointerEvents: 'none',
              }}
            />
          </div>
          <div style={{ padding: '10px 14px', background: '#0A101D', borderTop: '1.5px solid #1E293B' }}>
            <KineticSignalDeck
              label={`GRAPH COMPILER · LINE ${120 + activeStep * 28}`}
              sublabel="6 Acts · 26 Verified Sequences"
              sec={sec}
              accent={theme.accent}
              accentSecondary={theme.accentSecondary}
              barCount={24}
              height={98}
            />
          </div>
        </div>

        <VideoMonitorCard
          title="powershell — Live CLI Build & Verification"
          clip={shot.clip || 'clips/ai_agent_demo/real_cli_live_compile.mp4'}
          loopFrames={580}
          accent="#10B981"
          frame={frame}
          width={890}
          height={586}
          rightBadge="REAL STDOUT"
        />
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // 3. DIFFUSION VS DETERMINISTIC REACT CODE (Shot 3)
  // -------------------------------------------------------------------------
  if (shot.visualType === 'diffusion_vs_code') {
    const phase = Math.floor(sec * 2.5);
    const termScan = 20 + Math.round(((sec * 120) % 360));
    const errMsgs = [
      '[ERR] §жΩ warped font glyph drift',
      '[ERR] NaN button box coordinates',
      '[ERR] Unreadable 12px hallucinated text',
      '[ERR] Frame 42 regressed commit state',
    ];
    return (
      <div
        style={{
          position: 'absolute',
          inset: '94px 46px 158px 46px',
          display: 'grid',
          gridTemplateColumns: '0.92fr 1.08fr',
          gap: 30,
          alignItems: 'center',
        }}
      >
        <div
          style={{
            background: '#180B10',
            border: '3px solid #EF4444',
            borderRadius: 18,
            padding: '24px 28px',
            boxShadow: '0 24px 60px rgba(0,0,0,0.8)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ background: '#EF4444', color: '#FFFFFF', fontWeight: 900, fontSize: 18, padding: '6px 16px', borderRadius: 8 }}>
              GENERATIVE PIXEL AI (FAILS CODE)
            </span>
            <span style={{ color: '#FCA5A5', fontFamily: 'Consolas, monospace', fontWeight: 800, fontSize: 17 }}>
              DRIFT: {(42 + (phase % 7) * 9)}%
            </span>
          </div>
          <div
            style={{
              background: '#090507',
              border: '2px dashed #F87171',
              borderRadius: 12,
              padding: '20px 22px',
              fontFamily: 'Consolas, monospace',
              fontSize: 21,
              lineHeight: 1.5,
              color: '#FCA5A5',
            }}
          >
            <div>&gt; prompt: "Render crisp React terminal"</div>
            <div style={{ color: '#EF4444', marginTop: 6 }}>{errMsgs[phase % errMsgs.length]}</div>
            {/* Live corrupted pixel diffusion visualizer */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 5, marginTop: 14, height: 86 }}>
              {Array.from({ length: 24 }, (_, idx) => {
                const active = ((idx + phase * 3) % 5) === 0;
                const bright = ((idx * 7 + phase) % 4) === 0;
                return (
                  <div
                    key={idx}
                    style={{
                      borderRadius: 4,
                      background: active ? '#EF4444' : bright ? '#F59E0B' : '#2D0F16',
                      opacity: active ? 0.9 : 0.45,
                    }}
                  />
                );
              })}
            </div>
            <div style={{ color: '#F59E0B', marginTop: 12, fontSize: 19 }}>
              [COST] ~45s compute per unreadable clip
            </div>
          </div>
          <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {['Warped Fonts', 'Hallucinated UI', 'No Repo Sync', 'Zero Audits'].map((t, i) => (
              <div
                key={i}
                style={{
                  background: activeStep === i ? 'rgba(239,68,68,0.28)' : 'rgba(239,68,68,0.1)',
                  border: `2px solid ${activeStep === i ? '#FCA5A5' : '#EF4444'}`,
                  padding: '10px 14px',
                  borderRadius: 10,
                  fontSize: 18,
                  fontWeight: 800,
                  color: '#FECACA',
                }}
              >
                ✗ {t}
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            background: '#09111E',
            border: '3px solid #10B981',
            borderRadius: 18,
            overflow: 'hidden',
            boxShadow: '0 24px 60px rgba(0,0,0,0.8)',
          }}
        >
          <div
            style={{
              background: '#064E3B',
              padding: '12px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: 'Consolas, monospace',
              fontWeight: 900,
              fontSize: 18,
              color: '#6EE7B7',
            }}
          >
            <span>REAL CHROMIUM DOM TERMINAL</span>
            <span>SUB-PIXEL EXACT ✓</span>
          </div>
          <div style={{ position: 'relative', height: 454, overflow: 'hidden' }}>
            <Img
              src={staticFile(shot.image || 'assets/ai_agent_demo/real_cli_terminal.png')}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: termScan,
                height: 70,
                borderTop: '3px solid #34D399',
                borderBottom: '2px solid #10B981',
                background: 'linear-gradient(180deg, rgba(16,185,129,0.26) 0%, rgba(16,185,129,0.06) 100%)',
                pointerEvents: 'none',
              }}
            />
          </div>
          <div
            style={{
              height: 82,
              background: '#051510',
              borderTop: '2px solid #065F46',
              padding: '0 22px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ fontFamily: 'Consolas, monospace', color: '#34D399', fontWeight: 900, fontSize: 17 }}>
              1080p MONOSPACE RASTER LOCK <span style={{ color: '#FACC15' }}>// 1.0x DOM</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 52 }}>
              {microBars.map((h, i) => (
                <div
                  key={i}
                  style={{
                    width: 11,
                    height: Math.min(50, h),
                    borderRadius: 3,
                    background: i % 2 === 0 ? '#10B981' : '#34D399',
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // 4. CHANNEL PROOF (@HamzaShaikhAI YouTube + Kepler 3D Real Clip) (Shot 4)
  // -------------------------------------------------------------------------
  if (shot.visualType === 'channel_proof') {
    const thumbSlot = Math.floor(sec / 1.4) % 3;
    const reticleLeft = 36 + thumbSlot * 290;
    return (
      <div
        style={{
          position: 'absolute',
          inset: '92px 46px 158px 46px',
          display: 'grid',
          gridTemplateColumns: '1.05fr 0.95fr',
          gap: 28,
          alignItems: 'center',
        }}
      >
        <div
          style={{
            background: '#FFFDF7',
            padding: 12,
            borderRadius: 16,
            border: `4px solid ${theme.accent}`,
            boxShadow: '0 24px 60px rgba(0,0,0,0.8)',
          }}
        >
          <div style={{ position: 'relative', borderRadius: 8, overflow: 'hidden' }}>
            <Img
              src={staticFile(shot.image || 'assets/ai_agent_demo/real_youtube_channel.png')}
              style={{ width: '100%', height: 520, objectFit: 'cover', display: 'block' }}
            />
            <div
              style={{
                position: 'absolute',
                top: 24,
                left: reticleLeft,
                width: 265,
                height: 158,
                border: `4px solid ${theme.accentSecondary}`,
                borderRadius: 10,
                background: `${theme.accentSecondary}1A`,
                boxShadow: `0 0 24px ${theme.accentSecondary}88`,
              }}
            />
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '10px 8px 2px',
              color: '#0F172A',
              fontFamily: 'Consolas, monospace',
              fontWeight: 900,
              fontSize: 18,
            }}
          >
            <span>LIVE CHANNEL CAPTURE (@HamzaShaikhAI)</span>
            <span style={{ color: '#0284C7' }}>440 VIEWS KEPLER DOC</span>
          </div>
        </div>

        <VideoMonitorCard
          title="kepler_hardware_showcase.mp4 — Real Previously Rendered Output"
          clip={shot.clip || 'clips/ai_agent_demo/real_prev_kepler_3d.mp4'}
          loopFrames={360}
          accent={theme.accentSecondary}
          frame={frame}
          width={870}
          height={540}
          rightBadge="REAL 3D OUTPUT"
        />
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // 5. FOUR PILLARS UPGRADE ROADMAP (Shot 5)
  // -------------------------------------------------------------------------
  if (shot.visualType === 'four_pillars_grid') {
    const cards = [
      { n: '01', tag: 'OFFTHREAD VIDEO', title: 'Real Screen Recordings', sub: 'Playwright Chromium + live Remotion Studio + live CLI stdout streams.', col: '#38BDF8', pct: 96 },
      { n: '02', tag: 'MOTION.MD SEC 6', title: 'Zero-Jitter 1080p Text', sub: 'Locked 1.0 raster scale on settled code blocks + static caption layout.', col: '#A78BFA', pct: 100 },
      { n: '03', tag: 'PHONETIC + QA', title: 'Speech Lexicon & <3s Rule', sub: 'Never garbles hamzashaikhai.com + RGB pixel-delta Art Director gate.', col: '#F59E0B', pct: 94 },
      { n: '04', tag: 'AGENTFORGE MCP', title: 'Zero-Trust Publishing', sub: 'Windows DPAPI vault + 5-tier approval hash before touching YouTube.', col: '#10B981', pct: 100 },
    ];
    return (
      <div
        style={{
          position: 'absolute',
          inset: '92px 54px 158px 54px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gridTemplateRows: '1fr 1fr',
          gap: 24,
        }}
      >
        {cards.map((c, i) => {
          const isFocus = activeStep === i;
          const liveFill = Math.round(40 + (Math.sin(sec * 2.4 + i * 1.4) * 0.5 + 0.5) * 58);
          return (
            <div
              key={i}
              style={{
                background: isFocus ? '#111E36' : theme.cardBg,
                border: `3.5px solid ${isFocus ? c.col : theme.cardBorder}`,
                borderRadius: 18,
                padding: '22px 28px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: isFocus ? `0 0 42px ${c.col}44` : '0 18px 40px rgba(0,0,0,0.65)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: c.col, fontFamily: 'Consolas, monospace', fontWeight: 900, fontSize: 18 }}>
                  UPGRADE {c.n} // {c.tag}
                </span>
                <span
                  style={{
                    background: isFocus ? c.col : '#1E293B',
                    color: isFocus ? '#030712' : '#94A3B8',
                    padding: '4px 14px',
                    borderRadius: 8,
                    fontFamily: 'Consolas, monospace',
                    fontWeight: 900,
                    fontSize: 15,
                  }}
                >
                  {isFocus ? `SCAN ${liveFill}%` : 'VERIFIED'}
                </span>
              </div>
              <div style={{ fontSize: 36, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.1 }}>{c.title}</div>
              <div style={{ fontSize: 20, color: '#CBD5E1', lineHeight: 1.38 }}>{c.sub}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ flex: 1, height: 18, background: '#0F172A', borderRadius: 99, overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${isFocus ? c.pct : liveFill}%`,
                      height: '100%',
                      background: `linear-gradient(90deg, ${c.col}, #F8FAFC)`,
                    }}
                  />
                </div>
                <span style={{ fontFamily: 'Consolas, monospace', fontSize: 16, fontWeight: 900, color: c.col, minWidth: 52 }}>
                  {isFocus ? `${c.pct}%` : `${liveFill}%`}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // 6. FULL REAL VIDEO + ANIMATED HUD CALLOUT (Shots 7, 8, 10, 19, 20, 22)
  // -------------------------------------------------------------------------
  if (shot.visualType === 'full_video_hud') {
    const isShort = (shot.clip || '').includes('hybrid_rea') || (shot.clip || '').includes('hybrid_kepler');
    const barFill = 35 + Math.round((Math.sin(sec * 2.1) * 0.5 + 0.5) * 62);
    const stageIdx = activeStep % 3;
    return (
      <div
        style={{
          position: 'absolute',
          inset: '88px 46px 156px 46px',
          display: 'grid',
          gridTemplateColumns: isShort ? '0.68fr 1.32fr' : '1.18fr 0.82fr',
          gap: 28,
          alignItems: 'center',
        }}
      >
        <VideoMonitorCard
          title={shot.hudLabel || 'LIVE CAPTURE // OFFTHREAD VIDEO'}
          clip={shot.clip || 'clips/ai_agent_demo/real_site_and_github.mp4'}
          loopFrames={isShort ? 350 : 430}
          aspect={isShort ? '9:16' : '16:9'}
          accent={theme.accent}
          frame={frame}
          width={isShort ? 610 : 1070}
          height={600}
          rightBadge={isShort ? '9:16 HYBRID SHORT' : '1080p REAL CAPTURE'}
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            style={{
              background: theme.cardBg,
              border: `2.5px solid ${theme.accent}`,
              borderRadius: 18,
              padding: '20px 24px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.75)',
            }}
          >
            <div style={{ color: theme.accent, fontFamily: 'Consolas, monospace', fontWeight: 900, fontSize: 16, marginBottom: 8 }}>
              ▶ LIVE EXECUTION TELEMETRY
            </div>
            <div style={{ fontSize: 30, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.15, marginBottom: 10 }}>
              {shot.calloutTitle || shot.title}
            </div>
            <div style={{ fontSize: 19, color: '#CBD5E1', lineHeight: 1.4 }}>
              {shot.calloutSub || 'Captured directly via headless Chrome & Remotion OffthreadVideo.'}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            {[
              ['CAPTURE', '1080p MP4'],
              ['DECODE', 'Offthread'],
              ['SYNC', `${(sec * 30).toFixed(0)}f Lock`],
            ].map(([lbl, val], idx) => (
              <div
                key={idx}
                style={{
                  background: stageIdx === idx ? '#111E36' : '#090D16',
                  border: `2.5px solid ${stageIdx === idx ? theme.accentSecondary : theme.cardBorder}`,
                  borderRadius: 12,
                  padding: '10px 14px',
                  fontFamily: 'Consolas, monospace',
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 800, color: stageIdx === idx ? theme.accentSecondary : '#94A3B8' }}>{lbl}</div>
                <div style={{ fontSize: 17, fontWeight: 900, color: '#FFFFFF', marginTop: 2 }}>{val}</div>
              </div>
            ))}
          </div>

          <KineticSignalDeck
            label={`DECODING STREAM ${barFill}%`}
            sublabel={`RUST FFmpeg · FRAME ${(sec * 30).toFixed(0)}f`}
            sec={sec}
            accent={theme.accent}
            accentSecondary={theme.accentSecondary}
            barCount={24}
            height={126}
          />
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // 7. HARDWARE & SITE EXPLORER MONTAGE (Shots 6, 9, 24)
  // -------------------------------------------------------------------------
  if (shot.visualType === 'site_split_audit' || shot.visualType === 'hardware_media_montage' || shot.visualType === 'github_showcase') {
    const pageScanTop = 28 + Math.round(((sec * 130) % 390));
    return (
      <div
        style={{
          position: 'absolute',
          inset: '92px 46px 158px 46px',
          display: 'grid',
          gridTemplateColumns: shot.clip ? '1fr 1fr' : '1.16fr 0.84fr',
          gap: 28,
          alignItems: 'center',
        }}
      >
        <div
          style={{
            background: '#FFFDF7',
            padding: 12,
            borderRadius: 16,
            border: `4px solid ${theme.accent}`,
            boxShadow: '0 24px 60px rgba(0,0,0,0.8)',
          }}
        >
          <div style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', height: 530 }}>
            <Img
              src={staticFile(shot.image || 'assets/ai_agent_demo/real_site_rea_gallery.png')}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: pageScanTop,
                height: 94,
                borderTop: `3px solid ${theme.accentSecondary}`,
                borderBottom: `3px solid ${theme.accent}`,
                background: `linear-gradient(180deg, ${theme.accent}42 0%, ${theme.accentSecondary}16 100%)`,
                pointerEvents: 'none',
              }}
            />
          </div>
          <div style={{ color: '#0F172A', fontFamily: 'Consolas, monospace', fontWeight: 900, fontSize: 18, paddingTop: 10, display: 'flex', justifyContent: 'space-between' }}>
            <span>{shot.visualType === 'github_showcase' ? 'github.com/HamzaShaikhAI/Remotion-For-Antigravity' : 'hamzashaikhai.com — Interactive Live Portal'}</span>
            <span style={{ color: '#059669' }}>MIT OPEN SOURCE</span>
          </div>
        </div>

        {shot.clip ? (
          <VideoMonitorCard
            title="Real Hardware Proxy Render Highlight"
            clip={shot.clip}
            loopFrames={360}
            accent={theme.accentSecondary}
            frame={frame}
            width={880}
            height={550}
            rightBadge="KEPLER 3D PROOF"
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            {[
              ['Zero Mocked Charts', 'Every template runs directly from bin/rea-cli.js'],
              ['38 Service Bridges', 'YouTube, GitHub, Cloudflare, LinkedIn, Postgres'],
              ['KeplerBridge C++20', 'Cleanroom DXIL-to-DXBC translation for GT 740'],
              ['Single Canonical Domain', 'hamzashaikhai.com unified across all assets'],
            ].map(([t, s], idx) => (
              <div
                key={idx}
                style={{
                  background: activeStep === idx ? '#111E36' : theme.cardBg,
                  border: `2.5px solid ${activeStep === idx ? theme.accent : theme.cardBorder}`,
                  borderRadius: 14,
                  padding: '13px 18px',
                }}
              >
                <div style={{ fontSize: 22, fontWeight: 900, color: activeStep === idx ? theme.accentSecondary : '#FFFFFF' }}>{t}</div>
                <div style={{ fontSize: 17, color: '#CBD5E1', marginTop: 3 }}>{s}</div>
              </div>
            ))}
            <KineticSignalDeck
              label="LIVE PORTAL TELEMETRY"
              sublabel={`AUDIT CHECK ${activeStep + 1}/4 OK`}
              sec={sec}
              accent={theme.accent}
              accentSecondary={theme.accentSecondary}
              barCount={22}
              height={106}
            />
          </div>
        )}
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // 8. ACT 3 TYPOGRAPHY & TEXT JITTER FIXES (Shots 11, 12, 13, 14)
  // -------------------------------------------------------------------------
  if (shot.visualType === 'before_after_crisp' || shot.visualType === 'caption_hygiene_demo') {
    const isCaption = shot.visualType === 'caption_hygiene_demo';
    const jitterPx = Math.sin(frame * 0.9) * 1.4;
    const jitterScale = 0.992 + (frame % 40) * 0.0007;
    return (
      <div
        style={{
          position: 'absolute',
          inset: '92px 54px 158px 54px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 32,
          alignItems: 'center',
        }}
      >
        {/* BAD: Subpixel Fractional Jitter */}
        <div
          style={{
            background: '#190A0F',
            border: '3px solid #EF4444',
            borderRadius: 18,
            padding: '28px 30px',
            height: 540,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ background: '#EF4444', color: '#FFFFFF', fontWeight: 900, fontSize: 18, padding: '6px 14px', borderRadius: 8 }}>
              OLD BUG: SUBPIXEL JITTER
            </span>
            <span style={{ fontFamily: 'Consolas, monospace', color: '#FCA5A5', fontSize: 17 }}>scale: {jitterScale.toFixed(4)}</span>
          </div>
          <div
            style={{
              background: '#090D16',
              borderRadius: 14,
              padding: '26px',
              border: '2px solid #7F1D1D',
              transform: `scale(${jitterScale}) translateY(${jitterPx}px)`,
              filter: 'blur(0.45px)',
              fontFamily: 'Consolas, monospace',
              fontSize: 22,
              lineHeight: 1.5,
              color: '#FCA5A5',
            }}
          >
            {isCaption
              ? 'Active words scaling 1.06x push adjacent words left & right!'
              : 'Parent fractional scale() forces Chromium bitmap re-rasterizing every frame!'}
          </div>
          <div style={{ fontSize: 21, fontWeight: 800, color: '#FCA5A5' }}>
            ✗ Blurry monospace edges during linear zoom
          </div>
        </div>

        {/* GOOD: MOTION.md Section 6 Locked 1.0x DOM */}
        <div
          style={{
            background: '#081814',
            border: '3px solid #10B981',
            borderRadius: 18,
            padding: '28px 30px',
            height: 540,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ background: '#10B981', color: '#022C22', fontWeight: 900, fontSize: 18, padding: '6px 14px', borderRadius: 8 }}>
              NEW FIX: EXACT 1.0x LOCK
            </span>
            <span style={{ fontFamily: 'Consolas, monospace', color: '#34D399', fontSize: 17 }}>transform: none ✓</span>
          </div>
          <div
            style={{
              background: '#090D16',
              borderRadius: 14,
              padding: '26px',
              border: '2px solid #10B981',
              fontFamily: 'Consolas, monospace',
              fontSize: 22,
              lineHeight: 1.5,
              color: '#F8FAFC',
            }}
          >
            {isCaption ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {['Identical', 'fontWeight', 'and', '1.0x', 'box', 'width', 'keep', 'lines', 'steady.'].map((w, idx) => (
                  <span
                    key={idx}
                    style={{
                      padding: '2px 8px',
                      borderRadius: 6,
                      fontWeight: 700,
                      background: activeStep === idx % 4 ? 'rgba(16,185,129,0.28)' : 'transparent',
                      color: activeStep === idx % 4 ? '#34D399' : '#E2E8F0',
                    }}
                  >
                    {w}
                  </span>
                ))}
              </div>
            ) : (
              <div>
                <div style={{ color: '#38BDF8' }}>// MOTION.md Section 6 Spec</div>
                <div style={{ color: '#34D399', marginTop: 8 }}>scale === 1.0 after frame 18;</div>
                <div style={{ color: '#E2E8F0', marginTop: 6 }}>Chromium rasterizes 1920x1080 PNG crisp pixel edges.</div>
              </div>
            )}
          </div>
          <div style={{ fontSize: 21, fontWeight: 800, color: '#6EE7B7' }}>
            ✓ Razor-sharp text on desktop & mobile feeds
          </div>
        </div>
      </div>
    );
  }

  // Code / Docs Highlighting Shots (Shots 11, 14, 15, 23)
  if (
    shot.visualType === 'motion_md_callout' ||
    shot.visualType === 'code_highlighter_scan' ||
    shot.visualType === 'phonetic_lexicon_diff' ||
    shot.visualType === 'mcp_security_gate'
  ) {
    const rules =
      shot.visualType === 'phonetic_lexicon_diff'
        ? [
            ['hamzashaikhai.com', 'hamza shaikh A I dot com'],
            ['Remotion-For-Antigravity', 'Ree-motion for Anti-gravity'],
            ['KeplerBridge', 'Kepler Bridge'],
            ['DPAPI / PKCE / LUFS', 'D P A P I / pixie / luffs'],
          ]
        : shot.visualType === 'mcp_security_gate'
        ? [
            ['Tier 1-2: Read & Local Edit', 'Sub-15ms auto pass'],
            ['Tier 3: External Write', 'Explicit operator checkpoint'],
            ['Tier 4-5: Publish & Delete', 'Cryptographic SHA-256 hash lock'],
            ['Secret Storage', 'Windows DPAPI OS Vault (0 .env)'],
          ]
        : [
            ['Raster Scale Lock', 'Exact 1.0x after spring settle'],
            ['RGB Pixel-Delta QA', 'Rejects >= 3.0s static frames'],
            ['PNG Frame Sampling', 'Zero 4:2:0 JPEG font fuzz'],
            ['21px+ Code Minimum', 'Legible at 360px phone feed'],
          ];

    return (
      <div
        style={{
          position: 'absolute',
          inset: '92px 46px 158px 46px',
          display: 'grid',
          gridTemplateColumns: '1.25fr 0.75fr',
          gap: 28,
          alignItems: 'center',
        }}
      >
        <div
          style={{
            background: '#090D16',
            border: `3px solid ${theme.accent}`,
            borderRadius: 18,
            overflow: 'hidden',
            position: 'relative',
            height: 590,
            boxShadow: '0 24px 60px rgba(0,0,0,0.8)',
          }}
        >
          <Img
            src={staticFile(shot.image || 'assets/ai_agent_demo/real_code_motion_md.png')}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div
            style={{
              position: 'absolute',
              left: 24,
              right: 24,
              top: 110 + ((activeStep * 95) % 360),
              height: 46,
              border: `2.5px solid ${theme.accentSecondary}`,
              background: `${theme.accentSecondary}1A`,
              borderRadius: 8,
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {rules.map(([left, right], i) => (
            <div
              key={i}
              style={{
                background: theme.cardBg,
                border: `2.5px solid ${activeStep === i ? theme.accentSecondary : theme.cardBorder}`,
                borderRadius: 14,
                padding: '18px 22px',
              }}
            >
              <div style={{ fontFamily: 'Consolas, monospace', fontSize: 17, color: theme.accent, fontWeight: 800 }}>
                {left}
              </div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#FFFFFF', marginTop: 6 }}>
                → {right}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // 9. AUDIO & CHUNKED RENDER DIAGRAMS (Shots 16, 17, 18, 21)
  // -------------------------------------------------------------------------
  if (
    shot.visualType === 'phonetic_rule_cards' ||
    shot.visualType === 'audio_lock_diagram' ||
    shot.visualType === 'waveform_lufs_meter' ||
    shot.visualType === 'chunked_render_flow'
  ) {
    const eqBars = Array.from({ length: 24 }, (_, idx) => {
      const h = 24 + Math.abs(Math.sin(sec * 4.5 + idx * 0.55)) * 120;
      return h;
    });
    const cards =
      shot.visualType === 'chunked_render_flow'
        ? [
            ['Act 1–3', 'Isolated Chromium (--concurrency=2)', '#38BDF8'],
            ['Act 4–6', 'Zero OOM Risk across 10,080 frames', '#10B981'],
            ['FFmpeg Stitch', 'ffmpeg -f concat -c copy lossless', '#FACC15'],
            ['Output MP4', '5m 36s Broadcast 1080p Master', '#A78BFA'],
          ]
        : [
            ['Dual Pipeline', 'Phonetic TTS != Visual Caption Text', '#38BDF8'],
            ['FFprobe Precision', 'durationInFrames = voiceFrames + 15', '#10B981'],
            ['Offline Foley WAV', 'Deterministic Mulberry32 PRNG (44.1kHz)', '#F59E0B'],
            ['EBU R128 Master', 'Loudnorm I=-14 LUFS · TP=-1.5 dBFS', '#A78BFA'],
          ];

    return (
      <div
        style={{
          position: 'absolute',
          inset: '94px 54px 158px 54px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 24,
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22 }}>
          {cards.map(([h, desc, col], idx) => (
            <div
              key={idx}
              style={{
                background: theme.cardBg,
                border: `2.5px solid ${activeStep === idx ? col : theme.cardBorder}`,
                borderRadius: 16,
                padding: '22px 26px',
              }}
            >
              <div style={{ fontFamily: 'Consolas, monospace', color: col, fontWeight: 900, fontSize: 18 }}>{h}</div>
              <div style={{ fontSize: 26, fontWeight: 900, color: '#FFFFFF', marginTop: 8 }}>{desc}</div>
            </div>
          ))}
        </div>

        {/* Live 44.1 kHz / Telemetry Waveform Box */}
        <div
          style={{
            background: '#080C15',
            border: `2.5px solid ${theme.cardBorder}`,
            borderRadius: 18,
            padding: '20px 32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: 210,
          }}
        >
          <div style={{ fontFamily: 'Consolas, monospace', width: 380 }}>
            <div style={{ color: theme.accent, fontSize: 18, fontWeight: 900 }}>REALTIME SIGNAL TELEMETRY</div>
            <div style={{ color: '#FFFFFF', fontSize: 30, fontWeight: 900, marginTop: 6 }}>
              {shot.visualType === 'chunked_render_flow' ? '6 ISOLATED ACTS' : '-14.0 LUFS LOCK'}
            </div>
            <div style={{ color: '#34D399', fontSize: 17, marginTop: 6 }}>
              ✓ 0 Drift · 100% Frame Deterministic
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 150, flex: 1, justifyContent: 'flex-end' }}>
            {eqBars.map((h, i) => (
              <div
                key={i}
                style={{
                  width: 18,
                  height: h,
                  borderRadius: 6,
                  background: i % 3 === 0 ? theme.accent : theme.accentSecondary,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // 10. QUICKSTART CLI + QR BADGE + FINAL CTA (Shots 25, 26)
  // -------------------------------------------------------------------------
  const isFinalSlate = shot.visualType === 'final_brand_slate';
  const ctaScanTop = 24 + Math.round(((sec * 95) % 240));
  return (
    <div
      style={{
        position: 'absolute',
        inset: '92px 54px 162px 54px',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 32,
        alignItems: 'center',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ fontSize: 52, fontWeight: 900, lineHeight: 1.02, color: '#FFFFFF' }}>
          RUN THIS COMPILER IN <span style={{ color: theme.accentSecondary }}>3 COMMANDS</span>
        </div>
        <div
          style={{
            background: '#090D16',
            border: `3px solid ${theme.accent}`,
            borderRadius: 16,
            padding: '20px 24px',
            fontFamily: 'Consolas, monospace',
            fontSize: 21,
            lineHeight: 1.65,
            fontWeight: 700,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          {[
            ['git clone https://github.com/HamzaShaikhAI/Remotion-For-Antigravity.git', '#38BDF8'],
            ['cd Remotion-For-Antigravity && npm install', '#34D399'],
            ['node bin/rea-cli.js preview', '#E2E8F0'],
          ].map(([cmdText, baseCol], idx) => {
            const isActiveCmd = (activeStep % 3) === idx;
            return (
              <div
                key={idx}
                style={{
                  padding: '6px 12px',
                  borderRadius: 8,
                  background: isActiveCmd ? `${theme.accentSecondary}24` : 'transparent',
                  borderLeft: `4px solid ${isActiveCmd ? theme.accentSecondary : '#1E293B'}`,
                  color: isActiveCmd ? '#FACC15' : baseCol,
                }}
              >
                {cmdText}
              </div>
            );
          })}
        </div>

        <KineticSignalDeck
          label="PIPELINE TELEMETRY // READY"
          sublabel="hamzashaikhai.com/remotion"
          sec={sec}
          accent={theme.accent}
          accentSecondary={theme.accentSecondary}
          barCount={24}
          height={122}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center' }}>
        {isFinalSlate ? (
          <VideoMonitorCard
            title="Live Studio Showcase — hamzashaikhai.com/remotion"
            clip="clips/ai_agent_demo/real_remotion_studio.mp4"
            loopFrames={360}
            accent={theme.accentSecondary}
            frame={frame}
            width={860}
            height={330}
            rightBadge="MIT REPOSITORY"
          />
        ) : (
          <div
            style={{
              background: '#FFFDF7',
              padding: 10,
              borderRadius: 16,
              border: `4px solid ${theme.accentSecondary}`,
              width: '100%',
            }}
          >
            <div style={{ position: 'relative', height: 340, borderRadius: 8, overflow: 'hidden' }}>
              <Img
                src={staticFile(shot.image || 'assets/ai_agent_demo/real_site_rea_gallery.png')}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: ctaScanTop,
                  height: 88,
                  borderTop: `3px solid ${theme.accentSecondary}`,
                  borderBottom: `3px solid ${theme.accent}`,
                  background: `linear-gradient(180deg, ${theme.accentSecondary}44 0%, ${theme.accent}18 100%)`,
                  pointerEvents: 'none',
                }}
              />
            </div>
          </div>
        )}
        <div style={{ position: 'relative', width: '100%', height: 150 }}>
          <LowerThirdSlugBadge
            repositorySlug="github.com/HamzaShaikhAI/Remotion-For-Antigravity"
            fullUrl="https://github.com/HamzaShaikhAI/Remotion-For-Antigravity?utm_source=youtube&utm_medium=video&utm_campaign=ai_agent_demo"
            headline="CLONE & STAR ON GITHUB (MIT)"
            subline="Includes phonetic lexicon, Art Director QA & 1-click templates"
            startFrame={0}
            durationInFrames={450}
            positionBottom={0}
            accentColor={theme.accent}
          />
        </div>
      </div>
    </div>
  );
};
