import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { useBrandTheme } from '../design/BrandContext';
import { KickerPill, SHOT_SPRINGS, ShotHeading, useSettledSlide } from './ShotPrimitives';

export interface WordSlamShotProps {
  kicker?: string;
  headline: string;
  accentWords?: string[];
  subline?: string;
  align?: 'left' | 'center';
}

export const WordSlamShot: React.FC<WordSlamShotProps> = ({
  kicker,
  headline,
  accentWords = [],
  subline,
  align = 'center',
}) => {
  const { theme, isVertical, typeScale } = useBrandTheme();
  const subMotion = useSettledSlide(14, 18);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: align === 'center' ? 'center' : 'flex-start',
        justifyContent: 'center',
        gap: 24,
        width: '100%',
        maxWidth: isVertical ? 940 : 1420,
        margin: '0 auto',
      }}
    >
      {kicker && (
        <div style={{ alignSelf: align === 'center' ? 'center' : 'flex-start' }}>
          <KickerPill label={kicker} />
        </div>
      )}
      <ShotHeading
        text={headline}
        accentWords={accentWords}
        fontSize={Math.round((isVertical ? 66 : 86) * typeScale)}
        align={align}
      />
      {subline && (
        <p
          style={{
            margin: 0,
            maxWidth: isVertical ? 820 : 960,
            textAlign: align,
            fontFamily: theme.typography.bodyFont,
            fontSize: Math.round((isVertical ? 28 : 30) * typeScale),
            lineHeight: 1.4,
            color: theme.colors.inkMuted,
            opacity: subMotion.opacity,
            transform: subMotion.translateY === 0 ? 'none' : `translateY(${subMotion.translateY}px)`,
          }}
        >
          {subline}
        </p>
      )}
    </div>
  );
};

export interface StrikeFlipShotProps {
  kicker?: string;
  oldText: string;
  newText: string;
  accentWords?: string[];
  resolvedCues?: Record<string, number>;
}

export const StrikeFlipShot: React.FC<StrikeFlipShotProps> = ({
  kicker,
  oldText,
  newText,
  accentWords = [],
  resolvedCues = {},
}) => {
  const { theme, isVertical, typeScale } = useBrandTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const strikeFrame = resolvedCues.strikeAt ?? 18;
  const flipFrame = resolvedCues.flipAt ?? Math.max(strikeFrame + 8, 28);

  const oldSlide = useSettledSlide(0, 20);
  const strikeProgress = spring({
    frame: Math.max(0, frame - strikeFrame),
    fps,
    config: SHOT_SPRINGS.snappy,
  });
  const flipProgress = spring({
    frame: Math.max(0, frame - flipFrame),
    fps,
    config: SHOT_SPRINGS.settle,
  });

  const oldOpacity = oldSlide.opacity * interpolate(strikeProgress, [0, 1], [1, 0.38]);
  const newY = flipProgress > 0.985 ? 0 : (1 - flipProgress) * 28;
  const newOpacity = interpolate(flipProgress, [0, 0.35, 1], [0, 0.9, 1], { extrapolateRight: 'clamp' });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 32,
        width: '100%',
      }}
    >
      {kicker && <div style={{ alignSelf: 'center' }}><KickerPill label={kicker} /></div>}

      <div
        style={{
          position: 'relative',
          padding: '12px 24px',
          opacity: oldOpacity,
          transform: oldSlide.translateY === 0 ? 'none' : `translateY(${oldSlide.translateY}px)`,
        }}
      >
        <div
          style={{
            fontFamily: theme.typography.headingFont,
            fontSize: Math.round((isVertical ? 46 : 56) * typeScale),
            fontWeight: 700,
            color: theme.colors.inkMuted,
            textAlign: 'center',
          }}
        >
          {oldText}
        </div>
        <div
          style={{
            position: 'absolute',
            left: '4%',
            top: '52%',
            height: 6,
            width: `${Math.round(strikeProgress * 92)}%`,
            backgroundColor: theme.colors.danger,
            borderRadius: 4,
          }}
        />
      </div>

      <div
        style={{
          opacity: newOpacity,
          transform: newY === 0 ? 'none' : `translateY(${newY}px)`,
          maxWidth: isVertical ? 900 : 1240,
        }}
      >
        <ShotHeading
          text={newText}
          accentWords={accentWords}
          fontSize={Math.round((isVertical ? 58 : 74) * typeScale)}
          align="center"
          delayFrames={flipFrame}
        />
      </div>
    </div>
  );
};

