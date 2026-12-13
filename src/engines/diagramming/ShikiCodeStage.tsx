import React, { useEffect, useState } from 'react';
import { continueRender, delayRender, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { BundledLanguage, BundledTheme, Highlighter, ThemedToken } from 'shiki';

export interface ShikiCodeStep {
  code: string;
  label?: string;
  highlightLines?: number[];
  durationFrames?: number;
}

export interface ShikiCodeStageProps {
  filename?: string;
  language?: BundledLanguage;
  theme?: BundledTheme;
  steps: ShikiCodeStep[];
  stepDurationFrames?: number;
  fontSize?: number;
  widthPx?: number;
}

const HIGHLIGHTER_CACHE = new Map<string, Promise<Highlighter>>();

function getCachedHighlighter(lang: BundledLanguage, theme: BundledTheme): Promise<Highlighter> {
  const key = `${theme}:${lang}`;
  let p = HIGHLIGHTER_CACHE.get(key);
  if (!p) {
    p = import('shiki').then((mod) =>
      mod.createHighlighter({
        themes: [theme],
        langs: [lang],
      })
    );
    HIGHLIGHTER_CACHE.set(key, p);
  }
  return p;
}

/**
 * Deterministic Shiki-powered AST CodeMorph Stage (`shiki-magic-move` style diffs).
 * Synchronizes Shiki tokenizer initialization via Remotion `delayRender`, settles the
 * code window at `transform: none` (`1.0x`), and enforces `>= 1120px` desktop pane readability.
 */
export const ShikiCodeStage: React.FC<ShikiCodeStageProps> = ({
  filename = 'src/pipeline/inference.ts',
  language = 'typescript',
  theme = 'github-dark-default',
  steps,
  stepDurationFrames = 90,
  fontSize = 23,
  widthPx,
}) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const isVertical = width < 1200;
  const resolvedPaneWidth = widthPx ?? (isVertical ? 960 : 1240);
  const resolvedFontSize = isVertical ? Math.max(18, Math.round(fontSize * 0.82)) : Math.max(23, fontSize);

  const [tokenizedSteps, setTokenizedSteps] = useState<ThemedToken[][][] | null>(null);

  useEffect(() => {
    let cancelled = false;
    const handle = delayRender(`Shiki tokenize (${language}/${theme})`);
    getCachedHighlighter(language, theme)
      .then((hl) => {
        if (cancelled) return;
        const parsed = steps.map((st) => hl.codeToTokens(st.code, { lang: language, theme }).tokens);
        setTokenizedSteps(parsed);
        continueRender(handle);
      })
      .catch(() => {
        if (!cancelled) {
          setTokenizedSteps(
            steps.map((st) =>
              st.code.split('\n').map((lineText) => [
                { content: lineText, offset: 0, color: '#E2E8F0' } as ThemedToken,
              ])
            )
          );
          continueRender(handle);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [JSON.stringify(steps), language, theme]);

  // Determine current & next step timing
  let cursorFrame = 0;
  let stepIdx = 0;
  for (let i = 0; i < steps.length; i++) {
    const dur = steps[i].durationFrames ?? stepDurationFrames;
    if (frame >= cursorFrame && frame < cursorFrame + dur) {
      stepIdx = i;
      break;
    }
    cursorFrame += dur;
    stepIdx = Math.min(steps.length - 1, i);
  }

  const localFrame = Math.max(0, frame - cursorFrame);
  const morphSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 22, stiffness: 180, mass: 0.85 },
  });
  const settledWindow = frame > 18;
  const windowEnter = spring({ frame, fps, config: { damping: 24, stiffness: 160 } });
  const slideY = settledWindow ? 0 : (1 - windowEnter) * 20;

  const currentStep = steps[stepIdx] || steps[0];
  const prevStep = stepIdx > 0 ? steps[stepIdx - 1] : null;
  const currentTokens: ThemedToken[][] =
    tokenizedSteps?.[stepIdx] ??
    (currentStep
      ? currentStep.code.split('\n').map((lineText) => [{ content: lineText, offset: 0, color: '#E2E8F0' } as ThemedToken])
      : []);
  const prevLineSet = new Set(prevStep ? prevStep.code.split('\n').map((s) => s.trim()) : []);
  const highlightSet = new Set(currentStep?.highlightLines ?? []);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: isVertical ? 32 : 48,
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          width: Math.min(resolvedPaneWidth, width - 80),
          backgroundColor: '#0B1120',
          borderRadius: 18,
          border: '1px solid rgba(148, 163, 184, 0.24)',
          boxShadow: '0 28px 70px rgba(2, 6, 23, 0.72), 0 0 0 1px rgba(56, 189, 248, 0.14)',
          overflow: 'hidden',
          transform: settledWindow ? 'none' : `translate3d(0, ${slideY.toFixed(1)}px, 0)`,
          opacity: interpolate(windowEnter, [0, 0.3, 1], [0.92, 0.98, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        {/* Window Titlebar */}
        <div
          style={{
            height: 50,
            backgroundColor: '#131C31',
            borderBottom: '1px solid rgba(148, 163, 184, 0.16)',
            padding: '0 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#EF4444' }} />
            <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
            <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#10B981' }} />
          </div>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 15, color: '#CBD5E1', fontWeight: 700 }}>
            {currentStep?.label ? `${filename} · ${currentStep.label}` : filename}
          </div>
          <div
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 12,
              color: '#38BDF8',
              fontWeight: 700,
              textTransform: 'uppercase',
            }}
          >
            {language}
          </div>
        </div>

        {/* Code Lines */}
        <pre
          style={{
            margin: 0,
            padding: '26px 24px',
            fontFamily: '"JetBrains Mono", "Fira Code", Consolas, monospace',
            fontSize: resolvedFontSize,
            lineHeight: 1.55,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          {currentTokens.map((lineTokens, lineIdx) => {
            const lineNum = lineIdx + 1;
            const rawLine = lineTokens.map((t) => t.content).join('').trim();
            const isAdded = prevStep ? !prevLineSet.has(rawLine) : false;
            const isHighlighted = highlightSet.size === 0 || highlightSet.has(lineNum);
            const lineAppear = isAdded
              ? interpolate(morphSpring, [0, 1], [0, 1])
              : 1;
            const lineOffsetY = isAdded && morphSpring < 0.985 ? (1 - morphSpring) * 10 : 0;

            return (
              <div
                key={lineIdx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '4px 12px',
                  borderRadius: 8,
                  backgroundColor: isAdded
                    ? 'rgba(56, 189, 248, 0.14)'
                    : highlightSet.has(lineNum)
                      ? 'rgba(56, 189, 248, 0.08)'
                      : 'transparent',
                  borderLeft: isAdded
                    ? '3px solid #38BDF8'
                    : highlightSet.has(lineNum)
                      ? '3px solid #818CF8'
                      : '3px solid transparent',
                  opacity: lineAppear * (isHighlighted ? 1 : 0.72),
                  transform: lineOffsetY === 0 ? 'none' : `translate3d(0, ${lineOffsetY.toFixed(1)}px, 0)`,
                }}
              >
                <span
                  style={{
                    width: 40,
                    color: isHighlighted ? '#38BDF8' : '#94A3B8',
                    userSelect: 'none',
                    fontVariantNumeric: 'tabular-nums',
                    flexShrink: 0,
                  }}
                >
                  {lineNum}
                </span>
                <code style={{ whiteSpace: 'pre', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {lineTokens.map((tok, tIdx) => (
                    <span key={tIdx} style={{ color: tok.color || '#E2E8F0' }}>
                      {tok.content}
                    </span>
                  ))}
                </code>
              </div>
            );
          })}
        </pre>
      </div>
    </div>
  );
};
