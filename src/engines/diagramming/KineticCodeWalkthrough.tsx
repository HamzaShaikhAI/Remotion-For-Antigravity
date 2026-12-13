import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { BundledLanguage } from 'shiki';
import { ShikiCodeStage, ShikiCodeStep } from './ShikiCodeStage';

export interface CodeLine {
  number: number;
  text: string;
  isHighlighted?: boolean;
}

export interface KineticCodeWalkthroughProps {
  filename?: string;
  language?: string;
  lines: CodeLine[];
  activeLineRange?: [number, number];
  calloutTitle?: string;
  calloutDescription?: string;
  steps?: ShikiCodeStep[];
  useShiki?: boolean;
}

export const KineticCodeWalkthrough: React.FC<KineticCodeWalkthroughProps> = ({
  filename = 'src/pipeline/inference.ts',
  language = 'typescript',
  lines,
  activeLineRange = [3, 5],
  calloutTitle = 'Zero-Copy Buffer Map',
  calloutDescription = 'Direct shared memory handoff.',
  steps,
  useShiki = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (steps && steps.length > 0) {
    return (
      <ShikiCodeStage
        filename={filename}
        language={language as BundledLanguage}
        steps={steps}
      />
    );
  }

  if (useShiki && lines && lines.length > 0) {
    const highlightLines: number[] = [];
    for (let ln = activeLineRange[0]; ln <= activeLineRange[1]; ln++) {
      highlightLines.push(ln);
    }
    return (
      <ShikiCodeStage
        filename={filename}
        language={(language || 'typescript') as BundledLanguage}
        steps={[
          {
            label: calloutTitle,
            code: lines.map((l) => l.text).join('\n'),
            highlightLines,
          },
        ]}
      />
    );
  }

  const windowSpring = spring({
    frame,
    fps,
    config: { damping: 24, stiffness: 180 },
  });
  const settled = windowSpring > 0.985;
  const slideY = settled ? 0 : (1 - windowSpring) * 18;
  const spotlightOpacity = interpolate(frame, [16, 30], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: '#0a0d14',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: '"JetBrains Mono", "Fira Code", Menlo, Consolas, monospace',
        color: '#e2e8f0',
        padding: 48,
        boxSizing: 'border-box',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          width: '100%',
          minWidth: 1120,
          maxWidth: 1280,
          backgroundColor: '#0f172a',
          borderRadius: 14,
          border: '1px solid #1e293b',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.7)',
          overflow: 'hidden',
          transform: settled ? 'none' : `translate3d(0, ${slideY.toFixed(1)}px, 0)`,
          opacity: interpolate(windowSpring, [0, 0.4, 1], [0, 0.9, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        <div
          style={{
            height: 48,
            backgroundColor: '#1e293b',
            display: 'flex',
            alignItems: 'center',
            padding: '0 18px',
            borderBottom: '1px solid #334155',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#ef4444' }} />
            <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#f59e0b' }} />
            <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#10b981' }} />
          </div>
          <div style={{ fontSize: 14, color: '#cbd5e1', fontWeight: 700 }}>{filename}</div>
          <div style={{ fontSize: 12, color: '#64748b', textTransform: 'uppercase' }}>{language}</div>
        </div>

        <div style={{ padding: '24px 22px', fontSize: 23, lineHeight: 1.6, position: 'relative' }}>
          {lines.map((line, idx) => {
            const isTarget = line.number >= activeLineRange[0] && line.number <= activeLineRange[1];
            const reveal = interpolate(frame, [10 + idx * 3, 18 + idx * 3], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });

            return (
              <div
                key={line.number}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  opacity: reveal * (isTarget ? 1 : 0.48),
                  backgroundColor: isTarget && frame > 20 ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
                  padding: '3px 10px',
                  borderRadius: 6,
                  borderLeft: isTarget && frame > 20 ? '3px solid #38bdf8' : '3px solid transparent',
                }}
              >
                <div
                  style={{
                    width: 40,
                    color: isTarget ? '#38bdf8' : '#475569',
                    userSelect: 'none',
                    textAlign: 'right',
                    marginRight: 20,
                    fontWeight: 700,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {line.number}
                </div>
                <div style={{ flex: 1, whiteSpace: 'pre' }}>{line.text}</div>
              </div>
            );
          })}

          {frame > 24 && (
            <div
              style={{
                position: 'absolute',
                right: 24,
                bottom: 20,
                maxWidth: 320,
                backgroundColor: 'rgba(15, 23, 42, 0.96)',
                border: '1px solid #38bdf8',
                borderRadius: 10,
                padding: '12px 16px',
                opacity: spotlightOpacity,
                fontFamily: 'Inter, system-ui, sans-serif',
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 700, color: '#f8fafc' }}>{calloutTitle}</div>
              <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>{calloutDescription}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
