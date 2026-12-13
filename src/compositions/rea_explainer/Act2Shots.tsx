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
// ACT 2: FRAME-BASED TIMELINE & ANALYTICAL PHYSICS (SHOTS 12-22)
// Duration: 1800 Frames (60.0s @ 30fps) | 11 Distinct Phrase-Matched Shots
// =============================================================================

// Shot 12: Frame-Based Timeline Abstraction (Frames 0-160 / 5.3s)
export const Shot12_TimelineAbstraction: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="Remotion Timeline Orchestration" badge="MULTI-TRACK ENGINE" width={1000}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {['Track 1: Neural Voiceover (Audio)', 'Track 2: Motion Graphics & HUD (React JSX)', 'Track 3: High-Res Video B-Roll (FFmpeg)', 'Track 4: Procedural SFX & Lyria Score (WAV)'].map((track, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '12px 18px',
                  backgroundColor: 'rgba(255, 255, 255, 0.03)',
                  borderRadius: 10,
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                }}
              >
                <span style={{ width: 300, fontSize: 14, color: THEME.textSecondary, fontFamily: 'monospace' }}>
                  {track}
                </span>
                <div style={{ flex: 1, height: 16, backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 8, position: 'relative', overflow: 'hidden' }}>
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      bottom: 0,
                      left: `${(idx * 20) % 50}%`,
                      width: '45%',
                      backgroundColor: idx === 0 ? THEME.accentCyan : idx === 1 ? THEME.accentEmerald : idx === 2 ? THEME.accentPurple : THEME.accentAmber,
                      opacity: 0.7,
                      borderRadius: 6,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="At the heart of REA is Remotion’s frame-based timeline abstraction."
        highlightWords={['Remotion’s', 'frame-based', 'timeline', 'abstraction.']}
      />
    </ShotContainer>
  );
};

// Shot 13: Traditional NLE Keyframe Trap (Frames 160-320 / 5.3s)
export const Shot13_NleLimitation: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', gap: 32, maxWidth: 1200 }}>
          <div style={{ flex: 1, backgroundColor: 'rgba(255, 51, 102, 0.1)', border: '1px solid rgba(255, 51, 102, 0.4)', borderRadius: 20, padding: 32 }}>
            <div style={{ color: THEME.accentRose, fontSize: 14, fontWeight: 800, fontFamily: 'monospace' }}>
              TRADITIONAL NLE EDITORS (AFTER EFFECTS / PREMIERE)
            </div>
            <h2 style={{ fontSize: 32, fontWeight: 800, color: '#FFFFFF', margin: '16px 0' }}>
              Trapped in Keyframe Hell
            </h2>
            <ul style={{ color: THEME.textSecondary, fontSize: 16, lineHeight: 2, paddingLeft: 20 }}>
              <li>Arbitrary Bezier handles with manual adjustment</li>
              <li>Fragile timing breakdowns on duration changes</li>
              <li>Zero programmatic programmability or automation</li>
            </ul>
          </div>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="Traditional video editors trap you inside arbitrary keyframe timelines."
        highlightWords={['Traditional', 'video', 'editors', 'trap', 'keyframe', 'timelines.']}
      />
    </ShotContainer>
  );
};

// Shot 14: Time is an Integer (Current Frame) (Frames 320-480 / 5.3s)
export const Shot14_TimeAsInteger: React.FC = () => {
  const frame = useCurrentFrame();
  const simulatedFrame = 1800 + frame * 3;

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
          <div
            style={{
              padding: '8px 24px',
              backgroundColor: 'rgba(0, 245, 255, 0.15)',
              border: `1px solid ${THEME.borderCyan}`,
              borderRadius: 30,
              color: THEME.accentCyan,
              fontFamily: 'monospace',
              fontSize: 24,
              fontWeight: 800,
            }}
          >
            const frame = useCurrentFrame();
          </div>
          <div style={{ fontSize: 96, fontWeight: 900, color: '#FFFFFF', fontFamily: 'monospace', letterSpacing: '0.04em' }}>
            {String(simulatedFrame).padStart(5, '0')}
          </div>
          <div style={{ fontSize: 20, color: THEME.textSecondary, fontFamily: 'monospace' }}>
            INTEGER TIMELINE: ZERO ROUNDING DRIFT
          </div>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="But inside React, time is simply an integer: the current frame."
        highlightWords={['inside', 'React,', 'time', 'is', 'simply', 'an', 'integer:']}
      />
    </ShotContainer>
  );
};

