import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  THEME,
  ShotContainer,
  PhraseCaptionBar,
  TechCard,
} from './SharedComponents';

// =============================================================================
// ACT 4: AUTONOMOUS AGENT ORCHESTRATION & MEAN ART DIRECTOR (SHOTS 34-44)
// Duration: 1800 Frames (60.0s @ 30fps) | 11 Distinct Phrase-Matched Shots
// =============================================================================

// Shot 34: Autonomous Orchestration with Antigravity (Frames 0-160 / 5.3s)
export const Shot34_AntigravityOrchestration: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="Google Antigravity Agent Swarm" badge="MULTI-AGENT ARCHITECTURE" width={980}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 0' }}>
            <div style={{ padding: '16px 20px', backgroundColor: 'rgba(0,245,255,0.1)', border: `1px solid ${THEME.borderCyan}`, borderRadius: 12, textAlign: 'center' }}>
              <div style={{ color: THEME.accentCyan, fontWeight: 800 }}>Planner Agent</div>
              <div style={{ color: THEME.textMuted, fontSize: 12 }}>Story &amp; Script</div>
            </div>
            <span style={{ color: THEME.accentCyan, fontSize: 24 }}>➔</span>
            <div style={{ padding: '16px 20px', backgroundColor: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.4)', borderRadius: 12, textAlign: 'center' }}>
              <div style={{ color: THEME.accentPurple, fontWeight: 800 }}>Motion Agent</div>
              <div style={{ color: THEME.textMuted, fontSize: 12 }}>React JSX &amp; CSS</div>
            </div>
            <span style={{ color: THEME.accentCyan, fontSize: 24 }}>➔</span>
            <div style={{ padding: '16px 20px', backgroundColor: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.4)', borderRadius: 12, textAlign: 'center' }}>
              <div style={{ color: THEME.accentAmber, fontWeight: 800 }}>Audio Agent</div>
              <div style={{ color: THEME.textMuted, fontSize: 12 }}>WAV DSP &amp; TTS</div>
            </div>
            <span style={{ color: THEME.accentCyan, fontSize: 24 }}>➔</span>
            <div style={{ padding: '16px 20px', backgroundColor: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.4)', borderRadius: 12, textAlign: 'center' }}>
              <div style={{ color: THEME.accentEmerald, fontWeight: 800 }}>Mean Art Director</div>
              <div style={{ color: THEME.textMuted, fontSize: 12 }}>Multimodal VLM QA</div>
            </div>
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="Where REA truly shines is autonomous orchestration with Google Antigravity agents."
        highlightWords={['autonomous', 'orchestration', 'Google', 'Antigravity', 'agents.']}
      />
    </ShotContainer>
  );
};

// Shot 35: Human Keyframe Bottleneck Eliminated (Frames 160-320 / 5.3s)
export const Shot35_KeyframeBottleneck: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', gap: 32, maxWidth: 1200 }}>
          <div style={{ flex: 1, backgroundColor: 'rgba(255,51,102,0.1)', border: '1px solid rgba(255,51,102,0.4)', borderRadius: 20, padding: 32 }}>
            <div style={{ color: THEME.accentRose, fontSize: 13, fontWeight: 800, fontFamily: 'monospace' }}>
              MANUAL HUMAN ANIMATOR
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#FFFFFF', margin: '12px 0' }}>
              150+ Hours / Video
            </div>
            <div style={{ color: THEME.textSecondary, fontSize: 15, lineHeight: 1.8 }}>
              • Hand-dragging keyframe markers<br />
              • Fragile retakes on script edits<br />
              • Cannot scale across thousands of variations
            </div>
          </div>
          <div style={{ flex: 1, backgroundColor: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.4)', borderRadius: 20, padding: 32 }}>
            <div style={{ color: THEME.accentEmerald, fontSize: 13, fontWeight: 800, fontFamily: 'monospace' }}>
              AUTONOMOUS ANTIGRAVITY AGENT
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#FFFFFF', margin: '12px 0' }}>
              45 Seconds / Video
            </div>
            <div style={{ color: THEME.textSecondary, fontSize: 15, lineHeight: 1.8 }}>
              • Pure programmatic code compilation<br />
              • Instant re-render on any script update<br />
              • Deterministic batch scaling on demand
            </div>
          </div>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="Instead of requiring human animators to fiddle with keyframes..."
        highlightWords={['requiring', 'human', 'animators', 'fiddle', 'with', 'keyframes...']}
      />
    </ShotContainer>
  );
};

