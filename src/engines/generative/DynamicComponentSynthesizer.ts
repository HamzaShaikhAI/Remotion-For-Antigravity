import ts from 'typescript';

export type GenerativeArchetype = 'saas' | 'data' | 'tech' | 'abstract' | 'code' | 'webgl';

export interface ComponentSynthesisOptions {
  title: string;
  subtitle?: string;
  archetype?: GenerativeArchetype;
  aspectRatio?: '16:9' | '9:16' | '1:1';
  durationInSeconds?: number;
  fps?: number;
  outputPath?: string;
}

function clampHeadline(raw: string, maxWords = 5): string {
  const words = String(raw || '').trim().split(/\s+/).filter(Boolean);
  return words.slice(0, maxWords).join(' ') || 'Autonomous Visual Core';
}

export class DynamicComponentSynthesizer {
  /**
   * Generates a strict visual-first Remotion TSX component (settled 1.0x text,
   * >=75% animated canvas, zero CSS linear transitions) and validates TSX syntax
   * through the TypeScript Compiler AST before returning.
   */
  public static synthesize(options: ComponentSynthesisOptions): string {
    const {
      title,
      subtitle = 'Deterministic Motion Architecture',
      archetype = 'saas',
      aspectRatio = '16:9',
      durationInSeconds = 5,
      fps = 30,
    } = options;

    const safeTitle = clampHeadline(title, 5);
    const safeSub = clampHeadline(subtitle, 6);
    const totalFrames = Math.max(30, durationInSeconds * fps);
    const isVertical = aspectRatio === '9:16';
    const width = isVertical ? 1080 : 1920;
    const height = isVertical ? 1920 : 1080;

    let code: string;
    switch (archetype) {
      case 'code':
        code = this.generateCodeTemplate(safeTitle, totalFrames, fps);
        break;
      case 'webgl':
        code = this.generateWebglTemplate(safeTitle);
        break;
      case 'data':
        code = this.generateDataTemplate(safeTitle, safeSub, totalFrames);
        break;
      case 'tech':
        code = this.generateTechTemplate(safeTitle, safeSub, totalFrames);
        break;
      case 'abstract':
        code = this.generateAbstractTemplate(safeTitle, safeSub, totalFrames);
        break;
      case 'saas':
      default:
        code = this.generateSaasTemplate(safeTitle, safeSub, totalFrames, fps, width, height);
        break;
    }

    this.assertValidTsxAst(code, `Generated_${archetype}.tsx`);
    return code;
  }

  private static assertValidTsxAst(source: string, fileName: string): void {
    const check = ts.transpileModule(source, {
      fileName,
      reportDiagnostics: true,
      compilerOptions: {
        jsx: ts.JsxEmit.ReactJSX,
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ESNext,
      },
    });
    const errors = (check.diagnostics || []).filter((d) => d.category === ts.DiagnosticCategory.Error);
    if (errors.length > 0) {
      throw new Error(
        `Synthesized component failed TSX AST check: ${errors
          .map((e) => ts.flattenDiagnosticMessageText(e.messageText, ' '))
          .join('; ')}`
      );
    }
  }

