import React from 'react';
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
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
// ACT 1: THE GENERATIVE AI CRISIS & THE DETERMINISTIC ALTERNATIVE (SHOTS 1-11)
// Duration: 1800 Frames (60.0s @ 30fps) | 11 Distinct Phrase-Matched Shots
// =============================================================================

// Shot 1: AI Video Generation Models (Frames 0-160 / 5.3s)
export const Shot01_AiOverview: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterScale = spring({
    frame,
    fps,
    config: { mass: 0.6, damping: 15, stiffness: 120 },
  });

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 32,
            transform: `scale(${enterScale})`,
          }}
        >
          <div
            style={{
              padding: '6px 18px',
              borderRadius: 20,
              backgroundColor: 'rgba(0, 245, 255, 0.1)',
              border: `1px solid ${THEME.borderCyan}`,
              color: THEME.accentCyan,
              fontSize: 14,
              fontWeight: 800,
              letterSpacing: '0.1em',
              fontFamily: 'monospace',
            }}
          >
            INDUSTRY ANALYSIS 2026
          </div>
          <h1
            style={{
              fontSize: 54,
              fontWeight: 900,
              color: '#FFFFFF',
              letterSpacing: '-0.02em',
              textAlign: 'center',
              margin: 0,
            }}
          >
            The Generative AI Video Landscape
          </h1>
          <div style={{ display: 'flex', gap: 24, marginTop: 12 }}>
            {['OpenAI Sora', 'Runway Gen-3', 'Kling AI', 'Luma Dream Machine'].map((model, idx) => (
              <div
                key={idx}
                style={{
                  padding: '16px 28px',
                  backgroundColor: 'rgba(15, 23, 42, 0.8)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: 16,
                  color: '#F8FAFC',
                  fontSize: 18,
                  fontWeight: 700,
                  boxShadow: '0 10px 25px rgba(0,0,0,0.4)',
                }}
              >
                {model}
              </div>
            ))}
          </div>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="Look at modern generative AI video today."
        highlightWords={['modern', 'generative', 'AI', 'video']}
      />
    </ShotContainer>
  );
};

