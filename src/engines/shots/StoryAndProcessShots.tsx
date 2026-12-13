import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { useBrandTheme } from '../design/BrandContext';
import { KickerPill, SHOT_SPRINGS, ShotHeading } from './ShotPrimitives';

export interface RoadmapStep {
  title: string;
  subtitle?: string;
  done?: boolean;
}

export interface RoadmapPathShotProps {
  kicker?: string;
  headline: string;
  steps: RoadmapStep[];
  activeStepIndex?: number;
}

export const RoadmapPathShot: React.FC<RoadmapPathShotProps> = ({
  kicker,
  headline,
  steps,
  activeStepIndex = 1,
}) => {
  const { theme, isVertical, typeScale } = useBrandTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const drawP = spring({ frame: Math.max(0, frame - 4), fps, config: { stiffness: 120, damping: 24, mass: 1 } });
  const count = Math.max(2, steps.length);

  if (isVertical) {
    // Vertical responsive spine anchored from first card center (44px) to last card center (44px)
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: '100%' }}>
        {kicker && <KickerPill label={kicker} />}
        <ShotHeading text={headline} fontSize={Math.round(46 * typeScale)} />

        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 22, paddingLeft: 64 }}>
          <div
            style={{
              position: 'absolute',
              left: 26,
              top: 44,
              bottom: 44,
              width: 4,
              overflow: 'hidden',
              borderRadius: 4,
            }}
          >
            <div
              style={{
                width: '100%',
                height: `${Math.round(drawP * 100)}%`,
                backgroundColor: theme.colors.accent,
                borderRadius: 4,
              }}
            />
          </div>
          {steps.map((st, idx) => {
            const p = spring({ frame: Math.max(0, frame - 6 - idx * 6), fps, config: SHOT_SPRINGS.card });
            const isActive = idx === activeStepIndex;
            const y = p > 0.985 ? 0 : (1 - p) * 20;
            return (
              <div
                key={`${idx}-${st.title}`}
                style={{
                  position: 'relative',
                  padding: '20px 22px',
                  borderRadius: theme.radii.card,
                  backgroundColor: isActive ? theme.colors.accentWash : theme.colors.surface,
                  border: `2px solid ${isActive ? theme.colors.accent : theme.colors.border}`,
                  boxShadow: theme.colors.shadowCard,
                  opacity: interpolate(p, [0, 0.4, 1], [0, 0.9, 1], { extrapolateRight: 'clamp' }),
                  transform: y === 0 ? 'none' : `translateY(${y}px)`,
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    left: -58,
                    top: '50%',
                    marginTop: -18,
                    width: 36,
                    height: 36,
                    borderRadius: 999,
                    backgroundColor: st.done || isActive ? theme.colors.accent : theme.colors.surface,
                    border: `3px solid ${theme.colors.accent}`,
                    color: st.done || isActive ? theme.colors.accentInk : theme.colors.ink,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: theme.typography.monoFont,
                    fontWeight: 800,
                    fontSize: 16,
                  }}
                >
                  {st.done ? '✓' : idx + 1}
                </div>
                <div style={{ fontFamily: theme.typography.headingFont, fontSize: 26, fontWeight: 800, color: theme.colors.ink }}>
                  {st.title}
                </div>
                {st.subtitle && (
                  <div style={{ fontSize: 19, color: theme.colors.inkMuted, marginTop: 4 }}>{st.subtitle}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Landscape wavy SVG sine roadmap (16:9)
  const w = 1560;
  const h = 420;
  const pts = steps.map((_, idx) => {
    const x = 140 + (idx / (count - 1)) * (w - 280);
    const y = idx % 2 === 0 ? 150 : 280;
    return { x, y };
  });

  const pathD = pts.reduce((acc, pt, idx) => {
    if (idx === 0) return `M ${pt.x} ${pt.y}`;
    const prev = pts[idx - 1];
    const cx = (prev.x + pt.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
  }, '');

  const dashOffset = 100 * (1 - drawP);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, width: '100%' }}>
      {kicker && <KickerPill label={kicker} />}
      <ShotHeading text={headline} fontSize={Math.round(52 * typeScale)} />

      <div style={{ position: 'relative', width: '100%', height: h }}>
        <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: '100%', overflow: 'visible' }}>
          <path d={pathD} fill="none" stroke={theme.colors.border} strokeWidth={8} strokeLinecap="round" />
          <path
            d={pathD}
            pathLength={100}
            fill="none"
            stroke={theme.colors.accent}
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray={100}
            strokeDashoffset={dashOffset}
          />
        </svg>

        {pts.map((pt, idx) => {
          const st = steps[idx];
          const p = spring({ frame: Math.max(0, frame - 6 - idx * 6), fps, config: SHOT_SPRINGS.card });
          const isActive = idx === activeStepIndex;
          const leftPct = (pt.x / w) * 100;
          const topPct = (pt.y / h) * 100;
          const labelAbove = idx % 2 === 0;

          return (
            <div
              key={`${idx}-${st.title}`}
              style={{
                position: 'absolute',
                left: `${leftPct}%`,
                top: `${topPct}%`,
                transform: 'translate(-50%, -50%)',
                opacity: interpolate(p, [0, 0.4, 1], [0, 0.9, 1], { extrapolateRight: 'clamp' }),
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 999,
                  backgroundColor: st.done || isActive ? theme.colors.accent : theme.colors.surface,
                  border: `4px solid ${isActive ? theme.colors.ink : theme.colors.accent}`,
                  color: st.done || isActive ? theme.colors.accentInk : theme.colors.ink,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: theme.typography.monoFont,
                  fontWeight: 800,
                  fontSize: 22,
                  boxShadow: theme.colors.shadowElevated,
                }}
              >
                {st.done ? '✓' : idx + 1}
              </div>

              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  top: labelAbove ? -112 : 72,
                  width: 250,
                  padding: '12px 16px',
                  borderRadius: 12,
                  backgroundColor: isActive ? theme.colors.accentWash : theme.colors.surface,
                  border: `1.5px solid ${isActive ? theme.colors.accent : theme.colors.border}`,
                  boxShadow: theme.colors.shadowCard,
                  textAlign: 'center',
                }}
              >
                <div style={{ fontFamily: theme.typography.headingFont, fontSize: 20, fontWeight: 800, color: theme.colors.ink }}>
                  {st.title}
                </div>
                {st.subtitle && (
                  <div style={{ fontSize: 15, color: theme.colors.inkMuted, marginTop: 4 }}>{st.subtitle}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export interface PaperReceiptShotProps {
  kicker?: string;
  title: string;
  items: Array<{ label: string; price: string }>;
  totalLabel: string;
  totalPrice: string;
  stampText?: string;
  resolvedCues?: Record<string, number>;
}

export const PaperReceiptShot: React.FC<PaperReceiptShotProps> = ({
  kicker,
  title,
  items,
  totalLabel,
  totalPrice,
  stampText = '$0.00 FREE',
  resolvedCues = {},
}) => {
  const { theme, isVertical, typeScale } = useBrandTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardP = spring({ frame, fps, config: SHOT_SPRINGS.card });
  const stampAt = resolvedCues.stampAt ?? 26;
  const stampP = spring({ frame: Math.max(0, frame - stampAt), fps, config: SHOT_SPRINGS.snappy });

  const cardY = cardP > 0.985 ? 0 : (1 - cardP) * 40;
  const stampScale = stampP > 0.985 ? 1 : interpolate(stampP, [0, 1], [1.65, 1]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, width: '100%' }}>
      {kicker && <div style={{ alignSelf: 'center' }}><KickerPill label={kicker} /></div>}

      <div
        style={{
          position: 'relative',
          width: isVertical ? '92%' : 620,
          backgroundColor: '#FFFDF7',
          color: '#181715',
          border: `1.5px solid ${theme.colors.borderStrong}`,
          borderRadius: 12,
          padding: '32px 34px',
          boxShadow: theme.colors.shadowElevated,
          opacity: interpolate(cardP, [0, 0.35, 1], [0, 0.9, 1], { extrapolateRight: 'clamp' }),
          transform: cardY === 0 ? 'none' : `translateY(${cardY}px)`,
          fontFamily: theme.typography.monoFont,
        }}
      >
        <div
          style={{
            borderBottom: '2px dashed rgba(24,23,21,0.25)',
            paddingBottom: 14,
            marginBottom: 18,
            textAlign: 'center',
            fontWeight: 800,
            fontSize: Math.round(24 * typeScale),
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}
        >
          {title}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {items.map((row, idx) => (
            <div key={`${idx}-${row.label}`} style={{ display: 'flex', justifyContent: 'space-between', fontSize: Math.round(20 * typeScale) }}>
              <span>{row.label}</span>
              <span style={{ fontWeight: 700 }}>{row.price}</span>
            </div>
          ))}
        </div>

        <div
          style={{
            borderTop: '2px solid #181715',
            marginTop: 22,
            paddingTop: 16,
            display: 'flex',
            justifyContent: 'space-between',
            fontWeight: 800,
            fontSize: Math.round(26 * typeScale),
          }}
        >
          <span>{totalLabel}</span>
          <span>{totalPrice}</span>
        </div>

        {stampP > 0.04 && (
          <div
            style={{
              position: 'absolute',
              right: 26,
              bottom: 66,
              padding: '8px 18px',
              border: `4px solid ${theme.colors.success}`,
              borderRadius: 10,
              color: theme.colors.success,
              fontWeight: 900,
              fontSize: Math.round(26 * typeScale),
              letterSpacing: '0.08em',
              backgroundColor: 'rgba(255,253,247,0.92)',
              opacity: interpolate(stampP, [0, 0.3, 1], [0, 0.95, 1]),
              transform: `rotate(-10deg) scale(${stampScale})`,
            }}
          >
            {stampText}
          </div>
        )}
      </div>
    </div>
  );
};

export interface TrackTimelineShotProps {
  kicker?: string;
  headline: string;
  tracks: Array<{
    name: string;
    role: 'vo' | 'sfx' | 'visual';
    blocks: Array<{ startPct: number; widthPct: number; label: string }>;
  }>;
}

export const TrackTimelineShot: React.FC<TrackTimelineShotProps> = ({
  kicker,
  headline,
  tracks,
}) => {
  const { theme, isVertical, typeScale } = useBrandTheme();
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const playheadPct = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [6, 94], {
    extrapolateRight: 'clamp',
  });

  const roleColor = (role: 'vo' | 'sfx' | 'visual') =>
    role === 'vo' ? theme.colors.accent : role === 'sfx' ? theme.colors.success : theme.colors.ink;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, width: '100%' }}>
      {kicker && <KickerPill label={kicker} />}
      <ShotHeading text={headline} fontSize={Math.round((isVertical ? 42 : 50) * typeScale)} />

      <div
        style={{
          position: 'relative',
          backgroundColor: theme.colors.terminalBg,
          color: theme.colors.terminalInk,
          borderRadius: theme.radii.window,
          border: `1.5px solid ${theme.colors.terminalBorder}`,
          padding: isVertical ? '22px 18px' : '28px 32px',
          boxShadow: theme.colors.shadowElevated,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          overflow: 'hidden',
        }}
      >
        {tracks.map((trk, tIdx) => (
          <div key={`${tIdx}-${trk.name}`} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontFamily: theme.typography.monoFont, fontSize: 15, color: theme.colors.terminalMuted }}>
              {trk.name}
            </div>
            <div
              style={{
                position: 'relative',
                height: 44,
                borderRadius: 8,
                backgroundColor: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              {trk.blocks.map((blk, bIdx) => (
                <div
                  key={`${bIdx}-${blk.label}`}
                  style={{
                    position: 'absolute',
                    left: `${blk.startPct}%`,
                    width: `${blk.widthPct}%`,
                    top: 5,
                    bottom: 5,
                    borderRadius: 6,
                    backgroundColor: roleColor(trk.role),
                    color: trk.role === 'visual' ? theme.colors.bg : '#111111',
                    display: 'flex',
                    alignItems: 'center',
                    paddingLeft: 10,
                    paddingRight: 8,
                    fontFamily: theme.typography.monoFont,
                    fontSize: 14,
                    fontWeight: 700,
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {blk.label}
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Live continuous playhead */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            bottom: 12,
            left: `${playheadPct}%`,
            width: 3,
            backgroundColor: '#EF4444',
            boxShadow: '0 0 12px rgba(239,68,68,0.8)',
          }}
        >
          <div style={{ width: 12, height: 12, backgroundColor: '#EF4444', transform: 'translate(-4.5px, -2px) rotate(45deg)' }} />
        </div>
      </div>
    </div>
  );
};
