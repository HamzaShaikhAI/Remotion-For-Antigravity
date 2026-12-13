import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { useBrandTheme } from '../design/BrandContext';
import { KickerPill, SHOT_SPRINGS, ShotHeading } from './ShotPrimitives';

export interface CompareColumnsShotProps {
  kicker?: string;
  headline: string;
  leftTitle: string;
  leftTag?: string;
  leftItems: string[];
  rightTitle: string;
  rightTag?: string;
  rightItems: string[];
  resolvedCues?: Record<string, number>;
}

export const CompareColumnsShot: React.FC<CompareColumnsShotProps> = ({
  kicker,
  headline,
  leftTitle,
  leftTag = 'Legacy',
  leftItems,
  rightTitle,
  rightTag = 'Upgraded',
  rightItems,
  resolvedCues = {},
}) => {
  const { theme, isVertical, typeScale } = useBrandTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rightDelay = resolvedCues.rightAt ?? 14;
  const leftSpring = spring({ frame, fps, config: SHOT_SPRINGS.card });
  const rightSpring = spring({ frame: Math.max(0, frame - rightDelay), fps, config: SHOT_SPRINGS.card });

  const renderCard = (
    title: string,
    tag: string,
    items: string[],
    isPreferred: boolean,
    p: number
  ) => {
    const y = p > 0.985 ? 0 : (1 - p) * 26;
    return (
      <div
        style={{
          flex: 1,
          backgroundColor: theme.colors.surface,
          border: `2px solid ${isPreferred ? theme.colors.accent : theme.colors.border}`,
          borderRadius: theme.radii.card,
          padding: isVertical ? '24px 24px' : '28px 32px',
          boxShadow: isPreferred ? theme.colors.shadowElevated : theme.colors.shadowCard,
          opacity: interpolate(p, [0, 0.4, 1], [0, 0.9, 1], { extrapolateRight: 'clamp' }),
          transform: y === 0 ? 'none' : `translateY(${y}px)`,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              fontFamily: theme.typography.headingFont,
              fontSize: Math.round((isVertical ? 30 : 32) * typeScale),
              fontWeight: 800,
              color: theme.colors.ink,
            }}
          >
            {title}
          </div>
          <span
            style={{
              padding: '5px 12px',
              borderRadius: theme.radii.pill,
              backgroundColor: isPreferred ? theme.colors.successWash : theme.colors.dangerWash,
              color: isPreferred ? theme.colors.success : theme.colors.danger,
              fontFamily: theme.typography.monoFont,
              fontSize: Math.round(14 * typeScale),
              fontWeight: 700,
              textTransform: 'uppercase',
            }}
          >
            {tag}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {items.map((item, idx) => (
            <div
              key={`${idx}-${item}`}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 12,
                fontSize: Math.round((isVertical ? 22 : 21) * typeScale),
                lineHeight: 1.35,
                color: isPreferred ? theme.colors.ink : theme.colors.inkMuted,
              }}
            >
              <span
                style={{
                  color: isPreferred ? theme.colors.success : theme.colors.danger,
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                {isPreferred ? '✓' : '×'}
              </span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: '100%' }}>
      {kicker && <KickerPill label={kicker} />}
      <ShotHeading text={headline} fontSize={Math.round((isVertical ? 44 : 52) * typeScale)} />
      <div
        style={{
          display: 'flex',
          flexDirection: isVertical ? 'column' : 'row',
          gap: 24,
          width: '100%',
        }}
      >
        {renderCard(leftTitle, leftTag, leftItems, false, leftSpring)}
        {renderCard(rightTitle, rightTag, rightItems, true, rightSpring)}
      </div>
    </div>
  );
};

export interface AnimatedBarsShotProps {
  kicker?: string;
  headline: string;
  bars: Array<{ label: string; value: number; unit?: string; highlight?: boolean }>;
  maxValue?: number;
}

export const AnimatedBarsShot: React.FC<AnimatedBarsShotProps> = ({
  kicker,
  headline,
  bars,
  maxValue,
}) => {
  const { theme, isVertical, typeScale } = useBrandTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const peak = maxValue ?? Math.max(...bars.map((b) => b.value), 1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: '100%' }}>
      {kicker && <KickerPill label={kicker} />}
      <ShotHeading text={headline} fontSize={Math.round((isVertical ? 44 : 52) * typeScale)} />

      <div
        style={{
          backgroundColor: theme.colors.surface,
          border: `1px solid ${theme.colors.border}`,
          borderRadius: theme.radii.card,
          padding: isVertical ? '24px' : '32px 36px',
          boxShadow: theme.colors.shadowCard,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        {bars.map((bar, idx) => {
          const p = spring({
            frame: Math.max(0, frame - 8 - idx * 6),
            fps,
            config: SHOT_SPRINGS.settle,
          });
          const pct = Math.max(4, Math.min(100, (bar.value / peak) * 100 * p));
          const displayNum = (bar.value * p).toFixed(bar.value % 1 === 0 ? 0 : 1);
          return (
            <div key={`${idx}-${bar.label}`} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span
                  style={{
                    fontSize: Math.round((isVertical ? 22 : 22) * typeScale),
                    fontWeight: bar.highlight ? 700 : 500,
                    color: theme.colors.ink,
                  }}
                >
                  {bar.label}
                </span>
                <span
                  style={{
                    fontFamily: theme.typography.monoFont,
                    fontSize: Math.round((isVertical ? 24 : 24) * typeScale),
                    fontWeight: 800,
                    color: bar.highlight ? theme.colors.accentText : theme.colors.inkMuted,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {displayNum}
                  {bar.unit || ''}
                </span>
              </div>
              <div
                style={{
                  width: '100%',
                  height: 22,
                  borderRadius: 999,
                  backgroundColor: theme.colors.bgSoft,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${pct}%`,
                    height: '100%',
                    borderRadius: 999,
                    background: bar.highlight ? theme.colors.accentGradient : theme.colors.borderStrong,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export interface SvgGaugeShotProps {
  kicker?: string;
  headline: string;
  value: number;
  max?: number;
  unit?: string;
  caption?: string;
  tone?: 'accent' | 'success' | 'danger';
}

export const SvgGaugeShot: React.FC<SvgGaugeShotProps> = ({
  kicker,
  headline,
  value,
  max = 100,
  unit = '%',
  caption,
  tone = 'accent',
}) => {
  const { theme, isVertical, typeScale } = useBrandTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p = spring({ frame: Math.max(0, frame - 6), fps, config: SHOT_SPRINGS.settle });
  const ratio = Math.max(0, Math.min(1, value / max)) * p;

  const size = isVertical ? 320 : 340;
  const stroke = 26;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const arcLen = circ * 0.75;
  const strokeColor =
    tone === 'success' ? theme.colors.success : tone === 'danger' ? theme.colors.danger : theme.colors.accent;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, width: '100%' }}>
      {kicker && <div style={{ alignSelf: 'center' }}><KickerPill label={kicker} tone={tone} /></div>}
      <ShotHeading text={headline} align="center" fontSize={Math.round((isVertical ? 44 : 52) * typeScale)} />

      <div style={{ position: 'relative', width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={theme.colors.bgSoft}
            strokeWidth={stroke}
            strokeDasharray={`${arcLen} ${circ}`}
            strokeLinecap="round"
            transform={`rotate(135 ${size / 2} ${size / 2})`}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={strokeColor}
            strokeWidth={stroke}
            strokeDasharray={`${arcLen * ratio} ${circ}`}
            strokeLinecap="round"
            transform={`rotate(135 ${size / 2} ${size / 2})`}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
          }}
        >
          <div
            style={{
              fontFamily: theme.typography.monoFont,
              fontSize: Math.round(64 * typeScale),
              fontWeight: 800,
              color: theme.colors.ink,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {Math.round(value * p)}
            {unit}
          </div>
          {caption && (
            <div style={{ fontSize: Math.round(18 * typeScale), color: theme.colors.inkMuted, textAlign: 'center', maxWidth: 200 }}>
              {caption}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export interface TokenMeterShotProps {
  kicker?: string;
  headline: string;
  totalLabel: string;
  segments: Array<{ label: string; pct: number; drainOnCue?: boolean }>;
  resolvedCues?: Record<string, number>;
}

export const TokenMeterShot: React.FC<TokenMeterShotProps> = ({
  kicker,
  headline,
  totalLabel,
  segments,
  resolvedCues = {},
}) => {
  const { theme, isVertical, typeScale } = useBrandTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const drainAt = resolvedCues.drainAt ?? 28;
  const drainP = spring({ frame: Math.max(0, frame - drainAt), fps, config: SHOT_SPRINGS.settle });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: '100%' }}>
      {kicker && <KickerPill label={kicker} />}
      <ShotHeading text={headline} fontSize={Math.round((isVertical ? 44 : 52) * typeScale)} />

      <div
        style={{
          backgroundColor: theme.colors.surface,
          border: `1px solid ${theme.colors.border}`,
          borderRadius: theme.radii.card,
          padding: isVertical ? '24px' : '32px',
          boxShadow: theme.colors.shadowCard,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: theme.typography.monoFont, fontSize: 18, color: theme.colors.inkMuted }}>
          <span>ALLOCATION BUDGET</span>
          <span>{totalLabel}</span>
        </div>
        <div
          style={{
            height: 44,
            borderRadius: 12,
            backgroundColor: theme.colors.bgSoft,
            display: 'flex',
            overflow: 'hidden',
            border: `1px solid ${theme.colors.border}`,
          }}
        >
          {segments.map((seg, idx) => {
            const widthPct = seg.drainOnCue ? seg.pct * (1 - drainP * 0.85) : seg.pct;
            const bg =
              idx === 0 ? theme.colors.accent : seg.drainOnCue ? theme.colors.danger : theme.colors.success;
            return (
              <div
                key={`${idx}-${seg.label}`}
                style={{
                  width: `${Math.max(0, widthPct)}%`,
                  height: '100%',
                  backgroundColor: bg,
                  borderRight: `2px solid ${theme.colors.surface}`,
                  opacity: seg.drainOnCue ? 1 - drainP * 0.55 : 1,
                }}
              />
            );
          })}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18 }}>
          {segments.map((seg, idx) => {
            const bg =
              idx === 0 ? theme.colors.accent : seg.drainOnCue ? theme.colors.danger : theme.colors.success;
            return (
              <div key={`leg-${idx}`} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 18 }}>
                <span style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: bg, display: 'inline-block' }} />
                <span style={{ color: theme.colors.ink, fontWeight: 600 }}>{seg.label}</span>
                <span style={{ color: theme.colors.inkMuted, fontFamily: theme.typography.monoFont }}>{seg.pct}%</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
