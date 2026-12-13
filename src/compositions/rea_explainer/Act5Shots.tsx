import React from 'react';
import {
  AbsoluteFill,
  Img,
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
// ACT 5: BENCHMARKS, OPEN SOURCE & GRAND FINALE OUTRO (SHOTS 45-55)
// Duration: 1800 Frames (60.0s @ 30fps) | 11 Distinct Phrase-Matched Shots
// =============================================================================

// Shot 45: High-Performance Production Workloads (Frames 0-160 / 5.3s)
export const Shot45_ProductionWorkloads: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="Production Hardware Performance Dashboard" badge="60 FPS ACCELERATED" width={960}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            <div style={{ padding: 18, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12, textAlign: 'center' }}>
              <span style={{ fontSize: 13, color: THEME.textMuted }}>CPU UTILIZATION</span>
              <div style={{ fontSize: 28, fontWeight: 900, color: THEME.accentCyan, marginTop: 6 }}>16 CORES</div>
              <span style={{ fontSize: 11, color: THEME.accentEmerald }}>BALANCED MULTI-THREAD</span>
            </div>
            <div style={{ padding: 18, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12, textAlign: 'center' }}>
              <span style={{ fontSize: 13, color: THEME.textMuted }}>GPU NVENC PIPELINE</span>
              <div style={{ fontSize: 28, fontWeight: 900, color: THEME.accentEmerald, marginTop: 6 }}>HARDWARE</div>
              <span style={{ fontSize: 11, color: THEME.accentEmerald }}>ZERO BUFFER STALL</span>
            </div>
            <div style={{ padding: 18, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12, textAlign: 'center' }}>
              <span style={{ fontSize: 13, color: THEME.textMuted }}>MEMORY ENVELOPE</span>
              <div style={{ fontSize: 28, fontWeight: 900, color: THEME.accentPurple, marginTop: 6 }}>&lt; 2.4 GB</div>
              <span style={{ fontSize: 11, color: THEME.accentPurple }}>ZERO OOM LEAKS</span>
            </div>
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="The entire REA ecosystem is built for high-performance production workloads."
        highlightWords={['entire', 'REA', 'ecosystem', 'high-performance', 'production', 'workloads.']}
      />
    </ShotContainer>
  );
};

// Shot 46: Memory-Safe Chunked Multi-Act Rendering (Frames 160-320 / 5.3s)
export const Shot46_ChunkedRendering: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="Memory-Safe Chunked Multi-Act Rendering" badge="ZERO MEMORY LEAK" width={980}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 0' }}>
            {['Act 1 (0-60s)', 'Act 2 (60-120s)', 'Act 3 (120-180s)', 'Act 4 (180-240s)', 'Act 5 (240-300s)'].map((act, idx) => (
              <div
                key={idx}
                style={{
                  padding: '14px 18px',
                  backgroundColor: 'rgba(0,245,255,0.1)',
                  border: `1px solid ${THEME.borderCyan}`,
                  borderRadius: 10,
                  textAlign: 'center',
                }}
              >
                <div style={{ color: THEME.accentCyan, fontWeight: 800, fontSize: 14 }}>{act}</div>
                <div style={{ color: THEME.accentEmerald, fontSize: 12, marginTop: 4 }}>Chunk {idx + 1} Done</div>
              </div>
            ))}
          </div>
          <div style={{ padding: 12, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 8, textAlign: 'center', color: THEME.textSecondary, fontSize: 14 }}>
            Piped into Bundled FFmpeg Concat Demuxer for Seamless Lossless Assembly
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="Using memory-safe chunked multi-act rendering and bundled FFmpeg pipelines..."
        highlightWords={['memory-safe', 'chunked', 'multi-act', 'rendering', 'FFmpeg', 'pipelines...']}
      />
    </ShotContainer>
  );
};

