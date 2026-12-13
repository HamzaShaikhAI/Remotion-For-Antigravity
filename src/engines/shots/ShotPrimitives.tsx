import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { useBrandTheme } from '../design/BrandContext';

export const SHOT_SPRINGS = {
  snappy: { stiffness: 460, damping: 32, mass: 0.8 },
  settle: { stiffness: 320, damping: 28, mass: 0.9 },
  card: { stiffness: 260, damping: 24, mass: 0.95 },
  fastExit: { stiffness: 560, damping: 38, mass: 0.7 },
} as const;

export function useShotArrival(delayFrames = 0, configKey: keyof typeof SHOT_SPRINGS = 'settle'): number {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: SHOT_SPRINGS[configKey],
  });
}

/**
 * Computes crisp vertical offset only during entrance; settles at 0px and 1.0x scale
 * so text rasterization remains sharp without Chromium subpixel blur.
 */
export function useSettledSlide(delayFrames = 0, distancePx = 28): {
  opacity: number;
  translateY: number;
} {
  const p = useShotArrival(delayFrames, 'settle');
  const opacity = interpolate(p, [0, 0.45, 1], [0, 0.9, 1], { extrapolateRight: 'clamp' });
  const translateY = p > 0.985 ? 0 : (1 - p) * distancePx;
  return { opacity, translateY };
}

export const KickerPill: React.FC<{
  label: string;
  delayFrames?: number;
  tone?: 'accent' | 'success' | 'danger' | 'neutral';
}> = ({ label, delayFrames = 0, tone = 'accent' }) => {
  const { theme, typeScale } = useBrandTheme();
  const { opacity, translateY } = useSettledSlide(delayFrames, 14);

  const bgMap = {
    accent: theme.colors.accentWash,
    success: theme.colors.successWash,
    danger: theme.colors.dangerWash,
    neutral: theme.colors.bgSoft,
  };
  const fgMap = {
    accent: theme.colors.accentText,
    success: theme.colors.success,
    danger: theme.colors.danger,
    neutral: theme.colors.inkMuted,
  };
  const borderMap = {
    accent: theme.colors.accentBorder,
    success: theme.colors.success,
    danger: theme.colors.danger,
    neutral: theme.colors.borderStrong,
  };

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: `${Math.round(6 * typeScale)}px ${Math.round(14 * typeScale)}px`,
        borderRadius: theme.radii.pill,
        backgroundColor: bgMap[tone],
        border: `1px solid ${borderMap[tone]}`,
        color: fgMap[tone],
        fontFamily: theme.typography.monoFont,
        fontSize: Math.round(16 * typeScale),
        fontWeight: 700,
        letterSpacing: '0.07em',
        textTransform: 'uppercase',
        opacity,
        transform: translateY === 0 ? 'none' : `translateY(${translateY}px)`,
        alignSelf: 'flex-start',
      }}
    >
      {label}
    </div>
  );
};

export const ShotHeading: React.FC<{
  text: string;
  accentWords?: string[];
  fontSize?: number;
  align?: 'left' | 'center';
  delayFrames?: number;
}> = ({ text, accentWords = [], fontSize, align = 'left', delayFrames = 0 }) => {
  const { theme, isVertical, typeScale } = useBrandTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const size = fontSize ?? Math.round((isVertical ? 54 : 62) * typeScale);
  const tokens = text.split(/\s+/).filter(Boolean);
  const accentSet = new Set(accentWords.map((w) => w.toLowerCase().replace(/[^a-z0-9]/g, '')));

  return (
    <h2
      style={{
        margin: 0,
        fontFamily: theme.typography.headingFont,
        fontWeight: theme.typography.headingWeight,
        fontSize: size,
        lineHeight: 1.08,
        letterSpacing: '-0.025em',
        textAlign: align,
        color: theme.colors.ink,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: align === 'center' ? 'center' : 'flex-start',
        gap: `0 ${Math.round(size * 0.28)}px`,
      }}
    >
      {tokens.map((word, idx) => {
        const clean = word.toLowerCase().replace(/[^a-z0-9]/g, '');
        const isAccent = accentSet.has(clean);
        const p = spring({
          frame: Math.max(0, frame - delayFrames - idx * 2),
          fps,
          config: SHOT_SPRINGS.snappy,
        });
        const y = p > 0.985 ? 0 : (1 - p) * 26;
        const opacity = interpolate(p, [0, 0.4, 1], [0, 0.9, 1], { extrapolateRight: 'clamp' });
        return (
          <span
            key={`${idx}-${word}`}
            style={{
              display: 'inline-block',
              color: isAccent ? theme.colors.accentText : theme.colors.ink,
              opacity,
              transform: y === 0 ? 'none' : `translateY(${y}px)`,
            }}
          >
            {word}
          </span>
        );
      })}
    </h2>
  );
};