export interface PickListShotProps {
  kicker?: string;
  headline: string;
  options: Array<{ title: string; detail?: string; badge?: string }>;
  pickedIndex: number;
  resolvedCues?: Record<string, number>;
}

export const PickListShot: React.FC<PickListShotProps> = ({
  kicker,
  headline,
  options,
  pickedIndex,
  resolvedCues = {},
}) => {
  const { theme, isVertical, typeScale } = useBrandTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pickAt = resolvedCues.pickAt ?? 26;

  const lockProgress = spring({
    frame: Math.max(0, frame - pickAt),
    fps,
    config: SHOT_SPRINGS.snappy,
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28, width: '100%' }}>
      {kicker && <KickerPill label={kicker} />}
      <ShotHeading text={headline} fontSize={Math.round((isVertical ? 46 : 54) * typeScale)} />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isVertical || options.length <= 2 ? '1fr' : '1fr 1fr',
          gap: 18,
          width: '100%',
        }}
      >
        {options.map((opt, idx) => {
          const cardP = spring({
            frame: Math.max(0, frame - 6 - idx * 5),
            fps,
            config: SHOT_SPRINGS.card,
          });
          const isWinner = idx === pickedIndex;
          const postDim = lockProgress > 0.05 && !isWinner ? interpolate(lockProgress, [0, 1], [1, 0.48]) : 1;
          const borderColor =
            isWinner && lockProgress > 0.25 ? theme.colors.accent : theme.colors.border;
          const bgColor =
            isWinner && lockProgress > 0.25 ? theme.colors.accentWash : theme.colors.surface;
          const y = cardP > 0.985 ? 0 : (1 - cardP) * 24;

          return (
            <div
              key={`${idx}-${opt.title}`}
              style={{
                padding: '22px 24px',
                borderRadius: theme.radii.card,
                backgroundColor: bgColor,
                border: `2px solid ${borderColor}`,
                boxShadow: isWinner && lockProgress > 0.3 ? theme.colors.shadowElevated : theme.colors.shadowCard,
                opacity: interpolate(cardP, [0, 0.4, 1], [0, 0.9, 1], { extrapolateRight: 'clamp' }) * postDim,
                transform: y === 0 ? 'none' : `translateY(${y}px)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div
                  style={{
                    fontFamily: theme.typography.headingFont,
                    fontSize: Math.round((isVertical ? 28 : 26) * typeScale),
                    fontWeight: 700,
                    color: theme.colors.ink,
                  }}
                >
                  {opt.title}
                </div>
                {opt.detail && (
                  <div
                    style={{
                      fontSize: Math.round(18 * typeScale),
                      color: theme.colors.inkMuted,
                    }}
                  >
                    {opt.detail}
                  </div>
                )}
              </div>

              <div
                style={{
                  minWidth: 36,
                  height: 36,
                  borderRadius: 999,
                  border: `2px solid ${isWinner && lockProgress > 0.3 ? theme.colors.accent : theme.colors.borderStrong}`,
                  backgroundColor: isWinner && lockProgress > 0.3 ? theme.colors.accent : 'transparent',
                  color: theme.colors.accentInk,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: 18,
                  flexShrink: 0,
                }}
              >
                {isWinner && lockProgress > 0.3 ? '✓' : idx + 1}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
