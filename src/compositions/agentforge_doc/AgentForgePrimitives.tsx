import React from 'react';
import { interpolate, spring, staticFile, Img } from 'remotion';
import { AFTheme, editorialShadow, crispLightShadow, stampShadow } from './AgentForgeStyles';

export interface AFShotData {
  id: number;
  chapter: number;
  chapterTitle: string;
  title: string;
  narration: string;
  visualType: string;
  theme: string;
  accent: string;
  audioFile: string;
  durationSec: number;
  audioFrames: number;
  durationFrames: number;
  startFrame: number;
  endFrame: number;
}

export interface SceneProps {
  shot: AFShotData;
  frame: number;
  fps: number;
  theme: AFTheme;
}

/** Staggered spring helper (clamped 0..1 overshoot physics) */
export function useStagger(frame: number, fps: number, delayFrames: number, damping = 12, stiffness = 155) {
  return spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: { damping, stiffness },
  });
}

/** Smooth typed code reveal strictly synced to frame count */
export function getTypedText(fullText: string, frame: number, startFrame: number, endFrame: number): string {
  const progress = interpolate(frame, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const chars = Math.floor(progress * fullText.length);
  return fullText.slice(0, chars);
}

/** Clean Paper / Architectural Card with tactile border and optional tilt */
export const StudioCard: React.FC<{
  theme: AFTheme;
  children: React.ReactNode;
  style?: React.CSSProperties;
  accentTop?: boolean;
}> = ({ theme, children, style, accentTop }) => (
  <div
    style={{
      background: theme.card,
      border: `2px solid ${theme.cardBorder}`,
      borderTop: accentTop ? `5px solid ${theme.accent}` : `2px solid ${theme.cardBorder}`,
      borderRadius: 16,
      padding: '28px 32px',
      boxShadow: theme.isLight ? crispLightShadow : editorialShadow,
      color: theme.text,
      position: 'relative',
      ...style,
    }}
  >
    {children}
  </div>
);

/** Crisp macOS-style Terminal Window with animated line reveal */
export const TerminalWindow: React.FC<{
  title: string;
  lines: { text: string; color?: string; prefix?: string }[];
  frame: number;
  fps: number;
  theme: AFTheme;
  startDelay?: number;
  lineGap?: number;
  width?: number | string;
}> = ({ title, lines, frame, fps, theme, startDelay = 4, lineGap = 11, width = 760 }) => {
  const boxSpring = useStagger(frame, fps, 0, 13, 150);
  return (
    <div
      style={{
        width,
        background: '#0A0C10',
        border: `2px solid ${theme.accent}66`,
        borderRadius: 14,
        overflow: 'hidden',
        boxShadow: editorialShadow,
        transform: `scale(${boxSpring}) translateY(${interpolate(boxSpring, [0, 1], [24, 0])}px)`,
      }}
    >
      <div
        style={{
          height: 38,
          background: '#161B22',
          borderBottom: '1px solid #30363D',
          display: 'flex',
          alignItems: 'center',
          padding: '0 16px',
          gap: 8,
        }}
      >
        <div style={{ width: 11, height: 11, borderRadius: '50%', background: '#FF5F56' }} />
        <div style={{ width: 11, height: 11, borderRadius: '50%', background: '#FFBD2E' }} />
        <div style={{ width: 11, height: 11, borderRadius: '50%', background: '#27C93F' }} />
        <span
          style={{
            marginLeft: 14,
            fontFamily: 'JetBrains Mono, Consolas, monospace',
            fontSize: 13,
            color: '#8B949E',
            fontWeight: 600,
          }}
        >
          {title}
        </span>
      </div>
      <div
        style={{
          padding: '22px 26px',
          fontFamily: 'JetBrains Mono, Consolas, monospace',
          fontSize: 17,
          lineHeight: 1.65,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        {lines.map((line, i) => {
          const lineStart = startDelay + i * lineGap;
          const lineSpring = useStagger(frame, fps, lineStart, 16, 200);
          const typed = getTypedText(line.text, frame, lineStart, lineStart + Math.min(20, lineGap + 6));
          return (
            <div
              key={i}
              style={{
                opacity: lineSpring,
                transform: `translateX(${interpolate(lineSpring, [0, 1], [-12, 0])}px)`,
                color: line.color || '#E6EDF3',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {line.prefix && (
                <span style={{ color: '#64748B', marginRight: 10 }}>{line.prefix}</span>
              )}
              {typed}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Real Captured Screenshot Frame inside tactile paper/browser bezel */
export const RealScreenshotFrame: React.FC<{
  assetPath: string;
  label: string;
  badge?: string;
  frame: number;
  fps: number;
  theme: AFTheme;
  width?: number;
  rotateDeg?: number;
}> = ({ assetPath, label, badge, frame, fps, theme, width = 940, rotateDeg = -0.6 }) => {
  const s = useStagger(frame, fps, 2, 12, 145);
  const badgeS = useStagger(frame, fps, 18, 10, 210);
  const kenBurnsScale = interpolate(frame, [0, 150], [1.0, 1.045], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        width,
        background: '#FFFDF9',
        padding: '14px 14px 44px 14px',
        borderRadius: 14,
        border: '2px solid #CBD5E1',
        boxShadow: editorialShadow,
        transform: `rotate(${rotateDeg}deg) scale(${s}) translateY(${interpolate(s, [0, 1], [35, 0])}px)`,
        position: 'relative',
      }}
    >
      {/* Top masking tape strip */}
      <div
        style={{
          position: 'absolute',
          top: -13,
          left: '43%',
          width: 120,
          height: 26,
          background: `${theme.accent}DD`,
          transform: 'rotate(-2deg)',
          borderRadius: 3,
          boxShadow: stampShadow,
        }}
      />
      <div
        style={{
          width: '100%',
          height: Math.round(width * 0.56),
          borderRadius: 8,
          overflow: 'hidden',
          border: '1px solid #334155',
          background: '#090D16',
        }}
      >
        <Img
          src={staticFile(assetPath)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'top center',
            transform: `scale(${kenBurnsScale})`,
          }}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 10,
          left: 20,
          right: 20,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span
          style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 15,
            fontWeight: 800,
            color: '#1E293B',
            letterSpacing: '0.03em',
          }}
        >
          {label}
        </span>
        {badge && (
          <span
            style={{
              background: theme.accent,
              color: '#FFFFFF',
              padding: '4px 12px',
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 900,
              fontFamily: 'JetBrains Mono, monospace',
              transform: `scale(${badgeS})`,
              display: 'inline-block',
            }}
          >
            {badge}
          </span>
        )}
      </div>
    </div>
  );
};

/** Heavy Rubber Stamp Impact Overlay */
export const RubberStamp: React.FC<{
  text: string;
  color: string;
  frame: number;
  fps: number;
  delay?: number;
  rotate?: number;
}> = ({ text, color, frame, fps, delay = 20, rotate = -8 }) => {
  const s = useStagger(frame, fps, delay, 8, 230);
  const stampScale = interpolate(s, [0, 1], [2.2, 1.0]);
  return (
    <div
      style={{
        display: 'inline-block',
        padding: '10px 26px',
        border: `5px solid ${color}`,
        borderRadius: 10,
        color,
        fontFamily: 'Impact, Space Grotesk, sans-serif',
        fontSize: 32,
        fontWeight: 900,
        letterSpacing: '0.08em',
        background: 'rgba(0,0,0,0.65)',
        boxShadow: stampShadow,
        opacity: s,
        transform: `rotate(${rotate}deg) scale(${stampScale})`,
      }}
    >
      {text}
    </div>
  );
};

/** Clean Kinetic Header pill displayed above scene visuals */
export const SceneHeader: React.FC<{
  kicker: string;
  headline: string;
  frame: number;
  fps: number;
  theme: AFTheme;
}> = ({ kicker, headline, frame, fps, theme }) => {
  const s = useStagger(frame, fps, 0, 14, 170);
  return (
    <div
      style={{
        textAlign: 'center',
        marginBottom: 24,
        opacity: s,
        transform: `translateY(${interpolate(s, [0, 1], [-18, 0])}px)`,
      }}
    >
      <div
        style={{
          display: 'inline-block',
          padding: '5px 14px',
          borderRadius: 999,
          background: theme.accentSoft,
          border: `1.5px solid ${theme.accent}`,
          color: theme.accent,
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 13,
          fontWeight: 800,
          letterSpacing: '0.09em',
          textTransform: 'uppercase',
          marginBottom: 8,
        }}
      >
        {kicker}
      </div>
      <h2
        style={{
          margin: 0,
          fontFamily: 'Space Grotesk, Inter, sans-serif',
          fontSize: 42,
          fontWeight: 900,
          color: theme.text,
          letterSpacing: '-0.02em',
          lineHeight: 1.12,
        }}
      >
        {headline}
      </h2>
    </div>
  );
};
