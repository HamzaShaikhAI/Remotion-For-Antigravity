import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { BrandStage } from '../../src/engines/design/BrandContext';
import { AmbientDepthLayers, CinematicCameraStage } from '../../src/engines/cinematic';
import { ShikiCodeStage, ShikiCodeStep } from '../../src/engines/diagramming/ShikiCodeStage';
import { SyncedCaptionOverlay } from '../../src/engines/shots/ShotDispatcher';
import { WORD_TIMED_PROOF_WORDS } from '../../src/compositions/WordTimedEditorialProof';

const CODE_STEPS: ShikiCodeStep[] = [
  {
    label: '01: Spec Validation',
    highlightLines: [2],
    code: `import { VideoSpecSchema } from './schemas/VideoSpecSchema';
const spec = VideoSpecSchema.parse(rawPlan);
// Enforce <= 5 headline words per scene`,
  },
  {
    label: '02: AST Motion Gate',
    highlightLines: [1, 3],
    code: `const pop = spring({
  frame, fps, config: { damping: 22, stiffness: 180 },
});
const transform = pop > 0.985 ? 'none' : \`scale(\${pop.toFixed(3)})\`;`,
  },
  {
    label: '03: Word Timing Solver',
    highlightLines: [2],
    code: `const timeline = solveWordTimings(wordsJson, {
  wpmTarget: 190, pauseCapSec: 0.22,
});`,
  },
  {
    label: '04: Audio Peak Lag +1f',
    highlightLines: [1, 2],
    code: `const sfxFrame = cutFrame + 1; // +1f transient impact
await normalizeEbuR128(masterWav, { lufs: -14.0, tp: -1.0 });`,
  },
  {
    label: '05: Playwright DOM Audit',
    highlightLines: [2, 3],
    code: `const report = await runBrowserDomAudit({
  compositionId: 'BenchShikiCodeExplainer',
  sampleFps: 8, maxStaticHoldSec: 3.0,
});`,
  },
  {
    label: '06: Seek SHA-256 Probe',
    highlightLines: [1, 3],
    code: `// Verify out-of-order [F_mid, 0, F_mid] pixel identity
const hashA = sha256(capture(F_mid));
assert.strictEqual(hashA, sha256(reseek(0, F_mid)));`,
  },
  {
    label: '07: WCAG Contrast Check',
    highlightLines: [2],
    code: `const ratio = getContrastRatio(fgRgb, bgRgb);
if (ratio < 4.5) suggestInk(bgRgb);`,
  },
  {
    label: '08: Safe-Zone Geometry',
    highlightLines: [1, 2],
    code: `assert(top >= 168 && bottom <= height - 420);
assert(right <= width - 160); // 860x1280 safe box`,
  },
  {
    label: '09: Bezier Flux Packets',
    highlightLines: [2],
    code: `const pt = evalCubicBezier2D(p0, cp1, cp2, p1, progress);
renderPacketGlow(pt.x, pt.y);`,
  },
  {
    label: '10: Ship Verified Master',
    highlightLines: [1, 2],
    code: `rea render BenchShikiCodeExplainer out/master.mp4
// Exit 0: Deterministic 60fps verified`,
  },
];

export const BenchShikiCodeExplainer: React.FC = () => {
  const frame = useCurrentFrame();
  const activeBarWidth = 18 + Math.round(((frame % 90) / 90) * 78);
  const pulseGlow = 0.25 + 0.25 * Math.sin(frame * 0.14);

  return (
    <BrandStage design="darkObsidian" showCornerGlow showSubtleGrid>
      <Audio src={staticFile('audio/word_timed_proof/vo_tight.wav')} volume={1} />
      <AmbientDepthLayers variant="studio-grid" ambientDriftPx={20} />

      <CinematicCameraStage
        rigPreset="vox-data"
        focusPoints={[
          { frame: 0, targetX: 0.5, targetY: 0.5, targetScale: 0.96, rotateXDeg: 0, rotateYDeg: 0 },
          { frame: 300, targetX: 0.48, targetY: 0.48, targetScale: 1.03, rotateXDeg: 0, rotateYDeg: 0 },
          { frame: 600, targetX: 0.52, targetY: 0.5, targetScale: 1.0, rotateXDeg: 0, rotateYDeg: 0 },
          { frame: 900, targetX: 0.48, targetY: 0.52, targetScale: 1.03, rotateXDeg: 0, rotateYDeg: 0 },
          { frame: 1200, targetX: 0.5, targetY: 0.5, targetScale: 1.0, rotateXDeg: 0, rotateYDeg: 0 },
        ]}
      >
        <AbsoluteFill style={{ justifyContent: 'flex-start', alignItems: 'center', padding: '56px 96px 140px' }}>
          <div style={{ width: '100%', maxWidth: 1260, display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h1 style={{ margin: 0, fontSize: 48, fontWeight: 900, color: '#f8fafc' }}>
                Typed Seek Compiler
              </h1>
              <div
                style={{
                  width: 320,
                  height: 14,
                  borderRadius: 999,
                  backgroundColor: '#1e293b',
                  overflow: 'hidden',
                  boxShadow: `0 0 18px rgba(56, 189, 248, ${pulseGlow.toFixed(2)})`,
                }}
              >
                <div
                  style={{
                    width: `${activeBarWidth}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #38bdf8, #818cf8)',
                  }}
                />
              </div>
            </div>

            <ShikiCodeStage
              filename="src/engine/seek.ts"
              language="typescript"
              theme="github-dark-default"
              steps={CODE_STEPS}
              stepDurationFrames={150}
              fontSize={24}
              widthPx={1240}
            />
          </div>
        </AbsoluteFill>
      </CinematicCameraStage>

      <SyncedCaptionOverlay words={WORD_TIMED_PROOF_WORDS} wordsPerWindow={4} />
    </BrandStage>
  );
};