// Shot 36: Programmatic Video Compilation (Frames 320-480 / 5.3s)
export const Shot36_ProgrammaticCompilation: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="Autonomous Motion Generator Terminal" badge="AGENTFORGE BRIDGE" width={920}>
          <div style={{ fontFamily: 'monospace', fontSize: 15, lineHeight: 1.8, color: '#A7F3D0' }}>
            <div style={{ color: THEME.accentCyan }}>$ agy run rea:generate --brief "5-min REA Documentary"</div>
            <div style={{ color: THEME.textMuted }}>[planner] Synthesized 5 acts, 55 sequential shots.</div>
            <div style={{ color: THEME.textMuted }}>[audio] Neural TTS syllables probed. Buffer locked at +15f.</div>
            <div style={{ color: THEME.accentEmerald }}>✔ Abstract Syntax Tree generated: 55 React components.</div>
            <div style={{ color: '#FCD34D' }}>➜ Handing off candidate frames to Mean Art Director QA...</div>
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="...an autonomous AI agent can architect, script, and compile entire video productions programmatically."
        highlightWords={['architect,', 'script,', 'compile', 'productions', 'programmatically.']}
      />
    </ShotContainer>
  );
};

// Shot 37: Mean Art Director QA Loop (Frames 480-640 / 5.3s)
export const Shot37_MeanArtDirector: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <div style={{ padding: '6px 20px', borderRadius: 20, backgroundColor: 'rgba(255,51,102,0.2)', border: `1px solid ${THEME.accentRose}`, color: THEME.accentRose, fontSize: 14, fontWeight: 900, fontFamily: 'monospace' }}>
            VISUAL QUALITY ASSURANCE
          </div>
          <h1 style={{ fontSize: 58, fontWeight: 900, color: '#FFFFFF', margin: 0, textAlign: 'center' }}>
            The "Mean Art Director" Loop
          </h1>
          <p style={{ fontSize: 20, color: THEME.textSecondary, margin: 0, fontFamily: 'monospace' }}>
            Automated Vision-Language Model Frame Auditing
          </p>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="REA features an automated Visual Quality Assurance loop known as the Mean Art Director."
        highlightWords={['Visual', 'Quality', 'Assurance', 'Mean', 'Art', 'Director.']}
      />
    </ShotContainer>
  );
};

// Shot 38: Headless Chromium & Multimodal VLM (Frames 640-800 / 5.3s)
export const Shot38_HeadlessChromiumVlm: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="Headless Frame Inspection Pipeline" badge="CHROMIUM + GEMINI VISION" width={960}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 0' }}>
            <div style={{ padding: '16px 24px', backgroundColor: 'rgba(0,245,255,0.1)', border: `1px solid ${THEME.borderCyan}`, borderRadius: 12, textAlign: 'center' }}>
              <div style={{ color: THEME.accentCyan, fontWeight: 800 }}>Headless Chromium</div>
              <div style={{ color: THEME.textMuted, fontSize: 12 }}>Raw Frame Capture</div>
            </div>
            <span style={{ color: THEME.accentCyan, fontSize: 28 }}>➔</span>
            <div style={{ padding: '16px 24px', backgroundColor: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.4)', borderRadius: 12, textAlign: 'center' }}>
              <div style={{ color: THEME.accentPurple, fontWeight: 800 }}>Gemini 1.5 Vision</div>
              <div style={{ color: THEME.textMuted, fontSize: 12 }}>Multimodal Inference</div>
            </div>
            <span style={{ color: THEME.accentCyan, fontSize: 28 }}>➔</span>
            <div style={{ padding: '16px 24px', backgroundColor: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.4)', borderRadius: 12, textAlign: 'center' }}>
              <div style={{ color: THEME.accentEmerald, fontWeight: 800 }}>AST Patch Generator</div>
              <div style={{ color: THEME.textMuted, fontSize: 12 }}>Automated Fixes</div>
            </div>
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="Headless Chromium instances compile candidate frames and feed them into multimodal vision-language models."
        highlightWords={['Headless', 'Chromium', 'multimodal', 'vision-language', 'models.']}
      />
    </ShotContainer>
  );
};

// Shot 39: Defect Inspection HUD (Frames 800-960 / 5.3s)
export const Shot39_DefectInspectionHud: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="Mean Art Director VLM Inspection Results" badge="AUDIT LOG" width={920}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { rule: 'Typographic Collisions', status: 'PASSED (0 Text Overlaps Detected)', color: THEME.accentEmerald },
              { rule: 'Visual Fatigue Metric', status: 'PASSED (Balanced Color Contrast 14:1)', color: THEME.accentEmerald },
              { rule: 'Tempo Cadence Check', status: 'PASSED (Cuts every 5.3s - Zero Drag)', color: THEME.accentEmerald },
              { rule: 'Safe Zone Margin', status: 'PASSED (Zero Safe Zone Overflow)', color: THEME.accentEmerald },
            ].map((check, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 20px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 10 }}>
                <span style={{ fontSize: 16, color: '#FFFFFF', fontWeight: 600 }}>{check.rule}</span>
                <span style={{ fontSize: 14, color: check.color, fontWeight: 800, fontFamily: 'monospace' }}>{check.status}</span>
              </div>
            ))}
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="The system inspects for typographic collisions, visual fatigue, and tempo anomalies..."
        highlightWords={['typographic', 'collisions,', 'visual', 'fatigue,', 'tempo', 'anomalies...']}
      />
    </ShotContainer>
  );
};