// Shot 15: Analytical Physics vs Linear Tweens (Frames 480-640 / 5.3s)
export const Shot15_AnalyticalPhysics: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="Motion Curve Comparison" badge="PHYSICS ENGINE" width={900}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, padding: '16px 0' }}>
            <div style={{ padding: 20, backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 14, border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ color: THEME.accentRose, fontSize: 13, fontWeight: 800, fontFamily: 'monospace' }}>
                LINEAR TWEEN (ROBOTIC)
              </div>
              <div style={{ fontSize: 22, fontWeight: 700, color: '#FFFFFF', margin: '8px 0' }}>
                Velocity Jumps: ∞
              </div>
              <div style={{ fontSize: 14, color: THEME.textMuted }}>
                Unnatural robotic feel. Discontinuous acceleration at boundaries.
              </div>
            </div>
            <div style={{ padding: 20, backgroundColor: 'rgba(0,245,255,0.05)', borderRadius: 14, border: `1px solid ${THEME.borderCyan}` }}>
              <div style={{ color: THEME.accentCyan, fontSize: 13, fontWeight: 800, fontFamily: 'monospace' }}>
                ANALYTICAL SPRING (REA)
              </div>
              <div style={{ fontSize: 22, fontWeight: 700, color: '#FFFFFF', margin: '8px 0' }}>
                F = -kx - cv
              </div>
              <div style={{ fontSize: 14, color: THEME.textSecondary }}>
                Continuous second-order differential equation. Zero velocity jump.
              </div>
            </div>
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="With Remotion, animations are governed by real analytical physics rather than linear tweens."
        highlightWords={['analytical', 'physics', 'rather', 'than', 'linear', 'tweens.']}
      />
    </ShotContainer>
  );
};

// Shot 16: Dampening, Stiffness, and Mass (Frames 640-800 / 5.3s)
export const Shot16_SpringEquations: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="Spring Physics Parameters" badge="SECOND-ORDER ODE" width={860}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              { label: 'MASS (Inertia Weight)', value: '1.0 kg', color: THEME.accentCyan },
              { label: 'STIFFNESS (Spring Tension)', value: '120.0 N/m', color: THEME.accentEmerald },
              { label: 'DAMPING (Frictional Decay)', value: '14.0 Ns/m', color: THEME.accentPurple },
            ].map((param, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12 }}>
                <span style={{ color: THEME.textSecondary, fontSize: 15, fontWeight: 600 }}>{param.label}</span>
                <span style={{ color: param.color, fontSize: 20, fontWeight: 800, fontFamily: 'monospace' }}>{param.value}</span>
              </div>
            ))}
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="Using dampening, stiffness, and mass, spring equations calculate smooth, organic motion..."
        highlightWords={['dampening,', 'stiffness,', 'mass,', 'spring', 'equations', 'organic']}
      />
    </ShotContainer>
  );
};

// Shot 17: Zero Velocity Discontinuity (Frames 800-960 / 5.3s)
export const Shot17_ZeroDiscontinuity: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
          <div style={{ padding: '6px 20px', borderRadius: 20, backgroundColor: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.4)', color: THEME.accentEmerald, fontSize: 14, fontWeight: 800, fontFamily: 'monospace' }}>
            KINEMATIC AUDIT
          </div>
          <h1 style={{ fontSize: 60, fontWeight: 900, color: '#FFFFFF', margin: 0, textAlign: 'center' }}>
            Zero Velocity Discontinuity
          </h1>
          <div style={{ padding: '16px 36px', backgroundColor: THEME.bgCard, borderRadius: 16, border: '1px solid rgba(255,255,255,0.1)', color: THEME.accentEmerald, fontSize: 24, fontWeight: 800, fontFamily: 'monospace' }}>
            dv/dt IS CONTINUOUS: ZERO FRAME STUTTER
          </div>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="...with zero velocity discontinuity."
        highlightWords={['zero', 'velocity', 'discontinuity.']}
      />
    </ShotContainer>
  );
};

// Shot 18: Interface Element Spring Pop (Frames 960-1130 / 5.7s)
export const Shot18_ElementSpringPop: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({ frame, fps, config: { mass: 0.8, damping: 12, stiffness: 150 } });

  return (
    <ShotContainer durationInFrames={170}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ transform: `scale(${pop})` }}>
          <TechCard title="ModalDialog.tsx" badge="ORGANIC SPRING" width={740}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#FFFFFF' }}>Deployment Successful</div>
              <p style={{ color: THEME.textSecondary, fontSize: 16, margin: 0 }}>
                Motion curve computed deterministically via second-order differential equation.
              </p>
            </div>
          </TechCard>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="When an interface element pops onto the canvas, it follows second-order differential equations..."
        highlightWords={['pops', 'onto', 'second-order', 'differential', 'equations...']}
      />
    </ShotContainer>
  );
};

// Shot 19: Safe Zone Boundaries (Frames 1130-1300 / 5.7s)
export const Shot19_SafeZones: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={170}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 1500, height: 750, border: '2px dashed rgba(0,245,255,0.5)', borderRadius: 24, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ position: 'absolute', top: 20, left: 30, color: THEME.accentCyan, fontSize: 14, fontWeight: 800, fontFamily: 'monospace' }}>
            ACTION SAFE ZONE (93% MARGIN)
          </div>
          <div style={{ width: 1300, height: 600, border: '2px dashed rgba(16,185,129,0.5)', borderRadius: 16, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ position: 'absolute', top: 20, left: 30, color: THEME.accentEmerald, fontSize: 14, fontWeight: 800, fontFamily: 'monospace' }}>
              TITLE SAFE ZONE (90% MARGIN)
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#FFFFFF' }}>
              GUARANTEED ZERO CLIPPING
            </div>
          </div>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="...that never overshoot or clip outside safe zones."
        highlightWords={['never', 'overshoot', 'clip', 'outside', 'safe', 'zones.']}
      />
    </ShotContainer>
  );
};

