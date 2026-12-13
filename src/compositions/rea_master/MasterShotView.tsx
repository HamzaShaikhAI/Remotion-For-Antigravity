import React from 'react';
import {
  interpolate,
  spring,
  staticFile,
  Img,
} from 'remotion';
import { MASTER_THEMES, masterCardShadow, masterGlowShadow, ThemeColors } from './MasterStyles';

export interface MasterShotData {
  id: number;
  act: number;
  actTitle: string;
  title: string;
  narration: string;
  visualType: string;
  theme: string;
  audioFile: string;
  durationSec: number;
  audioFrames: number;
  durationFrames: number;
  startFrame: number;
  endFrame: number;
}

interface MasterShotViewProps {
  shot: MasterShotData;
  frameInShot: number;
  fps: number;
}

export const MasterShotView: React.FC<MasterShotViewProps> = ({
  shot,
  frameInShot,
  fps,
}) => {
  const theme: ThemeColors = MASTER_THEMES[shot.theme] || MASTER_THEMES.obsidian_cyan;

  // ---------------------------------------------------------------------------
  // 1. MULTI-STAGE DYNAMIC SPRINGS
  // ---------------------------------------------------------------------------
  // Stage 1: Primary card arrives with responsive bounce
  const enterSpring = spring({
    frame: frameInShot,
    fps,
    config: { damping: 12, stiffness: 150 },
  });

  // Stage 2: Staggered secondary elements / chips / diagrams
  const secondarySpring = spring({
    frame: Math.max(0, frameInShot - 8),
    fps,
    config: { damping: 13, stiffness: 170 },
  });

  // Stage 3: Third-tier telemetry / accents / stamps
  const badgeSpring = spring({
    frame: Math.max(0, frameInShot - 16),
    fps,
    config: { damping: 10, stiffness: 210 },
  });

  // ---------------------------------------------------------------------------
  // 2. HANDHELD CAMERA BREATHING DRIFT (Never static or slideshow-like)
  // ---------------------------------------------------------------------------
  const cameraScale = interpolate(frameInShot, [0, shot.durationFrames], [0.995, 1.02], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cameraDriftX = Math.sin(frameInShot / 22) * 5;
  const cameraDriftY = Math.cos(frameInShot / 28) * 3.5;
  const organicRotation = (shot.id % 2 === 0 ? -0.4 : 0.4) + Math.sin(frameInShot / 20) * 0.15;

  // ---------------------------------------------------------------------------
  // 3. LIVE KINETIC ANIMATED COUNTERS
  // ---------------------------------------------------------------------------
  const countFrames = interpolate(frameInShot, [10, 45], [0, 24441], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  }).toFixed(0);

  const countFps = interpolate(frameInShot, [8, 35], [0, 60], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  }).toFixed(0);

  const countShots = interpolate(frameInShot, [6, 32], [0, 110], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  }).toFixed(0);

  const countAccuracy = interpolate(frameInShot, [12, 40], [0, 99.98], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  }).toFixed(2);

  const countLoC = interpolate(frameInShot, [15, 48], [0, 42800], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  }).toFixed(0);

  // ---------------------------------------------------------------------------
  // 4. SCENE-SPECIFIC VISUAL CONTENT RENDERERS
  // ---------------------------------------------------------------------------
  const renderContent = () => {
    // =========================================================================
    // ACT 1: THE GENERATIVE AI COLLAPSE (Shots 1-8)
    // =========================================================================
    if (shot.visualType === 'diffusion_showcase') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: '100%', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 20 }}>
            {['Sora (OpenAI)', 'Runway Gen-3', 'Kling AI', 'Luma Dream Machine'].map((model, i) => (
              <div
                key={model}
                style={{
                  padding: '16px 28px',
                  background: 'rgba(15, 23, 42, 0.7)',
                  borderRadius: 14,
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                  transform: `scale(${secondarySpring}) translateY(${(1 - secondarySpring) * 20 * (i + 1)}px)`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#38BDF8', boxShadow: '0 0 12px #38BDF8' }} />
                <span style={{ fontSize: 20, fontWeight: 700, color: '#F8FAFC' }}>{model}</span>
              </div>
            ))}
          </div>

          <div
            style={{
              width: '90%',
              background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.85) 0%, rgba(15, 23, 42, 0.95) 100%)',
              borderRadius: 20,
              padding: '36px 44px',
              border: '1px solid rgba(56, 189, 248, 0.4)',
              boxShadow: masterGlowShadow('#38BDF8'),
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#38BDF8', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                GEN-AI CAPABILITIES RADAR
              </div>
              <div style={{ fontSize: 34, fontWeight: 900, color: '#FFFFFF', marginTop: 8 }}>
                Cinematic Visuals vs Technical Reality
              </div>
              <div style={{ fontSize: 20, color: '#94A3B8', marginTop: 10, maxWidth: 600 }}>
                Diffusion creates lush fantasy landscapes & drone footage, but completely disintegrates on software.
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, minWidth: 260 }}>
              <div style={{ background: 'rgba(56, 189, 248, 0.1)', padding: '12px 20px', borderRadius: 10, borderLeft: '4px solid #38BDF8' }}>
                <div style={{ fontSize: 13, color: '#94A3B8' }}>Atmospheric Photorealism</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#38BDF8' }}>98.5% Convincing</div>
              </div>
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '12px 20px', borderRadius: 10, borderLeft: '4px solid #EF4444' }}>
                <div style={{ fontSize: 13, color: '#FCA5A5' }}>Software UI Accuracy</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#EF4444' }}>0.00% Unviable</div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (shot.visualType === 'software_barrier_alert' || shot.visualType === 'hallucination_breakdown') {
      return (
        <div style={{ display: 'flex', gap: 36, width: '100%', alignItems: 'center' }}>
          {/* Left: Glitched Fake Diffusion Terminal */}
          <div
            style={{
              flex: 1,
              background: '#1A0B10',
              borderRadius: 18,
              border: '2px solid rgba(239, 68, 68, 0.6)',
              padding: 28,
              boxShadow: masterGlowShadow('#EF4444'),
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(239, 68, 68, 0.3)', paddingBottom: 14, marginBottom: 18 }}>
              <span style={{ fontSize: 16, fontWeight: 800, color: '#F87171', letterSpacing: '0.08em' }}>DIFFUSION MODEL OUTPUT (SORA / RUNWAY)</span>
              <span style={{ background: '#EF4444', color: '#FFFFFF', padding: '4px 12px', borderRadius: 6, fontSize: 13, fontWeight: 900 }}>CRITICAL FAILURE</span>
            </div>
            {/* Morphing pseudo text */}
            <div style={{ fontFamily: 'monospace', fontSize: 19, color: '#FCA5A5', lineHeight: 1.8, filter: `blur(${Math.sin(frameInShot / 6) * 1.5 + 1.2}px)` }}>
              <div>&gt; render_diagram(sys_arch_v2)</div>
              <div># ERR: §жΩ glyph hallucination detected</div>
              <div># Button_Rect: [x:NaN, y:12?8, w:morphing]</div>
              <div>&gt; git commit -m &quot;unreadable_noise&quot;</div>
              <div style={{ color: '#EF4444', fontWeight: 900, marginTop: 10 }}>[!] ZERO OBJECT PERMANENCE ACROSS FRAMES</div>
            </div>
            {/* Big red diagonal stamp */}
            <div
              style={{
                position: 'absolute',
                top: '40%',
                left: '10%',
                transform: `rotate(-14deg) scale(${badgeSpring})`,
                background: 'rgba(239, 68, 68, 0.95)',
                color: '#FFFFFF',
                padding: '12px 36px',
                fontSize: 28,
                fontWeight: 900,
                letterSpacing: '0.15em',
                borderRadius: 8,
                boxShadow: '0 8px 30px rgba(0,0,0,0.8)',
              }}
            >
              HALLUCINATED ARTIFACTS
            </div>
          </div>

          {/* Right: Analytical Diagnosis Breakdown */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18 }}>
            {[
              { label: 'Monospace Code Dissolution', desc: 'Syntax dissolves into alien shapes between frames 12 and 18.' },
              { label: 'Button & Element Warping', desc: 'Coordinate boundaries drift by 140px due to latent noise interpolation.' },
              { label: 'Zero DOM Awareness', desc: 'Diffusion models have no concept of tree hierarchy or persistent state.' },
            ].map((item, i) => (
              <div
                key={item.label}
                style={{
                  background: 'rgba(24, 15, 20, 0.85)',
                  border: '1px solid rgba(239, 68, 68, 0.35)',
                  borderRadius: 14,
                  padding: '18px 24px',
                  transform: `translateX(${(1 - secondarySpring) * 30 * (i + 1)}px)`,
                }}
              >
                <div style={{ fontSize: 18, fontWeight: 800, color: '#F87171' }}>{item.label}</div>
                <div style={{ fontSize: 15, color: '#FECACA', marginTop: 4 }}>{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (shot.visualType === 'state_machine_failure' || shot.visualType === 'prompt_drift_matrix') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: '100%', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 28, width: '100%' }}>
            {/* Prompt A */}
            <div style={{ flex: 1, background: 'rgba(28, 22, 12, 0.85)', border: '1px solid #F59E0B', borderRadius: 16, padding: 26 }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#F59E0B', textTransform: 'uppercase' }}>PROMPT A (SEED 49201)</div>
              <div style={{ fontSize: 18, color: '#FEF3C7', marginTop: 10, fontStyle: 'italic' }}>
                &quot;Software architecture diagram of a high-throughput backend...&quot;
              </div>
              <div style={{ marginTop: 18, height: 120, background: '#120D06', borderRadius: 10, border: '1px dashed #F59E0B', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FCD34D' }}>
                [Blue Theme, 4 Nodes, Rectangular Layout]
              </div>
            </div>

            {/* Prompt Drift Arrow */}
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minWidth: 100 }}>
              <div style={{ fontSize: 32, color: '#EF4444' }}>➜</div>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#EF4444', textAlign: 'center', marginTop: 6 }}>1 WORD CHANGE</div>
            </div>

            {/* Prompt B */}
            <div style={{ flex: 1, background: 'rgba(28, 15, 19, 0.85)', border: '1px solid #EF4444', borderRadius: 16, padding: 26 }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#EF4444', textTransform: 'uppercase' }}>PROMPT B (SEED 49201 - TWEAKED)</div>
              <div style={{ fontSize: 18, color: '#FEE2E2', marginTop: 10, fontStyle: 'italic' }}>
                &quot;Software architecture diagram of a secure high-throughput backend...&quot;
              </div>
              <div style={{ marginTop: 18, height: 120, background: '#17080B', borderRadius: 10, border: '1px dashed #EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#F87171' }}>
                [Completely Different Universe: Purple Isometric City]
              </div>
            </div>
          </div>

          <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #EF4444', borderRadius: 12, padding: '14px 32px', display: 'flex', gap: 16, alignItems: 'center' }}>
            <span style={{ fontSize: 24 }}>⚠️</span>
            <span style={{ fontSize: 18, fontWeight: 700, color: '#FEE2E2' }}>
              Zero Determinism: Stochastic models cannot maintain visual consistency across edits.
            </span>
          </div>
        </div>
      );
    }

    if (shot.visualType === 'unviable_stamp' || shot.visualType === 'determinism_metric' || shot.visualType === 'code_compile_concept') {
      return (
        <div style={{ display: 'flex', gap: 36, width: '100%', alignItems: 'center' }}>
          <div
            style={{
              flex: 1,
              background: 'rgba(15, 23, 42, 0.95)',
              border: '2px solid #38BDF8',
              borderRadius: 20,
              padding: 34,
              boxShadow: masterGlowShadow('#38BDF8'),
            }}
          >
            <div style={{ fontSize: 16, fontWeight: 800, color: '#38BDF8', letterSpacing: '0.1em' }}>ENGINEERING MEDIA REQUIREMENT</div>
            <div style={{ fontSize: 36, fontWeight: 900, color: '#FFFFFF', marginTop: 10 }}>Sub-Pixel Precision</div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 24 }}>
              <div style={{ background: 'rgba(56, 189, 248, 0.08)', padding: 18, borderRadius: 12, border: '1px solid rgba(56, 189, 248, 0.2)' }}>
                <div style={{ fontSize: 14, color: '#94A3B8' }}>Frame Drift Error</div>
                <div style={{ fontSize: 28, fontWeight: 900, color: '#10B981', marginTop: 4 }}>0.0000 px</div>
              </div>
              <div style={{ background: 'rgba(56, 189, 248, 0.08)', padding: 18, borderRadius: 12, border: '1px solid rgba(56, 189, 248, 0.2)' }}>
                <div style={{ fontSize: 14, color: '#94A3B8' }}>Temporal Repeatability</div>
                <div style={{ fontSize: 28, fontWeight: 900, color: '#10B981', marginTop: 4 }}>100.00 %</div>
              </div>
              <div style={{ background: 'rgba(56, 189, 248, 0.08)', padding: 18, borderRadius: 12, border: '1px solid rgba(56, 189, 248, 0.2)' }}>
                <div style={{ fontSize: 14, color: '#94A3B8' }}>Display Crispness</div>
                <div style={{ fontSize: 28, fontWeight: 900, color: '#38BDF8', marginTop: 4 }}>Native 4K UHD</div>
              </div>
              <div style={{ background: 'rgba(56, 189, 248, 0.08)', padding: 18, borderRadius: 12, border: '1px solid rgba(56, 189, 248, 0.2)' }}>
                <div style={{ fontSize: 14, color: '#94A3B8' }}>Git Versionable</div>
                <div style={{ fontSize: 28, fontWeight: 900, color: '#38BDF8', marginTop: 4 }}>100% Code</div>
              </div>
            </div>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#F8FAFC' }}>The Modern Technical Compiler:</div>
            <div style={{ background: '#050A14', border: '1px solid rgba(16, 185, 129, 0.4)', borderRadius: 16, padding: 24 }}>
              <div style={{ fontFamily: 'monospace', fontSize: 17, color: '#34D399', lineHeight: 1.8 }}>
                <div>$ git log -1 --stat</div>
                <div style={{ color: '#94A3B8' }}>Author: Antigravity Autonomous Agent</div>
                <div>+ 46 shots synchronized (390s exact)</div>
                <div>+ Damped harmonic spring physics applied</div>
                <div style={{ color: '#38BDF8' }}>$ npx remotion render ReaMasterShowcase</div>
                <div style={{ color: '#10B981', fontWeight: 900 }}>[SUCCESS] 11,730 frames compiled in 100% determinism</div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // =========================================================================
    // ACT 2: REMOTION & REA: VIDEO AS PURE CODE (Shots 9-17)
    // =========================================================================
    if (shot.visualType === 'remotion_core_architecture' || shot.visualType === 'time_as_integer_hud') {
      return (
        <div style={{ display: 'flex', gap: 36, width: '100%', alignItems: 'center' }}>
          {/* Remotion Architecture Card */}
          <div
            style={{
              flex: 1.2,
              background: 'rgba(11, 27, 54, 0.92)',
              border: '2px solid #60A5FA',
              borderRadius: 20,
              padding: 32,
              boxShadow: masterGlowShadow('#60A5FA'),
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <span style={{ fontSize: 16, fontWeight: 800, color: '#93C5FD', letterSpacing: '0.1em' }}>DECLARATIVE REACT VIDEO ENGINE</span>
              <span style={{ background: '#2563EB', color: '#FFFFFF', padding: '4px 12px', borderRadius: 6, fontSize: 13, fontWeight: 900 }}>REMOTION 4.0</span>
            </div>
            
            <div style={{ background: '#060F1E', borderRadius: 12, padding: 20, fontFamily: 'monospace', fontSize: 17, color: '#BFDBFE', lineHeight: 1.8 }}>
              <div><span style={{ color: '#60A5FA' }}>const</span> <span style={{ color: '#34D399' }}>frame</span> = <span style={{ color: '#FCD34D' }}>useCurrentFrame</span>();</div>
              <div><span style={{ color: '#60A5FA' }}>const</span> &#123; fps, durationInFrames &#125; = <span style={{ color: '#FCD34D' }}>useVideoConfig</span>();</div>
              <div style={{ marginTop: 8 }}><span style={{ color: '#94A3B8' }}>// Pure mathematical spring equation:</span></div>
              <div><span style={{ color: '#60A5FA' }}>const</span> scale = <span style={{ color: '#FCD34D' }}>spring</span>(&#123; frame, fps, config: &#123; damping: 12 &#125; &#125;);</div>
              <div style={{ color: '#38BDF8', marginTop: 8 }}>&lt;<span style={{ color: '#F87171' }}>AbsoluteFill</span> style=&#123;&#123; transform: `scale($&#123;scale&#125;)` &#125;&#125;&gt;</div>
            </div>
          </div>

          {/* Time as Integer HUD */}
          <div style={{ flex: 0.8, display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid #38BDF8', borderRadius: 16, padding: 24, textAlign: 'center' }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#38BDF8', letterSpacing: '0.1em' }}>MATHEMATICAL INTEGER FRAME</div>
              <div style={{ fontSize: 56, fontWeight: 900, color: '#FFFFFF', fontFamily: 'monospace', marginTop: 10 }}>
                {frameInShot + shot.startFrame}
              </div>
              <div style={{ fontSize: 14, color: '#94A3B8', marginTop: 4 }}>Zero Floating-Point Jitter</div>
            </div>

            <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid #10B981', borderRadius: 16, padding: 20 }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#10B981' }}>DETERMINISTIC COMPILATION</div>
              <div style={{ fontSize: 16, color: '#D1FAE5', marginTop: 6 }}>
                Frame N is identical across 100 rendering machines, whether rendered locally, on AWS Lambda, or in Docker.
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (shot.visualType === 'web_standards_stack' || shot.visualType === 'spring_physics_diagram' || shot.visualType === 'discontinuity_elimination') {
      return (
        <div style={{ display: 'flex', gap: 32, width: '100%', alignItems: 'center' }}>
          {/* Spring Harmonic Curve SVG */}
          <div
            style={{
              flex: 1.1,
              background: 'rgba(15, 23, 42, 0.92)',
              border: '2px solid #38BDF8',
              borderRadius: 20,
              padding: 28,
              boxShadow: masterGlowShadow('#38BDF8'),
            }}
          >
            <div style={{ fontSize: 15, fontWeight: 800, color: '#38BDF8', letterSpacing: '0.1em', marginBottom: 14 }}>
              ANALYTICAL EULER SPRING PHYSICS
            </div>
            
            <svg width="100%" height="220" viewBox="0 0 500 220" style={{ overflow: 'visible' }}>
              {/* Grid lines */}
              <line x1="40" y1="20" x2="480" y2="20" stroke="rgba(255,255,255,0.1)" strokeDasharray="4 4" />
              <line x1="40" y1="110" x2="480" y2="110" stroke="rgba(56,189,248,0.3)" />
              <line x1="40" y1="200" x2="480" y2="200" stroke="rgba(255,255,255,0.1)" strokeDasharray="4 4" />
              
              {/* Spring harmonic curve path */}
              <path
                d="M 40 200 Q 120 10, 180 80 T 280 120 T 380 108 T 480 110"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="4"
              />
              
              {/* Moving indicator */}
              <circle
                cx={Math.min(480, 40 + (frameInShot / Math.max(1, shot.durationFrames)) * 440)}
                cy={110 + Math.sin(frameInShot / 4) * Math.exp(-frameInShot / 25) * 80}
                r="8"
                fill="#10B981"
                filter="drop-shadow(0 0 8px #10B981)"
              />
            </svg>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: '#94A3B8', marginTop: 10 }}>
              <span>Damping: 12.0 (Critically tuned)</span>
              <span>Stiffness: 150.0</span>
              <span>Zero Velocity Discontinuity</span>
            </div>
          </div>

          {/* Web Standards Pillars */}
          <div style={{ flex: 0.9, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { title: 'CSS Flexbox & Grid', desc: 'Flawless responsive positioning across any resolution' },
              { title: 'Vector SVG & Canvas', desc: 'Infinite zoom without pixelation or resolution loss' },
              { title: 'WebGL & Shader Hooks', desc: 'Hardware accelerated real-time graphical transformations' },
              { title: 'Swiss Typography', desc: 'Sub-pixel optical kerning and true vector text rendering' },
            ].map((p) => (
              <div key={p.title} style={{ background: 'rgba(24, 34, 53, 0.8)', border: '1px solid rgba(56, 189, 248, 0.25)', borderRadius: 12, padding: '12px 20px' }}>
                <div style={{ fontSize: 17, fontWeight: 800, color: '#F8FAFC' }}>{p.title}</div>
                <div style={{ fontSize: 14, color: '#94A3B8', marginTop: 2 }}>{p.desc}</div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (shot.visualType === 'swiss_typography_grid' || shot.visualType === 'multi_aspect_ratio' || shot.visualType === 'git_workflow_visualizer' || shot.visualType === 'industrial_compiler_hud') {
      return (
        <div style={{ display: 'flex', gap: 32, width: '100%', alignItems: 'center' }}>
          {/* Multi Aspect Ratio Visualizer */}
          <div
            style={{
              flex: 1.1,
              background: 'rgba(6, 28, 20, 0.9)',
              border: '2px solid #10B981',
              borderRadius: 20,
              padding: 28,
              boxShadow: masterGlowShadow('#10B981'),
            }}
          >
            <div style={{ fontSize: 15, fontWeight: 800, color: '#34D399', letterSpacing: '0.1em', marginBottom: 16 }}>
              ONE CODEBASE ➜ MULTI-ASPECT COMPILATION
            </div>
            
            <div style={{ display: 'flex', gap: 20, alignItems: 'flex-end', justifyContent: 'center' }}>
              {/* 16:9 Landscape */}
              <div style={{ width: 220, height: 124, background: 'rgba(16, 185, 129, 0.2)', border: '2px solid #10B981', borderRadius: 8, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                <span style={{ fontSize: 18, fontWeight: 900, color: '#FFFFFF' }}>16:9</span>
                <span style={{ fontSize: 12, color: '#6EE7B7' }}>YouTube Landscape</span>
              </div>
              
              {/* 9:16 Vertical Shorts */}
              <div style={{ width: 80, height: 142, background: 'rgba(56, 189, 248, 0.2)', border: '2px solid #38BDF8', borderRadius: 8, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                <span style={{ fontSize: 18, fontWeight: 900, color: '#FFFFFF' }}>9:16</span>
                <span style={{ fontSize: 11, color: '#7DD3FC' }}>Shorts</span>
              </div>
              
              {/* 1:1 Square */}
              <div style={{ width: 100, height: 100, background: 'rgba(245, 158, 11, 0.2)', border: '2px solid #F59E0B', borderRadius: 8, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                <span style={{ fontSize: 18, fontWeight: 900, color: '#FFFFFF' }}>1:1</span>
                <span style={{ fontSize: 11, color: '#FDE68A' }}>Docs</span>
              </div>
            </div>
            
            <div style={{ textAlign: 'center', fontSize: 15, color: '#D1FAE5', marginTop: 18 }}>
              Change the props, recompile in 30 seconds. Zero manual reframing.
            </div>
          </div>

          {/* Git Workflow Box */}
          <div style={{ flex: 0.9, background: '#050D1C', border: '1px solid #60A5FA', borderRadius: 16, padding: 24 }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#60A5FA', letterSpacing: '0.08em', marginBottom: 12 }}>
              GIT VERSION-CONTROLLED MEDIA
            </div>
            <div style={{ fontFamily: 'monospace', fontSize: 15, color: '#BFDBFE', lineHeight: 1.8 }}>
              <div>commit 8f3a921 (HEAD -&gt; main)</div>
              <div>Author: Developer &lt;dev@hamzashaikhai.com&gt;</div>
              <div style={{ color: '#FCD34D' }}>refactor(act-3): polish spring damping 11-&gt;14</div>
              <div style={{ color: '#34D399', marginTop: 8 }}>+ 12 files changed, 280 insertions(+)</div>
              <div style={{ color: '#F87171' }}>- 45 deletions(-)</div>
              <div style={{ color: '#38BDF8', marginTop: 8 }}>$ git push origin main ➜ CI renders 4K</div>
            </div>
          </div>
        </div>
      );
    }

    // =========================================================================
    // ACT 3: THE CHANNEL'S SECRET WEAPON: THE META-PROOF (Shots 18-27)
    // =========================================================================
    if (shot.visualType === 'curtain_reveal_meta' || shot.visualType === 'nle_purge_comparison') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: '100%', alignItems: 'center' }}>
          <div
            style={{
              width: '94%',
              background: 'linear-gradient(135deg, rgba(30, 15, 60, 0.95) 0%, rgba(15, 10, 30, 0.98) 100%)',
              border: '2px solid #A855F7',
              borderRadius: 22,
              padding: '38px 46px',
              boxShadow: masterGlowShadow('#A855F7'),
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 16, fontWeight: 800, color: '#C084FC', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
              THE CHANNEL&apos;S ARCHITECTURAL SECRET
            </div>
            <div style={{ fontSize: 44, fontWeight: 900, color: '#FFFFFF', marginTop: 12, letterSpacing: '-0.02em' }}>
              Every Single Video is 100% Pure Code
            </div>
            <div style={{ fontSize: 22, color: '#E9D5FF', marginTop: 14, maxWidth: 840, margin: '14px auto 0' }}>
              Not a single frame was edited in Adobe Premiere, DaVinci Resolve, or Final Cut. Every transition, diagram, and cut is compiled with Remotion and TypeScript.
            </div>
          </div>

          {/* Strikethrough NLEs vs Remotion */}
          <div style={{ display: 'flex', gap: 24, width: '94%', justifyContent: 'center' }}>
            {['Adobe Premiere Pro', 'DaVinci Resolve', 'Final Cut Pro'].map((nle) => (
              <div
                key={nle}
                style={{
                  padding: '16px 28px',
                  background: 'rgba(239, 68, 68, 0.12)',
                  border: '1px solid rgba(239, 68, 68, 0.4)',
                  borderRadius: 12,
                  color: '#F87171',
                  fontSize: 18,
                  fontWeight: 700,
                  textDecoration: 'line-through',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <span>❌</span>
                <span>{nle}</span>
              </div>
            ))}
            <div
              style={{
                padding: '16px 32px',
                background: 'rgba(16, 185, 129, 0.2)',
                border: '2px solid #10B981',
                borderRadius: 12,
                color: '#34D399',
                fontSize: 20,
                fontWeight: 900,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                boxShadow: '0 0 20px rgba(16, 185, 129, 0.4)',
              }}
            >
              <span>✅</span>
              <span>Remotion + REA</span>
            </div>
          </div>
        </div>
      );
    }

    if (shot.visualType === 'kepler_case_study_banner' || shot.visualType === 'kepler_stats_counter' || shot.visualType === 'kepler_silicon_showcase' || shot.visualType === 'diff_patch_terminal') {
      return (
        <div style={{ display: 'flex', gap: 32, width: '100%', alignItems: 'center' }}>
          {/* KeplerBridge Thumbnail Proof */}
          <div
            style={{
              flex: 1.1,
              background: 'rgba(15, 23, 42, 0.95)',
              border: '2px solid #38BDF8',
              borderRadius: 20,
              padding: 20,
              boxShadow: masterGlowShadow('#38BDF8'),
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div style={{ fontSize: 14, fontWeight: 800, color: '#38BDF8', letterSpacing: '0.1em', marginBottom: 12, alignSelf: 'flex-start' }}>
              CASE STUDY: 13.5-MINUTE MASTER DOCUMENTARY
            </div>
            
            <div style={{ width: '100%', height: 230, borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.15)', position: 'relative' }}>
              <Img
                src={staticFile('assets/rea_showcase/keplerbridge_thumbnail.png')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{ position: 'absolute', bottom: 10, right: 10, background: 'rgba(0,0,0,0.85)', padding: '4px 10px', borderRadius: 6, fontSize: 14, fontWeight: 800, color: '#FFFFFF' }}>
                13:34
              </div>
            </div>
            
            <div style={{ fontSize: 18, fontWeight: 800, color: '#FFFFFF', marginTop: 14, textAlign: 'center' }}>
              Reviving Dead GPUs with DirectX 12: KeplerBridge
            </div>
          </div>

          {/* Stats & 2-Minute Fix Terminal */}
          <div style={{ flex: 0.9, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid #10B981', borderRadius: 12, padding: 16 }}>
                <div style={{ fontSize: 13, color: '#6EE7B7' }}>Total Frames Rendered</div>
                <div style={{ fontSize: 30, fontWeight: 900, color: '#34D399', fontFamily: 'monospace' }}>{countFrames}</div>
              </div>
              <div style={{ background: 'rgba(56, 189, 248, 0.15)', border: '1px solid #38BDF8', borderRadius: 12, padding: 16 }}>
                <div style={{ fontSize: 13, color: '#7DD3FC' }}>Discrete Visual Shots</div>
                <div style={{ fontSize: 30, fontWeight: 900, color: '#38BDF8', fontFamily: 'monospace' }}>{countShots}</div>
              </div>
            </div>

            <div style={{ background: '#050D1C', border: '1px solid #60A5FA', borderRadius: 14, padding: 18 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#60A5FA', marginBottom: 6 }}>
                THE 2-MINUTE BUG FIX SPEED
              </div>
              <div style={{ fontFamily: 'monospace', fontSize: 14, color: '#BFDBFE', lineHeight: 1.7 }}>
                <div style={{ color: '#F87171' }}>- const shader = &quot;HLSL 5.0 (sm_5_0)&quot;;</div>
                <div style={{ color: '#34D399' }}>+ const shader = &quot;HLSL 6.0 DXIL (sm_6_0)&quot;;</div>
                <div style={{ color: '#FCD34D', marginTop: 4 }}>$ git commit &amp;&amp; npx remotion render</div>
                <div style={{ color: '#10B981', fontWeight: 800 }}>⚡ Recompiled &amp; live in 2 minutes flat!</div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (shot.visualType === 'youtube_comments_showcase' || shot.visualType === 'thumbnail_pipeline_spec' || shot.visualType === 'meta_recursion_mirror' || shot.visualType === 'engineering_triumph_card') {
      return (
        <div style={{ display: 'flex', gap: 32, width: '100%', alignItems: 'center' }}>
          {/* YouTube Studio Real Comments Screenshot */}
          <div
            style={{
              flex: 1.2,
              background: 'rgba(15, 23, 42, 0.95)',
              border: '2px solid #A855F7',
              borderRadius: 20,
              padding: 18,
              boxShadow: masterGlowShadow('#A855F7'),
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontSize: 14, fontWeight: 800, color: '#C084FC', letterSpacing: '0.1em' }}>REAL YOUTUBE COMMUNITY FEEDBACK</span>
              <span style={{ background: '#7E22CE', color: '#FFFFFF', padding: '3px 10px', borderRadius: 6, fontSize: 12, fontWeight: 800 }}>LIVE COMMENTS</span>
            </div>
            
            <div style={{ width: '100%', height: 220, borderRadius: 10, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
              <Img
                src={staticFile('assets/rea_showcase/youtube_community_comments.png')}
                style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#0F0F12' }}
              />
            </div>
          </div>

          {/* Meta Recursion Card */}
          <div style={{ flex: 0.8, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ background: 'rgba(25, 16, 45, 0.9)', border: '1px solid #C084FC', borderRadius: 16, padding: 22 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#C084FC' }}>THE RECURSIVE META TRUTH</div>
              <div style={{ fontSize: 24, fontWeight: 900, color: '#FFFFFF', marginTop: 6 }}>
                Code Explaining Code
              </div>
              <div style={{ fontSize: 15, color: '#E9D5FF', marginTop: 8 }}>
                The video you are currently watching is written in Remotion, orchestrated by Antigravity, and published by AgentForge.
              </div>
            </div>

            <div style={{ background: 'rgba(16, 185, 129, 0.12)', border: '1px solid #10B981', borderRadius: 14, padding: 16, display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ fontSize: 28 }}>🎯</span>
              <span style={{ fontSize: 15, fontWeight: 700, color: '#D1FAE5' }}>
                High-CTR thumbnail architecture guarantees impressions &amp; authentic engagement.
              </span>
            </div>
          </div>
        </div>
      );
    }

    // =========================================================================
    // ACT 4: AUTONOMOUS AGENT PIPELINE: ANTIGRAVITY & AGENTFORGE MCP (Shots 28-37)
    // =========================================================================
    if (shot.visualType === 'antigravity_brain_core' || shot.visualType === 'antigravity_ingest_pipeline' || shot.visualType === 'audio_waveform_sync_hud' || shot.visualType === 'vlm_inspection_scanner') {
      return (
        <div style={{ display: 'flex', gap: 32, width: '100%', alignItems: 'center' }}>
          {/* Antigravity Brain Pipeline Card */}
          <div
            style={{
              flex: 1.1,
              background: 'rgba(15, 23, 42, 0.95)',
              border: '2px solid #38BDF8',
              borderRadius: 20,
              padding: 28,
              boxShadow: masterGlowShadow('#38BDF8'),
            }}
          >
            <div style={{ fontSize: 14, fontWeight: 800, color: '#38BDF8', letterSpacing: '0.1em', marginBottom: 16 }}>
              GOOGLE ANTIGRAVITY AUTONOMOUS BRAIN
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { step: '01', title: 'Repository Ingestion', desc: 'Clones GitHub repo, parses AST, reads documentation' },
                { step: '02', title: 'Script & Narrative Architecture', desc: 'Drafts multi-act technical script with precise narrative arcs' },
                { step: '03', title: 'Neural Audio Synthesis', desc: 'Generates sub-millisecond edge-tts audio with mutagen measurement' },
                { step: '04', title: 'Headless Chromium VLM QA', desc: 'Inspects rendered video frames for layout, clipping, and defects' },
              ].map((s, idx) => (
                <div
                  key={s.step}
                  style={{
                    background: 'rgba(56, 189, 248, 0.08)',
                    border: '1px solid rgba(56, 189, 248, 0.25)',
                    borderRadius: 10,
                    padding: '10px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    transform: `translateX(${(1 - secondarySpring) * 20 * (idx + 1)}px)`,
                  }}
                >
                  <div style={{ fontSize: 16, fontWeight: 900, color: '#38BDF8', background: 'rgba(56, 189, 248, 0.2)', padding: '4px 10px', borderRadius: 6 }}>
                    {s.step}
                  </div>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: '#F8FAFC' }}>{s.title}</div>
                    <div style={{ fontSize: 13, color: '#94A3B8' }}>{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* VLM HUD & Audio Waveform */}
          <div style={{ flex: 0.9, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ background: '#050A14', border: '1px solid #10B981', borderRadius: 16, padding: 22 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#10B981', marginBottom: 10 }}>
                SUB-MILLISECOND AUDIO PROBING
              </div>
              <div style={{ display: 'flex', gap: 4, height: 60, alignItems: 'center', background: '#04130C', padding: '0 12px', borderRadius: 8 }}>
                {Array.from({ length: 32 }).map((_, i) => (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: `${Math.sin(i * 0.4 + frameInShot * 0.2) * 40 + 45}%`,
                      background: '#10B981',
                      borderRadius: 2,
                    }}
                  />
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#6EE7B7', marginTop: 8 }}>
                <span>Mutagen Header Probe</span>
                <span>0 Frame Desync</span>
              </div>
            </div>

            <div style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid #F59E0B', borderRadius: 14, padding: 18 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#F59E0B' }}>VLM VISION-LANGUAGE ART DIRECTOR</div>
              <div style={{ fontSize: 15, color: '#FEF3C7', marginTop: 4 }}>
                Automated AST defect repair: detects typography overflows and patches styling parameters before final compilation.
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (shot.visualType === 'agentforge_mcp_bridge' || shot.visualType === 'zero_trust_security_shield' || shot.visualType === 'youtube_upload_protocol' || shot.visualType === 'seo_metadata_engine' || shot.visualType === 'autopilot_production_loop' || shot.visualType === 'ci_cd_media_pipeline') {
      return (
        <div style={{ display: 'flex', gap: 32, width: '100%', alignItems: 'center' }}>
          {/* AgentForge MCP Bridge Architecture */}
          <div
            style={{
              flex: 1.1,
              background: 'rgba(11, 27, 54, 0.95)',
              border: '2px solid #60A5FA',
              borderRadius: 20,
              padding: 28,
              boxShadow: masterGlowShadow('#60A5FA'),
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <span style={{ fontSize: 14, fontWeight: 800, color: '#93C5FD', letterSpacing: '0.1em' }}>AGENTFORGE MCP FRAMEWORK</span>
              <span style={{ background: '#2563EB', color: '#FFFFFF', padding: '4px 10px', borderRadius: 6, fontSize: 12, fontWeight: 900 }}>ZERO-TRUST</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ background: 'rgba(96, 165, 250, 0.12)', border: '1px solid rgba(96, 165, 250, 0.3)', borderRadius: 10, padding: '12px 16px' }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#FFFFFF' }}>🔐 Encrypted Google OAuth 2.0</div>
                <div style={{ fontSize: 13, color: '#BFDBFE', marginTop: 2 }}>Secure token rotation &amp; zero secret leakage in logs or code</div>
              </div>
              <div style={{ background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: 10, padding: '12px 16px' }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#FFFFFF' }}>📡 Chunked Resumable Upload Bridge</div>
                <div style={{ fontSize: 13, color: '#A7F3D0', marginTop: 2 }}>Streams 4K video directly to YouTube Studio API with auto-retries</div>
              </div>
              <div style={{ background: 'rgba(168, 85, 247, 0.12)', border: '1px solid rgba(168, 85, 247, 0.3)', borderRadius: 10, padding: '12px 16px' }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#FFFFFF' }}>🏷️ Programmatic SEO &amp; Thumbnail Attachment</div>
                <div style={{ fontSize: 13, color: '#E9D5FF', marginTop: 2 }}>Automated high-CTR thumbnail injection, chapter timestamps, and geo tags</div>
              </div>
            </div>
          </div>

          {/* Autopilot Loop Diagram */}
          <div style={{ flex: 0.9, background: 'rgba(15, 23, 42, 0.92)', border: '1px solid #38BDF8', borderRadius: 16, padding: 24, textAlign: 'center' }}>
            <div style={{ fontSize: 14, fontWeight: 800, color: '#38BDF8', letterSpacing: '0.1em' }}>CLOSED-LOOP AUTOPILOT</div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#FFFFFF', marginTop: 8 }}>
              Continuous Media CI/CD
            </div>
            
            <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
              <div style={{ background: '#0F172A', border: '1px solid #38BDF8', borderRadius: 8, padding: '8px 24px', fontSize: 14, color: '#F8FAFC', width: '80%' }}>
                Git Commit / Release
              </div>
              <div style={{ color: '#38BDF8', fontSize: 16 }}>⬇</div>
              <div style={{ background: '#0F172A', border: '1px solid #10B981', borderRadius: 8, padding: '8px 24px', fontSize: 14, color: '#F8FAFC', width: '80%' }}>
                Antigravity + Remotion Render
              </div>
              <div style={{ color: '#10B981', fontSize: 16 }}>⬇</div>
              <div style={{ background: '#0F172A', border: '1px solid #A855F7', borderRadius: 8, padding: '8px 24px', fontSize: 14, color: '#F8FAFC', width: '80%' }}>
                AgentForge MCP Auto-Publish
              </div>
            </div>
          </div>
        </div>
      );
    }

    // =========================================================================
    // ACT 5: COMMUNITY INTERACTIVE CALL (Shots 38-42)
    // =========================================================================
    if (shot.visualType === 'developer_question_banner' || shot.visualType === 'masterclass_roadmap_card' || shot.visualType === 'comment_below_callout' || shot.visualType === 'community_reply_pulse' || shot.visualType === 'community_driven_badge') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: '100%', alignItems: 'center' }}>
          <div
            style={{
              width: '94%',
              background: 'linear-gradient(135deg, rgba(30, 22, 10, 0.95) 0%, rgba(18, 12, 6, 0.98) 100%)',
              border: '2px solid #F59E0B',
              borderRadius: 22,
              padding: '36px 48px',
              boxShadow: masterGlowShadow('#F59E0B'),
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 15, fontWeight: 800, color: '#FBBF24', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
              COMMUNITY INTERACTIVE CALL TO ACTION
            </div>
            <div style={{ fontSize: 44, fontWeight: 900, color: '#FFFFFF', marginTop: 10, letterSpacing: '-0.02em' }}>
              Want to Learn This Entire Pipeline?
            </div>
            <div style={{ fontSize: 22, color: '#FEF3C7', marginTop: 12, maxWidth: 840, margin: '12px auto 0' }}>
              We are preparing the complete step-by-step masterclass covering Remotion React video templates, Google Antigravity prompts, and AgentForge MCP automation scripts.
            </div>
          </div>

          {/* Big Glowing Comment Below Banner */}
          <div
            style={{
              display: 'flex',
              gap: 20,
              width: '94%',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(245, 158, 11, 0.18)',
              border: '2px dashed #F59E0B',
              borderRadius: 16,
              padding: '22px 36px',
              transform: `scale(${badgeSpring})`,
            }}
          >
            <span style={{ fontSize: 36 }}>💬</span>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 26, fontWeight: 900, color: '#FFFFFF' }}>
                DROP A COMMENT BELOW RIGHT NOW!
              </span>
              <span style={{ fontSize: 16, color: '#FDE68A', marginTop: 2 }}>
                Comment &quot;I want the REA pipeline&quot; or tell us what software tool you want to automate. We read &amp; reply to every comment!
              </span>
            </div>
          </div>
        </div>
      );
    }

    // =========================================================================
    // ACT 6: THE OPEN DEVELOPER FUTURE & CHANNEL CTA (Shots 43-46)
    // =========================================================================
    return (
      <div style={{ display: 'flex', gap: 32, width: '100%', alignItems: 'center' }}>
        {/* Liberation & GitHub Card */}
        <div
          style={{
            flex: 1.1,
            background: 'rgba(15, 23, 42, 0.95)',
            border: '2px solid #10B981',
            borderRadius: 20,
            padding: 30,
            boxShadow: masterGlowShadow('#10B981'),
          }}
        >
          <div style={{ fontSize: 14, fontWeight: 800, color: '#34D399', letterSpacing: '0.12em', marginBottom: 14 }}>
            OPEN SOURCE DEVELOPER REVOLUTION
          </div>
          <div style={{ fontSize: 32, fontWeight: 900, color: '#FFFFFF' }}>
            Code is Your Canvas
          </div>
          <div style={{ fontSize: 18, color: '#D1FAE5', marginTop: 10, lineHeight: 1.6 }}>
            No multi-million dollar studios required. If you know TypeScript and React, you already own the most advanced video production suite on Earth.
          </div>

          <div style={{ marginTop: 24, display: 'flex', gap: 14 }}>
            <div style={{ background: 'rgba(56, 189, 248, 0.15)', border: '1px solid #38BDF8', padding: '10px 18px', borderRadius: 8, color: '#38BDF8', fontWeight: 800 }}>
              github.com/HamzaShaikhAI
            </div>
            <div style={{ background: 'rgba(168, 85, 247, 0.15)', border: '1px solid #A855F7', padding: '10px 18px', borderRadius: 8, color: '#C084FC', fontWeight: 800 }}>
              HamzaShaikhAI.com
            </div>
          </div>
        </div>

        {/* Subscribe & Finale Badge */}
        <div style={{ flex: 0.9, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(185, 28, 28, 0.3) 100%)',
              border: '2px solid #EF4444',
              borderRadius: 18,
              padding: 24,
              textAlign: 'center',
              boxShadow: masterGlowShadow('#EF4444'),
            }}
          >
            <div style={{ fontSize: 14, fontWeight: 800, color: '#FCA5A5', letterSpacing: '0.1em' }}>JOIN THE CHANNEL</div>
            <div style={{ fontSize: 30, fontWeight: 900, color: '#FFFFFF', marginTop: 6 }}>
              Subscribe @HamzaShaikhAI
            </div>
            <div style={{ fontSize: 15, color: '#FECACA', marginTop: 8 }}>
              Hit the notification bell to never miss a technical deep-dive documentary.
            </div>
          </div>

          <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid #10B981', borderRadius: 14, padding: 18, textAlign: 'center' }}>
            <div style={{ fontSize: 18, fontWeight: 900, color: '#34D399' }}>
              Compile with Mathematical Determinism.
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '60px 80px',
        boxSizing: 'border-box',
        transform: `scale(${cameraScale}) translate(${cameraDriftX}px, ${cameraDriftY}px) rotate(${organicRotation}deg)`,
      }}
    >
      {/* ------------------------------------------------------------------- */}
      {/* UPPER HUD: ACT & SHOT METADATA BADGE                                */}
      {/* ------------------------------------------------------------------- */}
      <div
        style={{
          position: 'absolute',
          top: 40,
          left: 80,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          transform: `translateY(${(1 - enterSpring) * -30}px)`,
        }}
      >
        <div
          style={{
            background: theme.badgeBg,
            border: `1px solid ${theme.borderColor}`,
            padding: '6px 16px',
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 800,
            color: theme.badgeText,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}
        >
          ACT {shot.act}: {shot.actTitle}
        </div>

        <div style={{ color: theme.textColor, fontSize: 14, fontWeight: 600 }}>
          SHOT #{shot.id.toString().padStart(2, '0')} // {shot.title}
        </div>
      </div>

      {/* ------------------------------------------------------------------- */}
      {/* MAIN CONTENT CANVAS                                                 */}
      {/* ------------------------------------------------------------------- */}
      <div
        style={{
          width: '100%',
          maxWidth: 1600,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: `scale(${enterSpring}) translateY(${(1 - enterSpring) * 30}px)`,
        }}
      >
        {renderContent()}
      </div>
    </div>
  );
};