// Shot 47: 60 FPS in Minutes Benchmark (Frames 320-480 / 5.3s)
export const Shot47_SpeedBenchmark: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
          <div style={{ padding: '6px 20px', borderRadius: 20, backgroundColor: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.4)', color: THEME.accentEmerald, fontSize: 14, fontWeight: 800, fontFamily: 'monospace' }}>
            PERFORMANCE BENCHMARK
          </div>
          <h1 style={{ fontSize: 56, fontWeight: 900, color: '#FFFFFF', margin: 0, textAlign: 'center' }}>
            Complex 60 FPS Rendered in Minutes
          </h1>
          <div style={{ padding: '16px 36px', backgroundColor: THEME.bgCard, borderRadius: 16, border: '1px solid rgba(255,255,255,0.1)', color: THEME.accentEmerald, fontSize: 24, fontWeight: 800, fontFamily: 'monospace' }}>
            12.4× REAL-TIME RENDER SPEED (+4,100% OVER TRADITIONAL NLE)
          </div>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="...REA renders complex 60-frame-per-second compositions in minutes..."
        highlightWords={['renders', 'complex', '60-frame-per-second', 'compositions', 'minutes...']}
      />
    </ShotContainer>
  );
};

// Shot 48: EBU R128 Loudness Standards (Frames 480-640 / 5.3s)
export const Shot48_EbuR128Standard: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="EBU R128 Official Audio Certification" badge="BROADCAST STANDARD" width={860}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 20px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 10 }}>
              <span style={{ color: '#FFFFFF', fontWeight: 600 }}>YouTube Loudness Normalization</span>
              <span style={{ color: THEME.accentEmerald, fontWeight: 800, fontFamily: 'monospace' }}>0.0 dB (No Penalty Ducking)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 20px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 10 }}>
              <span style={{ color: '#FFFFFF', fontWeight: 600 }}>Integrated LUFS Compliance</span>
              <span style={{ color: THEME.accentCyan, fontWeight: 800, fontFamily: 'monospace' }}>-14.0 LUFS Target</span>
            </div>
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="...normalized to international EBU R128 loudness standards."
        highlightWords={['normalized', 'international', 'EBU', 'R128', 'loudness', 'standards.']}
      />
    </ShotContainer>
  );
};

// Shot 49: REA Command Line (Frames 640-800 / 5.3s)
export const Shot49_CliInit: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="Terminal - npx rea" badge="INSTANT SETUP" width={900}>
          <div style={{ fontFamily: 'monospace', fontSize: 16, lineHeight: 1.8, color: '#A7F3D0' }}>
            <div style={{ color: THEME.accentCyan }}>$ npm create rea-app@latest my-cinematic-doc</div>
            <div style={{ color: THEME.textMuted }}>✔ Initializing Remotion 4.0 runtime...</div>
            <div style={{ color: THEME.textMuted }}>✔ Linking procedural audio DSP synthesis engine...</div>
            <div style={{ color: THEME.accentEmerald }}>✔ Scaffolding 5-act modular documentary architecture!</div>
            <div style={{ color: '#FFFFFF', marginTop: 8 }}>➜ Project ready in 1.2s. Type `npm run dev` to launch preview.</div>
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="You can initialize projects instantly with the REA command line..."
        highlightWords={['initialize', 'projects', 'instantly', 'REA', 'command', 'line...']}
      />
    </ShotContainer>
  );
};

// Shot 50: Motion Components & Telemetry (Frames 800-960 / 5.3s)
export const Shot50_ComponentsAndTelemetry: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', gap: 32, maxWidth: 1200 }}>
          <TechCard title="Custom Motion Component Library" badge="60+ MODULES" width={560}>
            <div style={{ fontSize: 15, color: THEME.textSecondary, lineHeight: 1.8 }}>
              • Kinetic Typographic Titlers<br />
              • Multi-Device 3D Viewports<br />
              • Procedural Sound Generators<br />
              • Sci-Fi HUD Watermark Overlays
            </div>
          </TechCard>
          <TechCard title="Real-Time System Telemetry" badge="LIVE METRICS" width={560}>
            <div style={{ fontSize: 15, color: THEME.textSecondary, lineHeight: 1.8 }}>
              • Frame Render Time: 12ms/frame<br />
              • Audio Phase Coherence: 99.8%<br />
              • Sub-Pixel Precision: Zero Jitter<br />
              • Deterministic Frame Lock: 100%
            </div>
          </TechCard>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="...explore custom motion components, and inspect full system telemetry in real time."
        highlightWords={['explore', 'custom', 'motion', 'components,', 'telemetry', 'real', 'time.']}
      />
    </ShotContainer>
  );
};