  private static generateSaasTemplate(title: string, subtitle: string, duration: number, _fps: number, w: number, h: number): string {
    return `import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const GeneratedSaasComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({ frame, fps, config: { damping: 24, stiffness: 200 } });
  const headerSettled = headerSpring > 0.985;
  const cardSpring = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 22, stiffness: 160 } });
  const cursorP = interpolate(frame, [24, Math.max(36, Math.round(${duration} * 0.72))], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const beamPct = interpolate(frame, [0, ${duration}], [12, 98], { extrapolateRight: 'clamp' });
  const focusScale = interpolate(cursorP, [0, 0.5, 1], [1.0, 1.04, 1.0]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#040814',
        backgroundImage: 'radial-gradient(ellipse at 50% 24%, rgba(56, 189, 248, 0.16) 0%, #040814 68%)',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: 'Inter, system-ui, sans-serif',
        color: '#f8fafc',
        padding: ${w < h ? 40 : 56},
      }}
    >
      <div
        style={{
          textAlign: 'center',
          transform: headerSettled ? 'none' : \`translate3d(0, \${((1 - headerSpring) * 20).toFixed(1)}px, 0)\`,
          opacity: interpolate(headerSpring, [0, 0.4, 1], [0, 0.9, 1]),
          marginBottom: 32,
        }}
      >
        <div style={{ fontSize: 15, textTransform: 'uppercase', letterSpacing: '0.2em', color: '#38bdf8', fontWeight: 700 }}>
          ${subtitle}
        </div>
        <h1 style={{ fontSize: ${w < h ? 46 : 60}, fontWeight: 900, margin: '10px 0 0', letterSpacing: '-0.02em' }}>
          ${title}
        </h1>
      </div>

      <div
        style={{
          width: '86%',
          maxWidth: 1140,
          height: ${w < h ? 620 : 460},
          backgroundColor: 'rgba(15, 23, 42, 0.88)',
          borderRadius: 22,
          border: '1px solid rgba(148, 163, 184, 0.24)',
          boxShadow: '0 30px 80px -20px rgba(0, 0, 0, 0.85)',
          transform: \`scale(\${focusScale.toFixed(4)})\`,
          opacity: cardSpring,
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          padding: 32,
          boxSizing: 'border-box',
          gap: 24,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 16, color: '#38bdf8', fontWeight: 700 }}>
            PIPELINE LIVE
          </span>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 16, color: '#10b981', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
            {beamPct.toFixed(0)}%
          </span>
        </div>
        <div style={{ height: 10, width: '100%', borderRadius: 999, backgroundColor: 'rgba(148,163,184,0.16)', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: \`\${beamPct.toFixed(1)}%\`, background: 'linear-gradient(90deg, #38bdf8, #818cf8)', borderRadius: 999 }} />
        </div>
        <div style={{ flex: 1, display: 'flex', gap: 20 }}>
          {[0.82, 0.64, 0.94].map((fill, idx) => (
            <div key={idx} style={{ flex: 1, backgroundColor: 'rgba(30, 41, 59, 0.6)', borderRadius: 14, padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
              <div style={{ width: '100%', height: \`\${Math.round(fill * Math.min(1, cardSpring + 0.15) * 180)}px\`, background: 'linear-gradient(180deg, #38bdf8, #6366f1)', borderRadius: 8 }} />
            </div>
          ))}
        </div>
        <div
          style={{
            position: 'absolute',
            left: interpolate(cursorP, [0, 1], [140, 720]),
            top: interpolate(cursorP, [0, 1], [280, 170]),
            pointerEvents: 'none',
          }}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path d="M4 4L11 20L14 13L21 10L4 4Z" fill="#38bdf8" stroke="#ffffff" strokeWidth="2" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};
`;
  }

  private static generateDataTemplate(title: string, subtitle: string, duration: number): string {
    return `import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const GeneratedDataComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerP = spring({ frame, fps, config: { damping: 24, stiffness: 200 } });
  const settled = headerP > 0.985;
  const sweep = interpolate(frame, [0, ${duration}], [0.4, 1], { extrapolateRight: 'clamp' });

  const kpis = [
    { label: 'Throughput', value: 98.4 * sweep, unit: 'k/s', color: '#38bdf8' },
    { label: 'Latency', value: 1.2, unit: 'ms', color: '#10b981' },
    { label: 'Contrast', value: 100 * sweep, unit: '%', color: '#818cf8' },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#070b14',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: 'Inter, system-ui, sans-serif',
        color: '#f8fafc',
        padding: 48,
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: 40, transform: settled ? 'none' : \`translate3d(0, \${((1 - headerP) * 16).toFixed(1)}px, 0)\` }}>
        <div style={{ fontSize: 15, color: '#38bdf8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.16em' }}>${subtitle}</div>
        <h1 style={{ fontSize: 54, fontWeight: 900, margin: '8px 0 0' }}>${title}</h1>
      </div>

      <div style={{ display: 'flex', gap: 24, width: '88%', maxWidth: 1120 }}>
        {kpis.map((kpi, idx) => {
          const cardP = spring({ frame: Math.max(0, frame - 8 * idx), fps, config: { damping: 22, stiffness: 180 } });
          const cSettled = cardP > 0.985;
          return (
            <div
              key={kpi.label}
              style={{
                flex: 1,
                backgroundColor: 'rgba(15, 23, 42, 0.85)',
                borderRadius: 18,
                border: '1px solid #1e293b',
                padding: 28,
                transform: cSettled ? 'none' : \`translate3d(0, \${((1 - cardP) * 20).toFixed(1)}px, 0)\`,
                opacity: cardP,
              }}
            >
              <div style={{ fontSize: 14, textTransform: 'uppercase', color: '#94a3b8', fontWeight: 700 }}>{kpi.label}</div>
              <div style={{ fontSize: 48, fontWeight: 900, color: kpi.color, marginTop: 12, fontVariantNumeric: 'tabular-nums' }}>
                {kpi.value.toFixed(1)}
                <span style={{ fontSize: 20, color: '#64748b', marginLeft: 6 }}>{kpi.unit}</span>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
`;
  }