// Shot 40: AST Auto-Patching (Frames 960-1130 / 5.7s)
export const Shot40_AstAutoPatching: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={170}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="Git Diff: Automated AST Patch" badge="PATCH COMMITTED" width={880}>
          <div style={{ fontFamily: 'monospace', fontSize: 15, lineHeight: 1.8 }}>
            <div style={{ color: THEME.textMuted }}>@@ -42,7 +42,7 @@ export const TitleSection = () =&gt; &#123;</div>
            <div style={{ backgroundColor: 'rgba(255,51,102,0.15)', color: '#FCA5A5', padding: '4px 8px', borderRadius: 4 }}>
              - &nbsp;fontSize: 72, padding: 12, // Defect: Typography collision detected
            </div>
            <div style={{ backgroundColor: 'rgba(16,185,129,0.15)', color: '#86EFAC', padding: '4px 8px', borderRadius: 4, marginTop: 4 }}>
              + &nbsp;fontSize: 52, padding: 24, // Fix: Optimal contrast and margin compliance
            </div>
            <div style={{ color: THEME.accentEmerald, marginTop: 12, fontWeight: 700 }}>
              ✔ Verification Passed. Re-compiling frame buffer.
            </div>
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="...automatically patching the abstract syntax tree until the composition passes inspection."
        highlightWords={['automatically', 'patching', 'abstract', 'syntax', 'tree', 'inspection.']}
      />
    </ShotContainer>
  );
};

// Shot 41: Software-Driven Media Compilation (Frames 1130-1300 / 5.7s)
export const Shot41_SoftwareDrivenMedia: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={170}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
          <div style={{ padding: '6px 20px', borderRadius: 20, backgroundColor: 'rgba(0,245,255,0.15)', border: `1px solid ${THEME.borderCyan}`, color: THEME.accentCyan, fontSize: 14, fontWeight: 800, fontFamily: 'monospace' }}>
            PARADIGM SHIFT
          </div>
          <h1 style={{ fontSize: 56, fontWeight: 900, color: '#FFFFFF', margin: 0, textAlign: 'center' }}>
            Continuous Software-Driven Media Compilation
          </h1>
          <p style={{ fontSize: 20, color: THEME.textSecondary, margin: 0 }}>
            Video production is no longer an artistic bottleneck. It is a compilation target.
          </p>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="It represents a shift from manual video production to continuous software-driven media compilation."
        highlightWords={['shift', 'from', 'manual', 'production', 'software-driven', 'compilation.']}
      />
    </ShotContainer>
  );
};

// Shot 42: Version-Controlled Software (Frames 1300-1470 / 5.7s)
export const Shot42_VersionControlledMedia: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={170}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="Git Release: REA Media Artifact" badge="VERSION CONTROLLED" width={840}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#FFFFFF', fontWeight: 700, fontSize: 18 }}>Release Tag: v4.2.0-master</span>
              <span style={{ color: THEME.accentCyan, fontFamily: 'monospace', fontWeight: 800 }}>SHA: 07a73a22...</span>
            </div>
            <div style={{ color: THEME.textSecondary, fontSize: 14 }}>
              Every cut, keyframe, sound effect, and subtitle is tracked in git. Full rollback capability.
            </div>
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="Every video is treated as version-controlled software."
        highlightWords={['video', 'treated', 'as', 'version-controlled', 'software.']}
      />
    </ShotContainer>
  );
};

// Shot 43: Infinitely Scalable (Frames 1470-1640 / 5.7s)
export const Shot43_InfinitelyScalable: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={170}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
          <div style={{ padding: '6px 20px', borderRadius: 20, backgroundColor: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.4)', color: THEME.accentEmerald, fontSize: 14, fontWeight: 800, fontFamily: 'monospace' }}>
            SCALABILITY METRIC
          </div>
          <h1 style={{ fontSize: 60, fontWeight: 900, color: '#FFFFFF', margin: 0, textAlign: 'center' }}>
            Reproducible &amp; Infinitely Scalable
          </h1>
          <div style={{ padding: '16px 36px', backgroundColor: THEME.bgCard, borderRadius: 16, border: '1px solid rgba(255,255,255,0.1)', color: THEME.accentCyan, fontSize: 24, fontWeight: 800, fontFamily: 'monospace' }}>
            1,000s OF AUTOMATED VIDEOS IN PARALLEL
          </div>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="Reproducible, automated, and infinitely scalable."
        highlightWords={['Reproducible,', 'automated,', 'infinitely', 'scalable.']}
      />
    </ShotContainer>
  );
};

// Shot 44: Code Once. Compile Everywhere. (Frames 1640-1800 / 5.3s)
export const Shot44_CodeOnceCompileEverywhere: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <h1 style={{ fontSize: 68, fontWeight: 900, color: '#FFFFFF', margin: 0, letterSpacing: '-0.02em', textAlign: 'center' }}>
            CODE ONCE.
            <br />
            <span style={{ color: THEME.accentCyan }}>COMPILE EVERYWHERE.</span>
          </h1>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="The end of manual motion design bottlenecks."
        highlightWords={['end', 'manual', 'motion', 'design', 'bottlenecks.']}
      />
    </ShotContainer>
  );
};
