import React from 'react';
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { useBrandTheme } from '../design/BrandContext';
import { KickerPill, SHOT_SPRINGS, ShotHeading } from './ShotPrimitives';

export interface MockTerminalShotProps {
  kicker?: string;
  headline: string;
  command: string;
  lines: Array<{ text: string; tone?: 'muted' | 'success' | 'accent' | 'danger' }>;
  resolvedCues?: Record<string, number>;
}

export const MockTerminalShot: React.FC<MockTerminalShotProps> = ({
  kicker,
  headline,
  command,
  lines,
}) => {
  const { theme, isVertical, typeScale } = useBrandTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const boxP = spring({ frame, fps, config: SHOT_SPRINGS.card });
  const typedChars = Math.min(command.length, Math.floor(Math.max(0, frame - 2) * 2.8));
  const typedCmd = command.slice(0, typedChars);
  const doneTypingFrame = 2 + Math.ceil(command.length / 2.8);
  const caretOn = Math.floor(frame / 15) % 2 === 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, width: '100%' }}>
      {kicker && <KickerPill label={kicker} />}
      <ShotHeading text={headline} fontSize={Math.round((isVertical ? 42 : 50) * typeScale)} />

      <div
        style={{
          backgroundColor: theme.colors.terminalBg,
          borderRadius: theme.radii.window,
          border: `1.5px solid ${theme.colors.terminalBorder}`,
          boxShadow: theme.colors.shadowElevated,
          overflow: 'hidden',
          opacity: interpolate(boxP, [0, 0.35, 1], [0, 0.9, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        <div
          style={{
            height: 40,
            backgroundColor: theme.colors.terminalHeaderBg,
            borderBottom: `1px solid ${theme.colors.terminalBorder}`,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            paddingLeft: 18,
          }}
        >
          <span style={{ width: 12, height: 12, borderRadius: 999, backgroundColor: '#EF4444' }} />
          <span style={{ width: 12, height: 12, borderRadius: 999, backgroundColor: '#F59E0B' }} />
          <span style={{ width: 12, height: 12, borderRadius: 999, backgroundColor: '#22C55E' }} />
          <span style={{ marginLeft: 12, fontFamily: theme.typography.monoFont, fontSize: 13, color: theme.colors.terminalMuted }}>
            rea-studio
          </span>
        </div>

        <div
          style={{
            padding: isVertical ? '22px 20px' : '28px 32px',
            fontFamily: theme.typography.monoFont,
            fontSize: Math.round((isVertical ? 20 : 23) * typeScale),
            lineHeight: 1.55,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ color: theme.colors.terminalInk, overflowWrap: 'anywhere', wordBreak: 'break-word' }}>
            <span style={{ color: theme.colors.accent, fontWeight: 700 }}>$ </span>
            <span>{typedCmd}</span>
            <span style={{ opacity: caretOn ? 1 : 0, color: theme.colors.accent }}>_</span>
          </div>

          {lines.map((line, idx) => {
            const appearFrame = doneTypingFrame + 4 + idx * 6;
            const lineP = spring({ frame: Math.max(0, frame - appearFrame), fps, config: SHOT_SPRINGS.snappy });
            if (frame < appearFrame) return null;
            const color =
              line.tone === 'success'
                ? '#4ADE80'
                : line.tone === 'danger'
                ? '#FB7185'
                : line.tone === 'accent'
                ? theme.colors.accent
                : theme.colors.terminalMuted;
            return (
              <div
                key={`${idx}-${line.text}`}
                style={{
                  color,
                  opacity: interpolate(lineP, [0, 0.4, 1], [0, 0.9, 1]),
                }}
              >
                {line.text}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export interface MockChatWindowShotProps {
  kicker?: string;
  userMessage: string;
  agentTool?: string;
  agentReply: string;
}

export const MockChatWindowShot: React.FC<MockChatWindowShotProps> = ({
  kicker,
  userMessage,
  agentTool = 'word-timing + shot-compiler',
  agentReply,
}) => {
  const { theme, isVertical, typeScale } = useBrandTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const userP = spring({ frame, fps, config: SHOT_SPRINGS.card });
  const toolP = spring({ frame: Math.max(0, frame - 12), fps, config: SHOT_SPRINGS.snappy });
  const replyP = spring({ frame: Math.max(0, frame - 24), fps, config: SHOT_SPRINGS.settle });
  const visibleChars = Math.min(agentReply.length, Math.floor(Math.max(0, frame - 24) * 2.8));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, width: '100%' }}>
      {kicker && <KickerPill label={kicker} />}
      <div
        style={{
          backgroundColor: theme.colors.surface,
          border: `1.5px solid ${theme.colors.border}`,
          borderRadius: theme.radii.window,
          padding: isVertical ? '22px' : '30px 34px',
          boxShadow: theme.colors.shadowElevated,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <div
          style={{
            alignSelf: 'flex-end',
            maxWidth: '82%',
            padding: '16px 22px',
            borderRadius: '16px 16px 4px 16px',
            backgroundColor: theme.colors.bgSoft,
            border: `1px solid ${theme.colors.borderStrong}`,
            fontSize: Math.round((isVertical ? 24 : 24) * typeScale),
            color: theme.colors.ink,
            opacity: interpolate(userP, [0, 0.4, 1], [0, 0.9, 1]),
          }}
        >
          {userMessage}
        </div>

        <div
          style={{
            alignSelf: 'flex-start',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 14px',
            borderRadius: 999,
            backgroundColor: theme.colors.accentWash,
            border: `1px solid ${theme.colors.accentBorder}`,
            fontFamily: theme.typography.monoFont,
            fontSize: 15,
            color: theme.colors.accentText,
            opacity: interpolate(toolP, [0, 0.4, 1], [0, 0.9, 1]),
          }}
        >
          <span>RUNNING SKILL: {agentTool}</span>
        </div>

        <div
          style={{
            alignSelf: 'flex-start',
            maxWidth: '88%',
            padding: '18px 22px',
            borderRadius: '16px 16px 16px 4px',
            backgroundColor: theme.colors.terminalBg,
            color: theme.colors.terminalInk,
            fontSize: Math.round((isVertical ? 23 : 24) * typeScale),
            lineHeight: 1.45,
            opacity: interpolate(replyP, [0, 0.4, 1], [0, 0.9, 1]),
          }}
        >
          {agentReply.slice(0, visibleChars)}
        </div>
      </div>
    </div>
  );
};

export interface BrowserSpotlightShotProps {
  kicker?: string;
  headline: string;
  imageSrc: string;
  mark?: {
    xPct: number;
    yPct: number;
    widthPct: number;
    heightPct: number;
    label: string;
  };
  resolvedCues?: Record<string, number>;
}

/**
 * Displays raw captured UI / screenshot with ZERO distracting browser URL bar or taskbar chrome,
 * locking a high-precision spotlight callout box onto the exact feature coordinates.
 */
export const BrowserSpotlightShot: React.FC<BrowserSpotlightShotProps> = ({
  kicker,
  headline,
  imageSrc,
  mark,
  resolvedCues = {},
}) => {
  const { theme, isVertical, typeScale } = useBrandTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const imgP = spring({ frame, fps, config: SHOT_SPRINGS.card });
  const markAt = resolvedCues.markAt ?? 16;
  const markP = spring({ frame: Math.max(0, frame - markAt), fps, config: SHOT_SPRINGS.snappy });

  const resolvedSrc = imageSrc.startsWith('http') || imageSrc.startsWith('data:') ? imageSrc : staticFile(imageSrc);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, width: '100%' }}>
      {kicker && <KickerPill label={kicker} />}
      <ShotHeading text={headline} fontSize={Math.round((isVertical ? 38 : 44) * typeScale)} />

      <div
        style={{
          position: 'relative',
          width: '100%',
          height: isVertical ? 760 : 620,
          borderRadius: theme.radii.window,
          overflow: 'hidden',
          border: `1.5px solid ${theme.colors.borderStrong}`,
          boxShadow: theme.colors.shadowElevated,
          backgroundColor: theme.colors.terminalBg,
          opacity: interpolate(imgP, [0, 0.4, 1], [0, 0.9, 1]),
        }}
      >
        <Img
          src={resolvedSrc}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center top',
          }}
        />

        {mark && markP > 0.04 && (
          <div
            style={{
              position: 'absolute',
              left: `${mark.xPct}%`,
              top: `${mark.yPct}%`,
              width: `${mark.widthPct}%`,
              height: `${mark.heightPct}%`,
              borderRadius: 12,
              border: `4px solid ${theme.colors.accent}`,
              backgroundColor: 'rgba(245, 158, 11, 0.08)',
              boxShadow: '0 0 0 9999px rgba(10, 12, 16, 0.36)',
              opacity: interpolate(markP, [0, 0.4, 1], [0, 0.9, 1]),
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: -40,
                left: 0,
                padding: '6px 14px',
                borderRadius: 8,
                backgroundColor: theme.colors.accent,
                color: theme.colors.accentInk,
                fontFamily: theme.typography.monoFont,
                fontSize: 16,
                fontWeight: 800,
                whiteSpace: 'nowrap',
              }}
            >
              {mark.label}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