// Shot 2: Breathtaking Cinematic Worlds (Frames 160-320 / 5.3s)
export const Shot02_CinematicWorlds: React.FC = () => {
  const frame = useCurrentFrame();

  const kenBurns = interpolate(frame, [0, 160], [1.0, 1.08]);

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ overflow: 'hidden' }}>
        <Img
          src={staticFile('cyberpunk/night_market.jpg')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${kenBurns})`,
            filter: 'brightness(0.7) contrast(1.15)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at 50% 50%, transparent 40%, rgba(5,7,17,0.85) 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 140,
            left: 120,
            backgroundColor: 'rgba(5, 7, 17, 0.8)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            padding: '12px 24px',
            borderRadius: 12,
            color: '#FFFFFF',
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: '0.04em',
          }}
        >
          CINEMATIC DIFFUSION: VISUALLY STUNNING
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="Tools like Sora, Runway, and Kling can produce breathtaking cinematic worlds."
        highlightWords={['Sora,', 'Runway,', 'Kling', 'breathtaking', 'cinematic']}
      />
    </ShotContainer>
  );
};

// Shot 3: Software Product Demo Request (Frames 320-480 / 5.3s)
export const Shot03_ProductDemoRequest: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardY = spring({
    frame,
    fps,
    config: { mass: 0.7, damping: 14, stiffness: 130 },
  });
  const translateY = interpolate(cardY, [0, 1], [40, 0]);

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ transform: `translateY(${translateY}px)` }}>
          <TechCard title="CloudControl Enterprise Dashboard Demo" badge="SaaS UI" width={960}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 20 }}>
              <div style={{ padding: 16, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.08)' }}>
                <span style={{ fontSize: 12, color: THEME.textMuted }}>ACTIVE CLUSTERS</span>
                <div style={{ fontSize: 28, fontWeight: 800, color: THEME.accentCyan, marginTop: 4 }}>1,420</div>
              </div>
              <div style={{ padding: 16, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.08)' }}>
                <span style={{ fontSize: 12, color: THEME.textMuted }}>REQUEST LATENCY</span>
                <div style={{ fontSize: 28, fontWeight: 800, color: THEME.accentEmerald, marginTop: 4 }}>12.4ms</div>
              </div>
              <div style={{ padding: 16, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.08)' }}>
                <span style={{ fontSize: 12, color: THEME.textMuted }}>SYSTEM ERROR RATE</span>
                <div style={{ fontSize: 28, fontWeight: 800, color: THEME.accentRose, marginTop: 4 }}>0.001%</div>
              </div>
            </div>
            <div style={{ height: 140, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: THEME.textSecondary, fontSize: 16, fontFamily: 'monospace' }}>
                // Live Analytics Telemetry Stream Active
              </span>
            </div>
          </TechCard>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="But try asking them to generate a software product demo..."
        highlightWords={['software', 'product', 'demo...']}
      />
    </ShotContainer>
  );
};

// Shot 4: Terminal & Architecture Diagram (Frames 480-640 / 5.3s)
export const Shot04_TerminalAndDiagram: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { mass: 0.6, damping: 14, stiffness: 140 } });

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', gap: 32, maxWidth: 1400, opacity: enter }}>
          {/* Terminal */}
          <TechCard title="bash - zsh - 80x24" badge="LIVE TERMINAL" width={640}>
            <div style={{ fontFamily: 'monospace', fontSize: 14, lineHeight: 1.8, color: '#A7F3D0' }}>
              <div style={{ color: THEME.accentCyan }}>$ agy compile --architecture distributed --target wasm</div>
              <div style={{ color: THEME.textMuted }}>[info] Resolving dependency graph across 84 microservices...</div>
              <div style={{ color: THEME.accentEmerald }}>✔ Graph resolved in 42ms. Zero circular dependencies.</div>
              <div style={{ color: '#FCD34D' }}>[warn] Enforcing frame-accurate synchronization lock...</div>
              <div style={{ color: '#FFFFFF' }}>➜ Ready for deterministic rendering at 60 FPS.</div>
            </div>
          </TechCard>
          {/* Architecture Diagram */}
          <TechCard title="System Topology Diagram" badge="ARCHITECTURE" width={640}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div style={{ padding: '12px 20px', borderRadius: 10, backgroundColor: 'rgba(0,245,255,0.15)', border: '1px solid rgba(0,245,255,0.4)', color: THEME.accentCyan, fontWeight: 700 }}>
                  Agent Orchestrator
                </div>
                <div style={{ padding: '12px 20px', borderRadius: 10, backgroundColor: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.4)', color: THEME.accentEmerald, fontWeight: 700 }}>
                  Compiler Core
                </div>
              </div>
              <div style={{ height: 2, backgroundColor: 'rgba(255,255,255,0.2)', position: 'relative' }}>
                <div style={{ position: 'absolute', top: -4, left: '50%', width: 10, height: 10, borderRadius: '50%', backgroundColor: THEME.accentCyan }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <div style={{ padding: '12px 28px', borderRadius: 10, backgroundColor: 'rgba(168,85,247,0.15)', border: '1px solid rgba(168,85,247,0.4)', color: THEME.accentPurple, fontWeight: 700 }}>
                  Deterministic Video Canvas (1920x1080)
                </div>
              </div>
            </div>
          </TechCard>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="...a live terminal workflow, or a complex system architecture diagram."
        highlightWords={['live', 'terminal', 'workflow,', 'system', 'architecture']}
      />
    </ShotContainer>
  );
};

// Shot 5: They Fall Apart (Red Emergency Alert) (Frames 640-800 / 5.3s)
export const Shot05_DiffusionCollapse: React.FC = () => {
  const frame = useCurrentFrame();
  const strobe = Math.sin(frame * 0.4) > 0 ? 0.35 : 0.15;

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: `rgba(255, 51, 102, ${strobe})`,
        }}
      >
        <div
          style={{
            border: `2px solid ${THEME.accentRose}`,
            backgroundColor: 'rgba(5, 7, 17, 0.95)',
            borderRadius: 24,
            padding: '48px 64px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
            boxShadow: '0 0 60px rgba(255, 51, 102, 0.4)',
          }}
        >
          <div
            style={{
              padding: '6px 20px',
              borderRadius: 20,
              backgroundColor: 'rgba(255, 51, 102, 0.2)',
              color: THEME.accentRose,
              fontSize: 14,
              fontWeight: 900,
              letterSpacing: '0.12em',
              fontFamily: 'monospace',
            }}
          >
            CRITICAL FAILURE DETECTED
          </div>
          <h1 style={{ fontSize: 64, fontWeight: 900, color: '#FFFFFF', margin: 0, letterSpacing: '0.04em' }}>
            THEY FALL APART.
          </h1>
          <p style={{ fontSize: 20, color: THEME.textSecondary, margin: 0, fontFamily: 'monospace' }}>
            Diffusion Models Cannot Guarantee Deterministic Frame Topology
          </p>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar phrase="They fall apart." highlightWords={['They', 'fall', 'apart.']} />
    </ShotContainer>
  );
};

// Shot 6: Text Jitters & Code Hallucination (Frames 800-960 / 5.3s)
export const Shot06_HallucinationBreakdown: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', gap: 32, maxWidth: 1300 }}>
          <div
            style={{
              flex: 1,
              backgroundColor: 'rgba(15, 23, 42, 0.85)',
              border: '1px solid rgba(255, 51, 102, 0.4)',
              borderRadius: 16,
              padding: 28,
            }}
          >
            <div style={{ color: THEME.accentRose, fontSize: 14, fontWeight: 800, fontFamily: 'monospace', marginBottom: 12 }}>
              ⚠ TEXT & UI JITTER
            </div>
            <div style={{ fontSize: 32, fontWeight: 700, color: '#F87171', letterSpacing: '0.1em', filter: 'blur(1.5px)' }}>
              F̶l̶u̶i̶d̶ M̶o̶t̶i̶o̶n̶ E̶r̶r̶o̶r̶
            </div>
            <div style={{ marginTop: 16, fontSize: 14, color: THEME.textMuted }}>
              Sub-pixel coordinates drift continuously between diffusion frames.
            </div>
          </div>
          <div
            style={{
              flex: 1,
              backgroundColor: 'rgba(15, 23, 42, 0.85)',
              border: '1px solid rgba(255, 51, 102, 0.4)',
              borderRadius: 16,
              padding: 28,
            }}
          >
            <div style={{ color: THEME.accentRose, fontSize: 14, fontWeight: 800, fontFamily: 'monospace', marginBottom: 12 }}>
              ⚠ CODE HALLUCINATION
            </div>
            <div style={{ fontFamily: 'monospace', fontSize: 18, color: '#FCA5A5', lineHeight: 1.6 }}>
              const render = (gibberish_tensor) =&gt; &#123;
              <br />
              &nbsp;&nbsp;??!@#$ hallucinated_state();
              <br />
              &#125;;
            </div>
            <div style={{ marginTop: 16, fontSize: 14, color: THEME.textMuted }}>
              Zero semantic understanding of code syntax or compiler rules.
            </div>
          </div>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="Text jitters, user interfaces warp into illegible soup, and code becomes pure hallucination."
        highlightWords={['Text', 'jitters,', 'interfaces', 'warp', 'code', 'hallucination.']}
      />
    </ShotContainer>
  );
};

// Shot 7: Absolute Pixel Precision Requirement (Frames 960-1130 / 5.7s)
export const Shot07_PixelPrecision: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { mass: 0.5, damping: 14, stiffness: 140 } });

  return (
    <ShotContainer durationInFrames={170}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 24,
            opacity: enter,
          }}
        >
          <div
            style={{
              padding: '6px 20px',
              borderRadius: 20,
              backgroundColor: 'rgba(16, 185, 129, 0.15)',
              border: '1px solid rgba(16, 185, 129, 0.4)',
              color: THEME.accentEmerald,
              fontSize: 14,
              fontWeight: 800,
              fontFamily: 'monospace',
            }}
          >
            ENGINEERING SPECIFICATION
          </div>
          <h1 style={{ fontSize: 56, fontWeight: 900, color: '#FFFFFF', margin: 0, textAlign: 'center' }}>
            Absolute Pixel Precision Required
          </h1>
          <div style={{ display: 'flex', gap: 24, marginTop: 12 }}>
            <div style={{ padding: '20px 32px', backgroundColor: THEME.bgCard, borderRadius: 16, border: '1px solid rgba(255,255,255,0.1)', textAlign: 'center' }}>
              <div style={{ fontSize: 32, fontWeight: 900, color: THEME.accentCyan }}>1920 × 1080</div>
              <div style={{ fontSize: 13, color: THEME.textMuted, marginTop: 4 }}>EXACT FHD RESOLUTION</div>
            </div>
            <div style={{ padding: '20px 32px', backgroundColor: THEME.bgCard, borderRadius: 16, border: '1px solid rgba(255,255,255,0.1)', textAlign: 'center' }}>
              <div style={{ fontSize: 32, fontWeight: 900, color: THEME.accentEmerald }}>0.000 px</div>
              <div style={{ fontSize: 13, color: THEME.textMuted, marginTop: 4 }}>SUB-PIXEL JITTER TOLERANCE</div>
            </div>
          </div>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="Software engineering demands absolute pixel precision..."
        highlightWords={['Software', 'engineering', 'absolute', 'pixel', 'precision...']}
      />
    </ShotContainer>
  );
};

// Shot 8: Frame-Level Determinism (Frames 1130-1300 / 5.7s)
export const Shot08_FrameDeterminism: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={170}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="Deterministic Execution Runtime" badge="100% REPRODUCIBLE" width={840}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12 }}>
              <span style={{ color: THEME.textSecondary, fontSize: 16 }}>Target Output Framerate</span>
              <span style={{ color: THEME.accentCyan, fontSize: 22, fontWeight: 800, fontFamily: 'monospace' }}>60.0000 FPS</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12 }}>
              <span style={{ color: THEME.textSecondary, fontSize: 16 }}>Frame Repeatability Hash</span>
              <span style={{ color: THEME.accentEmerald, fontSize: 16, fontWeight: 700, fontFamily: 'monospace' }}>SHA-256: 07a73a2223a463cb...</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12 }}>
              <span style={{ color: THEME.textSecondary, fontSize: 16 }}>Hallucination Metric</span>
              <span style={{ color: THEME.accentEmerald, fontSize: 22, fontWeight: 900, fontFamily: 'monospace' }}>0.0000%</span>
            </div>
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="...frame-level determinism, and zero hallucination."
        highlightWords={['frame-level', 'determinism,', 'zero', 'hallucination.']}
      />
    </ShotContainer>
  );
};

// Shot 9: REA Solution Reveal (Frames 1300-1470 / 5.7s)
export const Shot09_ReaReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({ frame, fps, config: { mass: 0.8, damping: 14, stiffness: 120 } });

  return (
    <ShotContainer durationInFrames={170}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 24,
            transform: `scale(${scale})`,
          }}
        >
          <Img
            src={staticFile('assets/brand/official_hs_logo.png')}
            style={{ width: 120, height: 120, borderRadius: '50%', boxShadow: '0 0 50px rgba(0,245,255,0.6)' }}
          />
          <div
            style={{
              padding: '6px 20px',
              borderRadius: 20,
              backgroundColor: 'rgba(0, 245, 255, 0.2)',
              border: '1px solid rgba(0, 245, 255, 0.5)',
              color: THEME.accentCyan,
              fontSize: 16,
              fontWeight: 800,
              letterSpacing: '0.12em',
              fontFamily: 'monospace',
            }}
          >
            THE SOLUTION
          </div>
          <h1 style={{ fontSize: 52, fontWeight: 900, color: '#FFFFFF', margin: 0, textAlign: 'center' }}>
            Remotion Engine for Antigravity (REA)
          </h1>
          <p style={{ fontSize: 20, color: THEME.textSecondary, margin: 0, fontFamily: 'system-ui, sans-serif' }}>
            Autonomous Programmatic Video Compilation for Google Antigravity
          </p>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="That fundamental breakdown is why we built Remotion Engine for Antigravity, or REA."
        highlightWords={['Remotion', 'Engine', 'for', 'Antigravity,', 'REA.']}
      />
    </ShotContainer>
  );
};

// Shot 10: Programmable Video Compiler (Frames 1470-1640 / 5.7s)
export const Shot10_VideoCompiler: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={170}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="Programmable Video Compiler Architecture" badge="COMPILER PIPELINE" width={1000}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 0' }}>
            <div style={{ padding: '16px 24px', backgroundColor: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.4)', borderRadius: 12, textAlign: 'center' }}>
              <div style={{ color: THEME.accentBlue, fontWeight: 800, fontSize: 18 }}>React &amp; JSX</div>
              <div style={{ color: THEME.textMuted, fontSize: 12, marginTop: 4 }}>Declarative UI</div>
            </div>
            <span style={{ fontSize: 28, color: THEME.accentCyan }}>➔</span>
            <div style={{ padding: '16px 24px', backgroundColor: 'rgba(168,85,247,0.15)', border: '1px solid rgba(168,85,247,0.4)', borderRadius: 12, textAlign: 'center' }}>
              <div style={{ color: THEME.accentPurple, fontWeight: 800, fontSize: 18 }}>CSS &amp; Canvas</div>
              <div style={{ color: THEME.textMuted, fontSize: 12, marginTop: 4 }}>Web Standards</div>
            </div>
            <span style={{ fontSize: 28, color: THEME.accentCyan }}>➔</span>
            <div style={{ padding: '16px 24px', backgroundColor: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.4)', borderRadius: 12, textAlign: 'center' }}>
              <div style={{ color: THEME.accentEmerald, fontWeight: 800, fontSize: 18 }}>Chromium Headless</div>
              <div style={{ color: THEME.textMuted, fontSize: 12, marginTop: 4 }}>Frame Evaluator</div>
            </div>
            <span style={{ fontSize: 28, color: THEME.accentCyan }}>➔</span>
            <div style={{ padding: '16px 24px', backgroundColor: 'rgba(0,245,255,0.15)', border: '1px solid rgba(0,245,255,0.4)', borderRadius: 12, textAlign: 'center' }}>
              <div style={{ color: THEME.accentCyan, fontWeight: 800, fontSize: 18 }}>FFmpeg Stream</div>
              <div style={{ color: THEME.textMuted, fontSize: 12, marginTop: 4 }}>4K 60FPS Master</div>
            </div>
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="Instead of guessing pixels with diffusion models, REA treats React, CSS, and modern web standards as a programmable video compiler."
        highlightWords={['React,', 'CSS,', 'programmable', 'video', 'compiler.']}
      />
    </ShotContainer>
  );
};

// Shot 11: Real Code & Mathematical Physics (Frames 1640-1800 / 5.3s)
export const Shot11_RealCodePhysics: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="ReaPhysicsEngine.tsx" badge="TYPESCRIPT" width={880}>
          <div style={{ fontFamily: 'monospace', fontSize: 16, lineHeight: 1.8, color: '#E2E8F0' }}>
            <span style={{ color: THEME.accentPurple }}>export const</span>{' '}
            <span style={{ color: THEME.accentCyan }}>calculateDeterministicSpring</span> = (
            <br />
            &nbsp;&nbsp;frame: <span style={{ color: THEME.accentEmerald }}>number</span>,
            <br />
            &nbsp;&nbsp;config: &#123; mass: <span style={{ color: THEME.accentAmber }}>1.0</span>, damping:{' '}
            <span style={{ color: THEME.accentAmber }}>14</span>, stiffness:{' '}
            <span style={{ color: THEME.accentAmber }}>120</span> &#125;
            <br />
            ): <span style={{ color: THEME.accentEmerald }}>SpringOutput</span> =&gt; &#123;
            <br />
            &nbsp;&nbsp;<span style={{ color: THEME.textMuted }}>// Closed-form analytical second-order solution</span>
            <br />
            &nbsp;&nbsp;<span style={{ color: THEME.accentPurple }}>return</span> solveDifferentialMotion(frame, config);
            <br />
            &#125;;
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="Every single element on screen is backed by real code, mathematical physics, and deterministic execution."
        highlightWords={['real', 'code,', 'mathematical', 'physics,', 'deterministic', 'execution.']}
      />
    </ShotContainer>
  );
};