// Shot 20: Swiss-Style Typographic Tokens (Frames 1300-1470 / 5.7s)
export const Shot20_SwissTypography: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={170}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="Swiss Typographic Design Tokens" badge="MODULAR SCALE" width={920}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { size: 'Display 64px', label: 'Primary Screen Heading', tracking: '-0.03em' },
              { size: 'H1 44px', label: 'Section Topic Anchor', tracking: '-0.02em' },
              { size: 'Body 20px', label: 'Standard Descriptive Text', tracking: '0.00em' },
              { size: 'Mono 14px', label: 'Code & Telemetry Labels', tracking: '+0.08em' },
            ].map((tok, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 10 }}>
                <span style={{ fontSize: 18, fontWeight: 800, color: THEME.accentCyan, fontFamily: 'monospace' }}>{tok.size}</span>
                <span style={{ fontSize: 15, color: '#FFFFFF' }}>{tok.label}</span>
                <span style={{ fontSize: 13, color: THEME.textMuted, fontFamily: 'monospace' }}>{tok.tracking}</span>
              </div>
            ))}
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="By combining responsive container layouts with Swiss-style typographic tokens..."
        highlightWords={['responsive', 'container', 'Swiss-style', 'typographic', 'tokens...']}
      />
    </ShotContainer>
  );
};

// Shot 21: Responsive Multi-Device Viewports (Frames 1470-1640 / 5.7s)
export const Shot21_MultiDeviceResponsive: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={170}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          {/* Desktop 16:9 */}
          <div style={{ width: 440, height: 260, backgroundColor: THEME.bgCard, border: '2px solid rgba(0,245,255,0.4)', borderRadius: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
            <span style={{ color: THEME.accentCyan, fontWeight: 800, fontSize: 16 }}>16:9 Desktop (1920x1080)</span>
            <span style={{ color: THEME.textMuted, fontSize: 13, marginTop: 4 }}>Full Widescreen Presentation</span>
          </div>
          {/* Tablet 1:1 */}
          <div style={{ width: 280, height: 280, backgroundColor: THEME.bgCard, border: '2px solid rgba(16,185,129,0.4)', borderRadius: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
            <span style={{ color: THEME.accentEmerald, fontWeight: 800, fontSize: 16 }}>1:1 Tablet (1080x1080)</span>
            <span style={{ color: THEME.textMuted, fontSize: 13, marginTop: 4 }}>Square Feed Grid</span>
          </div>
          {/* Mobile 9:16 */}
          <div style={{ width: 170, height: 320, backgroundColor: THEME.bgCard, border: '2px solid rgba(168,85,247,0.4)', borderRadius: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
            <span style={{ color: THEME.accentPurple, fontWeight: 800, fontSize: 14 }}>9:16 Mobile</span>
            <span style={{ color: THEME.textMuted, fontSize: 12, marginTop: 4 }}>YouTube Shorts</span>
          </div>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="...every animation maintains structural integrity across widescreen monitors, tablets, and vertical mobile viewports simultaneously."
        highlightWords={['structural', 'integrity', 'widescreen', 'tablets,', 'vertical', 'mobile', 'simultaneously.']}
      />
    </ShotContainer>
  );
};

// Shot 22: Declarative Adaptability (Frames 1640-1800 / 5.3s)
export const Shot22_DeclarativeAdaptability: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="AdaptiveLayout.tsx" badge="RESPONSIVE VIEWPORT" width={840}>
          <div style={{ fontFamily: 'monospace', fontSize: 16, lineHeight: 1.8, color: '#E2E8F0' }}>
            <span style={{ color: THEME.accentPurple }}>const</span> &#123; width, height &#125; ={' '}
            <span style={{ color: THEME.accentCyan }}>useVideoConfig</span>();
            <br />
            <span style={{ color: THEME.accentPurple }}>const</span> isVertical = height &gt; width;
            <br />
            <span style={{ color: THEME.accentPurple }}>return</span> (
            <br />
            &nbsp;&nbsp;&lt;<span style={{ color: THEME.accentEmerald }}>LayoutGrid</span> columns=&#123;isVertical ?{' '}
            <span style={{ color: THEME.accentAmber }}>1</span> :{' '}
            <span style={{ color: THEME.accentAmber }}>3</span>&#125; gap=&#123;
            <span style={{ color: THEME.accentAmber }}>24</span>&#125;&gt;
            <br />
            &nbsp;&nbsp;&nbsp;&nbsp;&lt;<span style={{ color: THEME.accentCyan }}>ResponsiveCards</span> /&gt;
            <br />
            &nbsp;&nbsp;&lt;/<span style={{ color: THEME.accentEmerald }}>LayoutGrid</span>&gt;
            <br />
            );
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="A single declarative TypeScript component adapts to any aspect ratio."
        highlightWords={['declarative', 'TypeScript', 'component', 'adapts', 'aspect', 'ratio.']}
      />
    </ShotContainer>
  );
};