// Shot 51: Open Source Announcement (Frames 960-1130 / 5.7s)
export const Shot51_OpenSourceAnnouncement: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={170}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
          <div style={{ padding: '6px 20px', borderRadius: 20, backgroundColor: 'rgba(168,85,247,0.2)', border: '1px solid rgba(168,85,247,0.5)', color: THEME.accentPurple, fontSize: 14, fontWeight: 800, fontFamily: 'monospace' }}>
            COMMUNITY &amp; ECOSYSTEM
          </div>
          <h1 style={{ fontSize: 62, fontWeight: 900, color: '#FFFFFF', margin: 0, textAlign: 'center' }}>
            100% Open Source Software
          </h1>
          <div style={{ padding: '14px 32px', backgroundColor: THEME.bgCard, borderRadius: 16, border: '1px solid rgba(255,255,255,0.1)', color: THEME.accentCyan, fontSize: 20, fontWeight: 800, fontFamily: 'monospace' }}>
            MIT LICENSE • FREE FOR COMMERCIAL USE
          </div>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="Best of all, Remotion Engine for Antigravity is open source."
        highlightWords={['Remotion', 'Engine', 'for', 'Antigravity', 'is', 'open', 'source.']}
      />
    </ShotContainer>
  );
};

// Shot 52: GitHub Repository Card (Frames 1130-1300 / 5.7s)
export const Shot52_GithubRepo: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={170}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="github.com / HamzaShaikhAI / Remotion-For-Antigravity" badge="STAR ON GITHUB" width={960}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 24, fontWeight: 800, color: '#FFFFFF' }}>HamzaShaikhAI / Remotion-For-Antigravity</div>
                <div style={{ fontSize: 14, color: THEME.textMuted, marginTop: 4 }}>Autonomous Programmatic Motion Graphics Engine for AI Agents</div>
              </div>
              <div style={{ padding: '10px 20px', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.2)', color: '#FFFFFF', fontWeight: 800, fontSize: 16 }}>
                ★ Star Repo
              </div>
            </div>
            <div style={{ padding: '12px 18px', backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 10, fontFamily: 'monospace', color: THEME.accentCyan, fontSize: 15 }}>
              git clone https://github.com/HamzaShaikhAI/Remotion-For-Antigravity.git
            </div>
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="You can explore the codebase, review the architecture, and contribute on GitHub at HamzaShaikhAI slash Remotion-For-Antigravity..."
        highlightWords={['explore', 'codebase,', 'contribute', 'GitHub', 'HamzaShaikhAI', 'Remotion-For-Antigravity']}
      />
    </ShotContainer>
  );
};

// Shot 53: Official Lab Website (Frames 1300-1470 / 5.7s)
export const Shot53_OfficialLab: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={170}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="Official Engineering Lab" badge="GOOGLE VERIFIED &amp; INDEXED" width={920}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: '12px 0' }}>
            <Img
              src={staticFile('assets/brand/official_hs_logo.png')}
              style={{ width: 80, height: 80, borderRadius: '50%', boxShadow: '0 0 30px rgba(0,245,255,0.4)' }}
            />
            <div style={{ fontSize: 36, fontWeight: 900, color: '#FFFFFF', letterSpacing: '0.02em' }}>
              hamzashaikhai.com
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 18px', backgroundColor: 'rgba(16,185,129,0.15)', borderRadius: 20, border: '1px solid rgba(16,185,129,0.4)' }}>
              <span style={{ color: THEME.accentEmerald, fontWeight: 800, fontSize: 13, fontFamily: 'monospace' }}>
                ✔ GOOGLE SEARCH CONSOLE: INDEXED &amp; SERVED OVER HTTPS
              </span>
            </div>
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="...or visit the official lab at hamzashaikhai.com."
        highlightWords={['visit', 'official', 'lab', 'at', 'hamzashaikhai.com.']}
      />
    </ShotContainer>
  );
};