  private static generateTechTemplate(title: string, subtitle: string, duration: number): string {
    return `import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const GeneratedTechComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleSpring = spring({ frame, fps, config: { damping: 24, stiffness: 190 } });
  const settled = titleSpring > 0.985;
  const barPct = interpolate(frame, [0, ${duration}], [15, 100], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#030712',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: '"JetBrains Mono", monospace',
        color: '#38bdf8',
        padding: 48,
      }}
    >
      <div style={{ width: '82%', maxWidth: 1120, textAlign: 'center', transform: settled ? 'none' : \`translate3d(0, \${((1 - titleSpring) * 16).toFixed(1)}px, 0)\`, opacity: titleSpring }}>
        <div style={{ fontSize: 15, letterSpacing: '0.2em' }}>${subtitle}</div>
        <h1 style={{ fontSize: 52, fontWeight: 900, color: '#f8fafc', margin: '14px 0 28px' }}>${title}</h1>
        <div style={{ height: 10, borderRadius: 999, backgroundColor: '#0f172a', overflow: 'hidden', border: '1px solid #1e293b' }}>
          <div style={{ width: \`\${barPct.toFixed(1)}%\`, height: '100%', backgroundColor: '#38bdf8' }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
`;
  }

  private static generateAbstractTemplate(title: string, subtitle: string, duration: number): string {
    return `import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const GeneratedAbstractComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterP = spring({ frame, fps, config: { damping: 24, stiffness: 180 } });
  const settled = enterP > 0.985;
  const ringDeg = interpolate(frame, [0, ${duration}], [0, 360]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0a0a0f',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: 'Inter, system-ui, sans-serif',
        color: '#ffffff',
      }}
    >
      <div
        style={{
          position: 'absolute',
          width: 460,
          height: 460,
          borderRadius: '50%',
          border: '3px solid rgba(56, 189, 248, 0.35)',
          transform: \`rotate(\${ringDeg.toFixed(1)}deg)\`,
        }}
      />
      <div style={{ textAlign: 'center', transform: settled ? 'none' : \`translate3d(0, \${((1 - enterP) * 18).toFixed(1)}px, 0)\`, opacity: enterP, zIndex: 2 }}>
        <h1 style={{ fontSize: 60, fontWeight: 900, margin: 0 }}>${title}</h1>
        <p style={{ fontSize: 22, color: '#94a3b8', marginTop: 14 }}>${subtitle}</p>
      </div>
    </AbsoluteFill>
  );
};
`;
  }

  private static generateCodeTemplate(title: string, duration: number, _fps: number): string {
    const half = Math.max(30, Math.floor(duration / 2));
    return `import React from 'react';
import { AbsoluteFill } from 'remotion';
import { ShikiCodeStage } from '../engines/diagramming';

export const GeneratedCodeComposition: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#040814' }}>
      <ShikiCodeStage
        filename="${title}.ts"
        stepDurationFrames={${half}}
        steps={[
          { label: 'Step 1', code: 'export const fps = 60;\\nexport const lag = 0;', highlightLines: [1] },
          { label: 'Step 2', code: 'export const fps = 60;\\nexport const lag = 1; // +1f transient', highlightLines: [2] },
        ]}
      />
    </AbsoluteFill>
  );
};
`;
  }

  private static generateWebglTemplate(title: string): string {
    return `import React from 'react';
import { AbsoluteFill } from 'remotion';
import { R3fShaderStage } from '../engines/three';

export const GeneratedWebglComposition: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#040814' }}>
      <R3fShaderStage shader="plasma" model="icosa-core" />
      <div style={{ position: 'absolute', top: 48, left: 64, color: '#f8fafc', fontSize: 44, fontWeight: 900 }}>
        ${title}
      </div>
    </AbsoluteFill>
  );
};
`;
  }
}
