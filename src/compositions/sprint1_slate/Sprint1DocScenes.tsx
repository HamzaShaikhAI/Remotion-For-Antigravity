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
import { SprintDocShot, SprintDocTimeline } from './Sprint1DocTypes';

const SAFE_CLIP_LOOPS: Record<string, number> = {
  'clips/sprint1/desktop_android_opt_proof_1080p.mp4': 174,
  'clips/sprint1/desktop_site_android_opt_1080p.mp4': 144,
  'clips/sprint1/mobile_android_opt_430x932.mp4': 330,
  'clips/sprint1/desktop_agentforge_firewall_1080p.mp4': 184,
  'clips/ai_agent_demo/real_agentforge_manager.mp4': 340,
  'clips/ai_agent_demo/real_cli_live_compile.mp4': 450,
  'clips/ai_agent_demo/real_site_and_github.mp4': 360,
};

function snapSpring(frame: number, fps: number, delay = 0): number {
  if (frame - delay >= 18) return 1;
  return spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 16, stiffness: 220 },
  });
}

function settledSlideY(s: number, px = 20): string {
  return s >= 0.998 ? 'none' : `translateY(${interpolate(s, [0, 1], [px, 0])}px)`;
}

const KineticPulseDeck: React.FC<{
  frame: number;
  accent: string;
  accentAlt: string;
  height?: number;
}> = ({ frame, accent, accentAlt, height = 104 }) => {
  const bars = 26;
  const sweepPct = ((frame * 2.2) % 100);
  return (
    <div
      style={{
        height,
        background: '#060B15',
        border: `1.5px solid ${accent}44`,
        borderRadius: 14,
        padding: '10px 14px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: `${sweepPct}%`,
          width: 48,
          background: `linear-gradient(90deg, transparent, ${accent}1F, transparent)`,
          pointerEvents: 'none',
        }}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Consolas, monospace', fontSize: 13, fontWeight: 700, color: accent }}>
        <span>LIVE TELEMETRY STREAM</span>
        <span style={{ color: accentAlt }}>VERIFIED LOCAL</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: height - 44 }}>
        {Array.from({ length: bars }).map((_, idx) => {
          const wave = 0.25 + 0.7 * Math.abs(Math.sin(frame * 0.14 + idx * 0.48));
          const barColor = idx % 4 === 0 ? accentAlt : accent;
          return (
            <div
              key={idx}
              style={{
                flex: 1,
                height: `${Math.round(wave * 100)}%`,
                borderRadius: 3,
                background: barColor,
                opacity: 0.85,
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

const MonitorShell: React.FC<{
  title: string;
  clip?: string;
  image?: string;
  aspect?: '16:9' | '9:16';
  accent: string;
  frame: number;
  width: number;
  height: number;
}> = ({ title, clip, image, aspect = '16:9', accent, frame, width, height }) => {
  const maxLoop = clip ? (SAFE_CLIP_LOOPS[clip] ?? 220) : 220;
  return (
    <div
      style={{
        width,
        height,
        background: '#080D18',
        border: `2px solid ${accent}`,
        borderRadius: 16,
        overflow: 'hidden',
        boxShadow: `0 24px 64px rgba(0,0,0,0.82), 0 0 28px ${accent}22`,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          height: 40,
          background: '#0F172A',
          borderBottom: '1px solid #1E293B',
          padding: '0 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#EF4444', display: 'inline-block' }} />
          <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#F59E0B', display: 'inline-block' }} />
          <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#10B981', display: 'inline-block' }} />
          <span style={{ marginLeft: 10, fontFamily: 'Consolas, monospace', fontSize: 15, fontWeight: 700, color: '#E2E8F0' }}>
            {title}
          </span>
        </div>
        <span style={{ fontFamily: 'Consolas, monospace', fontSize: 13, fontWeight: 800, color: clip ? '#34D399' : '#38BDF8' }}>
          {clip ? 'REAL CAPTURE' : 'STUDIO PLATE'}
        </span>
      </div>
      <div style={{ flex: 1, background: '#030712', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' }}>
        {clip ? (
          <Loop durationInFrames={maxLoop}>
            <OffthreadVideo
              src={staticFile(clip)}
              muted
              style={{
                width: aspect === '9:16' ? 'auto' : '100%',
                height: '100%',
                objectFit: 'contain',
              }}
            />
          </Loop>
        ) : image ? (
          <>
            <Img
              src={staticFile(image)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: `scale(1.10) translate(${Math.sin(frame * 0.045) * 32}px, ${Math.cos(frame * 0.032) * 18}px)`,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: `${(frame * 2.4) % 100}%`,
                height: 6,
                background: `linear-gradient(90deg, transparent, ${accent}CC, transparent)`,
                boxShadow: `0 0 24px ${accent}`,
                pointerEvents: 'none',
              }}
            />
          </>
        ) : null}
      </div>
    </div>
  );
};

export const Sprint1SceneRenderer: React.FC<{
  shot: SprintDocShot;
  frame: number;
  fps: number;
  theme: SprintDocTimeline['themes'][number];
  repoSlug: string;
  siteUrl: string;
}> = ({ shot, frame, fps, theme, repoSlug, siteUrl }) => {
  const sMain = snapSpring(frame, fps, 2);
  const sCard = snapSpring(frame, fps, 8);
  const isMobileClip = Boolean(shot.clip && shot.clip.includes('430x932'));

  if (shot.visualType === 'outro-cta') {
    const activePill = Math.floor(frame / 45) % 3;
    const outroPills = ['MIT OPEN SOURCE', 'ZERO CLOUD TELEMETRY', 'FULL LOGS VERIFIED'];
    return (
      <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 80px 150px 80px', gap: 22 }}>
        <div
          style={{
            background: theme.cardBg,
            border: `2px solid ${theme.accent}`,
            borderRadius: 24,
            padding: '28px 36px',
            maxWidth: 1460,
            width: '100%',
            boxShadow: `0 28px 80px rgba(0,0,0,0.85), 0 0 40px ${theme.accent}24`,
            transform: settledSlideY(sMain, 24),
            display: 'flex',
            alignItems: 'center',
            gap: 32,
          }}
        >
          {shot.image && (
            <div style={{ width: 420, height: 240, borderRadius: 16, overflow: 'hidden', border: `2px solid ${theme.accent}66`, flexShrink: 0, position: 'relative' }}>
              <Img
                src={staticFile(shot.image)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: `scale(1.10) translate(${Math.sin(frame * 0.05) * 20}px, ${Math.cos(frame * 0.04) * 12}px)`,
                }}
              />
              <div style={{ position: 'absolute', left: 0, right: 0, top: `${(frame * 2.6) % 100}%`, height: 4, background: `linear-gradient(90deg, transparent, ${theme.accent}, transparent)`, pointerEvents: 'none' }} />
            </div>
          )}
          <div style={{ flex: 1, textAlign: 'left' }}>
            <div style={{ fontFamily: 'Consolas, monospace', fontSize: 18, fontWeight: 800, color: theme.accentAlt, letterSpacing: '0.1em' }}>
              {shot.hudLabel}
            </div>
            <h1 style={{ fontSize: 48, fontWeight: 900, margin: '10px 0', color: '#FFFFFF', lineHeight: 1.12 }}>
              {shot.calloutTitle}
            </h1>
            <p style={{ fontSize: 24, color: '#CBD5E1', margin: '0 0 18px 0', lineHeight: 1.38 }}>
              {shot.calloutSub}
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              {outroPills.map((pill, idx) => (
                <span
                  key={pill}
                  style={{
                    fontFamily: 'Consolas, monospace',
                    fontSize: 15,
                    fontWeight: 800,
                    padding: '8px 14px',
                    borderRadius: 10,
                    background: idx === activePill ? theme.accent : '#050811',
                    color: idx === activePill ? '#030712' : '#94A3B8',
                    border: `1.5px solid ${idx === activePill ? theme.accent : theme.cardBorder}`,
                  }}
                >
                  {pill}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div style={{ width: 1120 }}>
          <KineticPulseDeck frame={frame} accent={theme.accent} accentAlt={theme.accentAlt} height={110} />
        </div>
        <LowerThirdSlugBadge
          repositorySlug={repoSlug}
          fullUrl={siteUrl}
          headline="OPEN-SOURCE MIT BUILD"
          subline="Clone repo, verify tests & inspect full benchmarks"
          startFrame={8}
          durationInFrames={Math.max(120, shot.durationFrames - 8)}
          positionBottom={135}
          accentColor={theme.accent}
        />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', gap: 28, alignItems: 'stretch', width: '100%', height: '100%', padding: '24px 56px 128px 56px' }}>
      {/* Left Column: Primary Real Footage / Visual Proof */}
      <div style={{ flex: isMobileClip ? '0 0 460px' : '1.42 1 0%', display: 'flex', justifyContent: 'center', alignItems: 'center', transform: settledSlideY(sMain, 18) }}>
        <MonitorShell
          title={shot.codeBadge || shot.title}
          clip={shot.clip}
          image={shot.image}
          aspect={isMobileClip ? '9:16' : '16:9'}
          accent={theme.accent}
          frame={frame}
          width={isMobileClip ? 430 : 1060}
          height={isMobileClip ? 760 : 720}
        />
      </div>

      {/* Right Column: Locked 1.0x Editorial Specs & Verified Telemetry Cards */}
      <div style={{ flex: '1 1 0%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16, transform: settledSlideY(sCard, 22) }}>
        <div
          style={{
            background: theme.cardBg,
            border: `2px solid ${theme.cardBorder}`,
            borderRadius: 18,
            padding: '24px 26px',
            boxShadow: '0 20px 50px rgba(0,0,0,0.65)',
          }}
        >
          <div style={{ fontFamily: 'Consolas, monospace', fontSize: 16, fontWeight: 800, color: theme.accentAlt, letterSpacing: '0.08em', marginBottom: 8 }}>
            {shot.hudLabel}
          </div>
          <h2 style={{ fontSize: 34, fontWeight: 900, margin: '0 0 10px 0', color: '#FFFFFF', lineHeight: 1.14 }}>
            {shot.calloutTitle}
          </h2>
          <p style={{ fontSize: 23, color: '#CBD5E1', margin: 0, lineHeight: 1.42 }}>
            {shot.calloutSub}
          </p>
        </div>

        {shot.metrics && shot.metrics.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {shot.metrics.map((m, idx) => {
              const isFocus = idx === Math.floor(frame / 45) % shot.metrics!.length;
              return (
                <div
                  key={idx}
                  style={{
                    background: isFocus ? '#111C33' : '#0B1322',
                    border: `1.5px solid ${isFocus ? (m.color || theme.accent) : `${m.color || theme.accent}44`}`,
                    borderLeft: `6px solid ${m.color || theme.accent}`,
                    boxShadow: isFocus ? `0 0 22px ${m.color || theme.accent}33` : 'none',
                    borderRadius: 14,
                    padding: '14px 20px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontFamily: 'Consolas, monospace', fontSize: 15, color: isFocus ? '#E2E8F0' : '#94A3B8', fontWeight: 700 }}>{m.label}</div>
                    <div style={{ fontSize: 25, fontWeight: 800, color: '#FFFFFF', marginTop: 2 }}>{m.value}</div>
                  </div>
                  {m.delta && (
                    <span style={{ fontFamily: 'Consolas, monospace', fontSize: 20, fontWeight: 900, color: isFocus ? '#030712' : (m.color || theme.accent), background: isFocus ? (m.color || theme.accent) : '#050811', padding: '8px 14px', borderRadius: 10, border: `1px solid ${m.color || theme.accent}44` }}>
                      {m.delta}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {shot.steps && shot.steps.length > 0 && (
          <div style={{ background: '#0B1322', border: `1.5px solid ${theme.cardBorder}`, borderRadius: 16, padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {shot.steps.map((st, idx) => {
              const isStepFocus = idx === Math.floor(frame / 45) % shot.steps!.length;
              return (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 22, color: isStepFocus ? '#FFFFFF' : '#CBD5E1', fontWeight: isStepFocus ? 700 : 500, background: isStepFocus ? '#131F36' : 'transparent', padding: '6px 10px', borderRadius: 10, border: isStepFocus ? `1px solid ${theme.accent}66` : '1px solid transparent' }}>
                  <span style={{ width: 28, height: 28, borderRadius: 8, background: isStepFocus ? theme.accentAlt : theme.accent, color: '#030712', fontFamily: 'Consolas, monospace', fontSize: 16, fontWeight: 900, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {idx + 1}
                  </span>
                  <span>{st}</span>
                </div>
              );
            })}
          </div>
        )}

        <KineticPulseDeck frame={frame} accent={theme.accent} accentAlt={theme.accentAlt} height={106} />
      </div>
    </div>
  );
};