// Shot 54: Call to Action (Frames 1470-1640 / 5.7s)
export const Shot54_CallToAction: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={170}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', gap: 32, maxWidth: 1100 }}>
          <div style={{ flex: 1, padding: 32, backgroundColor: THEME.bgCard, borderRadius: 20, border: `1px solid ${THEME.borderCyan}`, textAlign: 'center' }}>
            <div style={{ fontSize: 44, color: THEME.accentCyan, marginBottom: 8 }}>★</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#FFFFFF' }}>Star the GitHub Repo</div>
            <div style={{ fontSize: 14, color: THEME.textMuted, marginTop: 8 }}>Support open-source programmatic motion engineering</div>
          </div>
          <div style={{ flex: 1, padding: 32, backgroundColor: THEME.bgCard, borderRadius: 20, border: '1px solid rgba(255,51,102,0.4)', textAlign: 'center' }}>
            <div style={{ fontSize: 44, color: THEME.accentRose, marginBottom: 8 }}>▶</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#FFFFFF' }}>Subscribe &amp; Hit the Bell</div>
            <div style={{ fontSize: 14, color: THEME.textMuted, marginTop: 8 }}>Never miss deep technical AI &amp; motion graphics breakdowns</div>
          </div>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="Star the repository, build your first automated video, and welcome to the future of programmatic motion."
        highlightWords={['Star', 'repository,', 'build', 'automated', 'video,', 'future', 'programmatic', 'motion.']}
      />
    </ShotContainer>
  );
};

// Shot 55: Grand Finale Outro (Frames 1640-1800 / 5.3s)
export const Shot55_GrandFinale: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoScale = spring({ frame, fps, config: { mass: 0.8, damping: 14, stiffness: 120 } });

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, transform: `scale(${logoScale})` }}>
          <Img
            src={staticFile('assets/brand/official_hs_logo.png')}
            style={{ width: 140, height: 140, borderRadius: '50%', boxShadow: '0 0 60px rgba(0,245,255,0.7)', border: '2px solid rgba(0,245,255,0.8)' }}
          />
          <h1 style={{ fontSize: 60, fontWeight: 900, color: '#FFFFFF', margin: 0, textAlign: 'center', letterSpacing: '-0.02em' }}>
            Hamza Shaikh AI
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ color: THEME.accentCyan, fontSize: 20, fontWeight: 800, fontFamily: 'monospace' }}>
              @HamzaShaikhAI
            </span>
            <span style={{ color: THEME.textMuted, fontSize: 18 }}>•</span>
            <span style={{ color: THEME.accentEmerald, fontSize: 20, fontWeight: 700, fontFamily: 'monospace' }}>
              hamzashaikhai.com
            </span>
          </div>
          <div
            style={{
              marginTop: 12,
              padding: '12px 36px',
              backgroundColor: THEME.accentRose,
              borderRadius: 30,
              color: '#FFFFFF',
              fontWeight: 900,
              fontSize: 18,
              letterSpacing: '0.04em',
              boxShadow: '0 10px 30px rgba(255,51,102,0.5)',
            }}
          >
            SUBSCRIBE FOR FUTURE EPISODES
          </div>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="Hamza Shaikh AI. Engineering the future of media."
        highlightWords={['Hamza', 'Shaikh', 'AI.', 'Engineering', 'future', 'of', 'media.']}
      />
    </ShotContainer>
  );
};
