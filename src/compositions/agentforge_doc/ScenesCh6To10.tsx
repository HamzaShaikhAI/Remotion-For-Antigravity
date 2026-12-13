import React from 'react';
import { interpolate, staticFile, Img } from 'remotion';
import {
  SceneProps,
  useStagger,
  StudioCard,
  TerminalWindow,
  RealScreenshotFrame,
  RubberStamp,
  SceneHeader,
} from './AgentForgePrimitives';
import { crispLightShadow } from './AgentForgeStyles';

export const renderSceneCh6To10: React.FC<SceneProps> = ({ shot, frame, fps, theme }) => {
  const s1 = useStagger(frame, fps, 2);
  const s2 = useStagger(frame, fps, 10);
  const s3 = useStagger(frame, fps, 18);

  switch (shot.visualType) {
    // =======================================================================
    // CHAPTER 6: DURABLE DAG WORKFLOW ENGINE (Shots 41 - 48)
    // =======================================================================
    case 'dag_graph_engine':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="CHAPTER 06 · WORKFLOW ORCHESTRATOR" headline="Ordered Dependency Graphs Across Bridges & MCPs" frame={frame} fps={fps} theme={theme} />
          <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
            {[
              { id: 'Step 1', name: 'git.status-check', state: 'AUTO READ' },
              { id: 'Step 2', name: 'fs.verify-build', state: 'AUTO READ' },
              { id: 'Step 3', name: 'Operator Gate', state: 'SIGNED' },
              { id: 'Step 4', name: 'github.push-tags', state: 'PUBLISHED' },
            ].map((node, i) => (
              <React.Fragment key={node.id}>
                <StudioCard theme={theme} accentTop style={{ width: 200, textAlign: 'center', transform: `scale(${useStagger(frame, fps, i * 8)})` }}>
                  <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: theme.accent }}>{node.id}</div>
                  <div style={{ fontSize: 16, fontWeight: 900, marginTop: 6 }}>{node.name}</div>
                  <div style={{ fontSize: 12, color: '#34D399', marginTop: 8, fontWeight: 800 }}>{node.state}</div>
                </StudioCard>
                {i < 3 && <div style={{ fontSize: 24, fontWeight: 900, color: theme.accent }}>&#x2192;</div>}
              </React.Fragment>
            ))}
          </div>
        </div>
      );

    case 'step_interpolation':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="STRUCTURED OUTPUT PIPING" headline="Deterministic Variable Passing Between DAG Nodes" frame={frame} fps={fps} theme={theme} />
          <TerminalWindow
            width={820}
            title="src/workflow-engine.ts — Step Output Resolution"
            frame={frame}
            fps={fps}
            theme={theme}
            lines={[
              { text: '{ id: "upload-yt", bridge: "youtube", action: "video-upload" },', color: '#38BDF8' },
              { text: '{ id: "announce-discord", dependsOn: ["upload-yt"], inputs: {', color: '#94A3B8' },
              { text: '    content: "Live video: $steps.upload-yt.output.videoUrl"', color: '#10B981' },
              { text: '} }  // Preserves exact typed values & redacted audit state', color: '#FBBF24' },
            ]}
          />
        </div>
      );

    case 'workflows_ui_real':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="WORKFLOW STUDIO · localhost:9470/workflows" headline="Durable Runs Persist Cleanly Across Restarts" frame={frame} fps={fps} theme={theme} />
          <RealScreenshotFrame assetPath="assets/agentforge_doc/manager_workflows.png" label="AgentForge Workflow Studio — Autonomous Pipelines" badge="DAG ENGINE" frame={frame} fps={fps} theme={theme} width={840} />
        </div>
      );

    case 'flagship_workflows':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="PRODUCTION TEMPLATES · src/workflows/flagship.ts" headline="Four Battle-Tested End-to-End Workflows" frame={frame} fps={fps} theme={theme} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, width: 880 }}>
            {[
              { id: 'wf-autonomous-release', d: 'Git repo check -> changelog -> human gate -> tag release' },
              { id: 'wf-multichannel-publish', d: 'Stat asset -> YouTube 4K upload -> Discord & Slack broadcast' },
              { id: 'wf-incident-triage', d: 'Poll Sentry -> condition check -> file GitHub tracking issue' },
              { id: 'wf-data-pipeline-sync', d: 'Read local file -> SQLite stage -> Postgres sync -> notify' },
            ].map((w, i) => (
              <StudioCard key={w.id} theme={theme} accentTop style={{ padding: '18px 22px', transform: `scale(${useStagger(frame, fps, i * 7)})` }}>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 16, fontWeight: 900, color: theme.accent }}>{w.id}</div>
                <div style={{ fontSize: 15, color: theme.textMuted, marginTop: 6 }}>{w.d}</div>
              </StudioCard>
            ))}
          </div>
        </div>
      );

    case 'replay_guard':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="IDEMPOTENCY SAFETY" headline="Non-Idempotent Replay Guards Prevent Double Publishing" frame={frame} fps={fps} theme={theme} />
          <div style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
            <TerminalWindow
              width={560}
              title="workflow-reconciliation — Replay Check"
              frame={frame}
              fps={fps}
              theme={theme}
              lines={[
                { prefix: '[RUN]', text: 'step.youtube-upload status: COMPLETED', color: '#10B981' },
                { prefix: '[RETRY]', text: 'Downstream Slack timeout -> Retry triggered', color: '#FBBF24' },
                { prefix: '[GUARD]', text: 'Skipped completed publish step. Zero duplicate uploads.', color: '#38BDF8' },
              ]}
            />
            <RubberStamp text="NO DOUBLE POSTS" color="#D97706" frame={frame} fps={fps} delay={16} rotate={-5} />
          </div>
        </div>
      );

    case 'abort_debugger':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="COOPERATIVE CONTROL · src/debugger" headline="Instant AbortController Cancellation & Breakpoints" frame={frame} fps={fps} theme={theme} />
          <div style={{ display: 'flex', gap: 26 }}>
            <StudioCard theme={theme} accentTop style={{ width: 390, transform: `scale(${s1})` }}>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#EF4444' }}>AbortController Signal</div>
              <p style={{ fontSize: 16, color: theme.textMuted, marginTop: 10 }}>Cleanly unwinds in-flight stdio children &amp; HTTP uploads immediately when interrupted.</p>
            </StudioCard>
            <StudioCard theme={theme} accentTop style={{ width: 390, transform: `scale(${s2})` }}>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#38BDF8' }}>Step-By-Step Debugger</div>
              <p style={{ fontSize: 16, color: theme.textMuted, marginTop: 10 }}>Inspect intermediate inputs, redacted outputs, and latency timers at every pause boundary.</p>
            </StudioCard>
          </div>
        </div>
      );

    case 'reconciliation_sync':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="INFRASTRUCTURE CONVERGENCE" headline="Detects Live Cloud Drift Across DNS, Storage & Repos" frame={frame} fps={fps} theme={theme} />
          <StudioCard theme={theme} accentTop style={{ width: 780, transform: `scale(${s1})` }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, textAlign: 'center' }}>
              {[
                ['DESIRED MANIFEST', 'A Record -> 104.21.x.x'],
                ['LIVE CLOUDFLARE API', 'Stale IP Detected'],
                ['RECONCILE ACTION', 'Awaiting Signed Patch'],
              ].map(([k, v], i) => (
                <div key={k} style={{ padding: 14, background: 'rgba(16,185,129,0.1)', borderRadius: 10 }}>
                  <div style={{ fontSize: 12, fontFamily: 'JetBrains Mono, monospace', color: theme.accent }}>{k}</div>
                  <div style={{ fontSize: 17, fontWeight: 900, marginTop: 8, color: i === 1 ? '#FBBF24' : '#ECFDF5' }}>{v}</div>
                </div>
              ))}
            </div>
          </StudioCard>
        </div>
      );

    case 'meta_publish_loop':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="DOGFOODED IN PRODUCTION" headline="Yes — This Video's Upload & Metadata Run on AgentForge" frame={frame} fps={fps} theme={theme} />
          <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
            {['Remotion REA', '80 Synced Shots', 'AgentForge Gate', 'YouTube API v3'].map((stage, i) => (
              <React.Fragment key={stage}>
                <StudioCard theme={theme} accentTop style={{ width: 195, textAlign: 'center', transform: `scale(${useStagger(frame, fps, i * 8)})` }}>
                  <div style={{ fontSize: 18, fontWeight: 900, color: theme.accent }}>{stage}</div>
                </StudioCard>
                {i < 3 && <div style={{ fontSize: 28, fontWeight: 900, color: theme.accent }}>&#x2192;</div>}
              </React.Fragment>
            ))}
          </div>
        </div>
      );

    // =======================================================================
    // CHAPTER 7: GOOGLE FLOW PRO & WEB MANAGER 2.0 (Shots 49 - 56)
    // =======================================================================
    case 'google_flow_studio':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="CHAPTER 07 · GOOGLE FLOW STUDIO" headline="Veo 2 Video, Imagen & Music Directly From CLI" frame={frame} fps={fps} theme={theme} />
          <div style={{ display: 'flex', gap: 20 }}>
            {[
              { name: 'Veo 2.0 & Gemini Omni', desc: '1080p prompt & image-to-video synthesis (10 credits)' },
              { name: 'Nano Banana & Imagen', desc: 'Clean character & typography image generation (1 credit)' },
              { name: 'Google Flow Music', desc: 'Genre, BPM & stem-separated scores (5 credits)' },
            ].map((f, i) => (
              <StudioCard key={f.name} theme={theme} accentTop style={{ width: 290, transform: `scale(${useStagger(frame, fps, i * 8)})` }}>
                <div style={{ fontSize: 20, fontWeight: 900, color: theme.accent }}>{f.name}</div>
                <p style={{ fontSize: 15, color: theme.textMuted, marginTop: 10 }}>{f.desc}</p>
              </StudioCard>
            ))}
          </div>
        </div>
      );

    case 'flow_credits_cli':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="PRO QUOTA MONITORING" headline="Instant Credit Wallet Tracking Over Local CLI" frame={frame} fps={fps} theme={theme} />
          <TerminalWindow
            width={780}
            title="powershell — agentforge flow credits"
            frame={frame}
            fps={fps}
            theme={theme}
            lines={[
              { prefix: '$', text: 'agentforge flow credits', color: '#E2E8F0' },
              { text: 'Account Tier:        PRO', color: '#34D399' },
              { text: 'Daily Free Credits:  50 / 50', color: '#38BDF8' },
              { text: 'Monthly Pro Pool:    1000   (Total Available: 1050 credits)', color: '#10B981' },
              { text: 'Dedicated Project:   antigravity gen auto — Ready!', color: '#FBBF24' },
            ]}
          />
        </div>
      );

    case 'youtube_resumable':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="YOUTUBE DATA API v3 EXECUTOR" headline="SHA-256 Tamper Verification & Resumable 4K Uploads" frame={frame} fps={fps} theme={theme} />
          <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
            <StudioCard theme={theme} accentTop style={{ width: 420, transform: `scale(${s1})` }}>
              <div style={{ fontSize: 19, fontWeight: 900, color: '#F87171' }}>Tamper-Proof Asset Check</div>
              <p style={{ fontSize: 15, color: theme.textMuted, marginTop: 8 }}>
                Computes SHA-256 checksum &amp; exact byte size before resumable PUT transmission, then pins custom 1080p thumbnail.
              </p>
            </StudioCard>
            <RubberStamp text="SHA-256 VERIFIED" color="#EF4444" frame={frame} fps={fps} delay={16} rotate={4} />
          </div>
        </div>
      );

    case 'manager_dashboard_real':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="WEB MANAGER 2.0 · REACT 19" headline="Real-Time Local Dashboard with System Health Scores" frame={frame} fps={fps} theme={theme} />
          <RealScreenshotFrame assetPath="assets/agentforge_doc/manager_dashboard.png" label="http://localhost:9470/dashboard — AgentForge v2.0.0 UI" badge="SYSTEM HEALTH 96/100" frame={frame} fps={fps} theme={theme} width={840} />
        </div>
      );

    case 'tutorials_ui_real':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="ZERO-JARGON LEARNING CENTER" headline="20 Illustrated Step-by-Step Interactive Tutorials" frame={frame} fps={fps} theme={theme} />
          <RealScreenshotFrame assetPath="assets/agentforge_doc/manager_tutorials.png" label="AgentForge Tutorials & Guides (20 Built-In Walkthroughs)" badge="INTERACTIVE GUIDES" frame={frame} fps={fps} theme={theme} width={840} />
        </div>
      );

    case 'manager_stack':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="FRONTEND ARCHITECTURE · manager-new/" headline="Built with React 19, Design Tokens & Loopback Origin Guards" frame={frame} fps={fps} theme={theme} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 270px)', gap: 18 }}>
            {[
              ['React 19 + Router', 'Fast SPA navigation across 7 core surfaces'],
              ['Zustand + Tokens', 'Zero-bloat state & crisp CSS design tokens'],
              ['Port 9470 Server', 'Rejects non-localhost Host & Origin headers'],
            ].map(([h, b], i) => (
              <StudioCard key={h} theme={theme} accentTop style={{ transform: `scale(${useStagger(frame, fps, i * 8)})` }}>
                <div style={{ fontSize: 19, fontWeight: 900, color: theme.accent }}>{h}</div>
                <div style={{ fontSize: 15, color: theme.textMuted, marginTop: 8 }}>{b}</div>
              </StudioCard>
            ))}
          </div>
        </div>
      );

    case 'social_distribution':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="AUTONOMOUS DISTRIBUTION" headline="Synchronized Daily Technical Blogs, LinkedIn & X Posts" frame={frame} fps={fps} theme={theme} />
          <div style={{ display: 'flex', gap: 22 }}>
            {[
              { ch: 'LinkedIn Adapter', st: 'HTTP 201 · GIF Upload + OAuth 2.0' },
              { ch: 'X (Twitter) v2', st: 'RFC 7636 PKCE Thread Engine' },
              { ch: 'Cloudflare + GitHub', st: 'Automated Blogs & IndexNow 200 OK' },
            ].map((x, i) => (
              <StudioCard key={x.ch} theme={theme} accentTop style={{ width: 280, textAlign: 'center', transform: `scale(${useStagger(frame, fps, i * 8)})` }}>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#34D399' }}>{x.ch}</div>
                <div style={{ fontSize: 14, color: theme.textMuted, marginTop: 10 }}>{x.st}</div>
              </StudioCard>
            ))}
          </div>
        </div>
      );

    case 'website_portal_real':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="ONLINE ENGINEERING PORTAL" headline="Full Specifications & 3D Explorer at hamzashaikhai.com" frame={frame} fps={fps} theme={theme} />
          <RealScreenshotFrame assetPath="assets/agentforge_doc/website_agentforge_portal.png" label="https://hamzashaikhai.com/agentforge/ — Official Portal" badge="5 TIERS · 0 LEAKS" frame={frame} fps={fps} theme={theme} width={840} />
        </div>
      );

    // =======================================================================
    // CHAPTER 8: CUSTOM BRIDGE BUILDER & SANDBOX (Shots 57 - 64)
    // =======================================================================
    case 'bridge_builder_flow':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="CHAPTER 08 · src/builder" headline="Natural Language Spec to Validated Bridge Bundle" frame={frame} fps={fps} theme={theme} />
          <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
            {['1. API Spec Prompt', '2. TypeScript Synth', '3. Security AST Scan', '4. Vitest Gate'].map((step, i) => (
              <StudioCard key={step} theme={theme} accentTop style={{ width: 210, textAlign: 'center', transform: `scale(${useStagger(frame, fps, i * 8)})` }}>
                <div style={{ fontSize: 18, fontWeight: 900, color: theme.accent }}>{step}</div>
              </StudioCard>
            ))}
          </div>
        </div>
      );

    case 'static_scanner_ast':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="STATIC SECURITY ANALYZER" headline="Blocks Dangerous Code Patterns Before Execution" frame={frame} fps={fps} theme={theme} />
          <TerminalWindow
            width={800}
            title="src/builder/security-analyzer.ts — AST Scan"
            frame={frame}
            fps={fps}
            theme={theme}
            lines={[
              { prefix: '[BLOCK]', text: 'eval(...) / new Function(...) rejected statically', color: '#EF4444' },
              { prefix: '[BLOCK]', text: 'exec(`sh -c ${input}`) template shell injection blocked', color: '#F87171' },
              { prefix: '[PASS ]', text: 'Structured typed fetch() & schema validation verified', color: '#10B981' },
            ]}
          />
        </div>
      );

    case 'traversal_block':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="PATH & SECRET HYGIENE" headline="Rejects Directory Traversal & Hardcoded Key Prefixes" frame={frame} fps={fps} theme={theme} />
          <div style={{ display: 'flex', gap: 24 }}>
            <StudioCard theme={theme} style={{ width: 410, borderColor: '#EF4444', transform: `scale(${s1})` }}>
              <div style={{ fontSize: 18, fontWeight: 900, color: '#F87171' }}>Rejected Patterns</div>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 15, marginTop: 10, color: theme.textMuted }}>
                &#x2717; ../../etc/passwd<br />
                &#x2717; ya29.*, ghp_*, sk-*
              </div>
            </StudioCard>
            <StudioCard theme={theme} accentTop style={{ width: 390, borderColor: '#10B981', transform: `scale(${s2})` }}>
              <div style={{ fontSize: 18, fontWeight: 900, color: '#34D399' }}>Sanctioned Alternative</div>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 15, marginTop: 10, color: theme.textMuted }}>
                &#x2713; vault.getCredential("service")
              </div>
            </StudioCard>
          </div>
        </div>
      );

    case 'vitest_sandbox':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="ISOLATED SANDBOX HARNESS" headline="Staged Bridges Run Automated Contract Tests First" frame={frame} fps={fps} theme={theme} />
          <TerminalWindow
            width={790}
            title="vitest.sandbox.config.ts — Isolated Runner"
            frame={frame}
            fps={fps}
            theme={theme}
            lines={[
              { prefix: 'SANDBOX', text: 'Spawning temp directory %TEMP%/af-sandbox-891a', color: '#38BDF8' },
              { prefix: 'TEST   ', text: 'bridge-contract.test.ts (6/6 assertions passed)', color: '#10B981' },
              { prefix: 'GATE   ', text: 'Awaiting explicit operator approval to promote bridge.', color: '#FBBF24' },
            ]}
          />
        </div>
      );

    case 'honest_boundary':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="TRANSPARENT THREAT MODEL · SECURITY.md" headline="Explicitly Documents Process Sandbox Boundaries" frame={frame} fps={fps} theme={theme} />
          <StudioCard theme={theme} accentTop style={{ width: 820, transform: `scale(${s1})` }}>
            <div style={{ fontSize: 22, fontWeight: 900 }}>Honest Engineering Guarantee</div>
            <p style={{ fontSize: 17, color: theme.textMuted, lineHeight: 1.6, marginTop: 12 }}>
              Staged sandbox tests isolate execution via temp directories and child processes—not a hardware hypervisor. Operators always inspect third-party manifests before promotion.
            </p>
          </StudioCard>
        </div>
      );

    case 'skill_generator':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="ANTIGRAVITY INTEGRATION" headline="Automatically Emits SKILL.md Documentation for AI Agents" frame={frame} fps={fps} theme={theme} />
          <TerminalWindow
            width={780}
            title="skills/agentforge/SKILL.md"
            frame={frame}
            fps={fps}
            theme={theme}
            lines={[
              { text: '--- name: agentforge ---', color: '#38BDF8' },
              { text: 'Read bridges/*/bridge.json for capability truth.', color: '#E2E8F0' },
              { text: 'Never perform external-write, publish or destructive without approval.', color: '#FBBF24' },
            ]}
          />
        </div>
      );

    case 'antigravity_plugin':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="NATIVE PLUGIN MANIFEST" headline="Plug-and-Play inside Google Antigravity IDE" frame={frame} fps={fps} theme={theme} />
          <div style={{ display: 'flex', gap: 28 }}>
            <StudioCard theme={theme} accentTop style={{ width: 390, transform: `scale(${s1})` }}>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 18, fontWeight: 900, color: '#34D399' }}>plugin.json</div>
              <p style={{ fontSize: 15, color: theme.textMuted, marginTop: 8 }}>Registers safety rules (`AGENTS.md`), skill docs &amp; bridge schemas automatically.</p>
            </StudioCard>
            <StudioCard theme={theme} accentTop style={{ width: 390, transform: `scale(${s2})` }}>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 18, fontWeight: 900, color: '#38BDF8' }}>mcp_config.json</div>
              <p style={{ fontSize: 15, color: theme.textMuted, marginTop: 8 }}>Exposes `agentforge_*` MCP tools cleanly over stdio to reasoning loops.</p>
            </StudioCard>
          </div>
        </div>
      );

    case 'oauth_config_clean':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="ZERO FRICTION SETUP" headline="Bundled Publisher OAuth Support with Placeholder Guards" frame={frame} fps={fps} theme={theme} />
          <StudioCard theme={theme} accentTop style={{ width: 780, transform: `scale(${s1})` }}>
            <div style={{ fontSize: 20, fontWeight: 900, color: theme.accent }}>Smart OAuth Client Resolution (17/17 Tests)</div>
            <p style={{ fontSize: 16, color: theme.textMuted, marginTop: 10 }}>
              Detects dummy `YOUR_CLIENT_ID` placeholders instantly and resolves valid Google desktop PKCE credentials without hunting through raw JSON blobs.
            </p>
          </StudioCard>
        </div>
      );

    // =======================================================================
    // CHAPTER 9: 60-SECOND SETUP & 508 VERIFIED TESTS (Shots 65 - 72)
    // =======================================================================
    case 'cli_clone_install':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="CHAPTER 09 · QUICK START GUIDE" headline="Step 1: Clone & Install on Node.js >= 20" frame={frame} fps={fps} theme={theme} />
          <TerminalWindow
            width={800}
            title="bash — Quick Start Installation"
            frame={frame}
            fps={fps}
            theme={theme}
            lines={[
              { prefix: '$', text: 'git clone https://github.com/HamzaShaikhAI/AgentForge.git', color: '#38BDF8' },
              { prefix: '$', text: 'cd AgentForge', color: '#E2E8F0' },
              { prefix: '$', text: 'npm install   # Installs dependencies cleanly in seconds', color: '#34D399' },
            ]}
          />
        </div>
      );

    case 'cli_build_tsc':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="STEP 2 · STRICT BUILD" headline="Compile Strict TypeScript 5.6 Modules" frame={frame} fps={fps} theme={theme} />
          <TerminalWindow
            width={800}
            title="bash — TypeScript Compiler"
            frame={frame}
            fps={fps}
            theme={theme}
            lines={[
              { prefix: '$', text: 'npm run build', color: '#60A5FA' },
              { text: '> agentforge@1.1.0 build -> tsc', color: '#94A3B8' },
              { text: 'Compiled dist/adapters, dist/auth, dist/mcp, dist/workflows cleanly (0 errors).', color: '#10B981' },
            ]}
          />
        </div>
      );

    case 'vitest_508_pass': {
      const testCount = Math.round(interpolate(frame, [10, 48], [0, 508], { extrapolateRight: 'clamp' }));
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="STEP 3 · VERIFIED TEST SUITE" headline="All 40 Suites & 508 Tests Pass Green" frame={frame} fps={fps} theme={theme} />
          <div style={{ display: 'flex', gap: 26, alignItems: 'center' }}>
            <TerminalWindow
              width={560}
              title="vitest run — Verified Live Output"
              frame={frame}
              fps={fps}
              theme={theme}
              lines={[
                { text: '✓ src/adapters/google-flow.test.ts (24 tests)', color: '#34D399' },
                { text: '✓ src/executors/youtube-executor.test.ts (19 tests)', color: '#34D399' },
                { text: '✓ src/permissions.test.ts (12 tests)', color: '#34D399' },
                { text: 'Test Files  40 passed (40) | Tests  508 passed (508)', color: '#10B981' },
              ]}
            />
            <StudioCard theme={theme} style={{ width: 280, textAlign: 'center', borderColor: '#10B981', transform: `scale(${s2})` }}>
              <div style={{ fontSize: 54, fontWeight: 900, color: '#10B981', fontFamily: 'JetBrains Mono, monospace' }}>{testCount}/508</div>
              <div style={{ fontSize: 15, fontWeight: 800, marginTop: 6 }}>100% PASSING</div>
            </StudioCard>
          </div>
        </div>
      );
    }

    case 'cli_manager_boot':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="STEP 4 · LAUNCH DASHBOARD" headline="Boot Web Manager 2.0 on localhost:9470" frame={frame} fps={fps} theme={theme} />
          <TerminalWindow
            width={780}
            title="bash — Manager Control Plane"
            frame={frame}
            fps={fps}
            theme={theme}
            lines={[
              { prefix: '$', text: 'npm run manager', color: '#F43F5E' },
              { text: '[AgentForge] Discovered 38 bridges & 56 curated MCP presets', color: '#38BDF8' },
              { text: '[AgentForge] Manager UI listening on http://127.0.0.1:9470', color: '#10B981' },
            ]}
          />
        </div>
      );

    case 'cli_auth_connect':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="STEP 5 · CONNECT ACCOUNTS" headline="Seal OAuth Tokens via Interactive Loopback" frame={frame} fps={fps} theme={theme} />
          <TerminalWindow
            width={780}
            title="bash — Interactive Auth Flows"
            frame={frame}
            fps={fps}
            theme={theme}
            lines={[
              { prefix: '$', text: 'agentforge auth youtube --upload', color: '#FBBF24' },
              { prefix: '$', text: 'agentforge auth linkedin', color: '#38BDF8' },
              { text: '✓ PKCE tokens encrypted & saved to Windows DPAPI vault.', color: '#10B981' },
            ]}
          />
        </div>
      );

    case 'cli_mcp_attach':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="STEP 6 · ADD MCP SERVERS" headline="Attach Verified Presets with Zero Config Headaches" frame={frame} fps={fps} theme={theme} />
          <div style={{ display: 'flex', gap: 18 }}>
            {['postgres', 'playwright', 'cloudflare', 'context7'].map((p, i) => (
              <StudioCard key={p} theme={theme} accentTop style={{ width: 205, textAlign: 'center', transform: `scale(${useStagger(frame, fps, i * 7)})` }}>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 18, fontWeight: 900, color: '#38BDF8' }}>mcp:{p}</div>
                <div style={{ fontSize: 13, color: '#10B981', marginTop: 8, fontWeight: 800 }}>HEALTH CHECKED</div>
              </StudioCard>
            ))}
          </div>
        </div>
      );

    case 'cli_dry_run':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="STEP 7 · SAFE EXECUTION" headline="Preview Hashed Inputs at Checkpoints Before Publishing" frame={frame} fps={fps} theme={theme} />
          <StudioCard theme={theme} accentTop style={{ width: 800, transform: `scale(${s1})` }}>
            <div style={{ fontSize: 20, fontWeight: 900, color: theme.accent }}>Operator Inspection Checkpoint</div>
            <p style={{ fontSize: 16, color: theme.textMuted, marginTop: 10 }}>
              Every publish step displays exact file checksum, privacy setting, and target URL before executing—giving human operators final veto power.
            </p>
          </StudioCard>
        </div>
      );

    case 'background_cron':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="STEP 8 · AUTONOMOUS SCHEDULING" headline="Power Continuous Daily Pipelines Safely in Background" frame={frame} fps={fps} theme={theme} />
          <div style={{ display: 'flex', gap: 22 }}>
            {[
              { name: 'Webhook Triggers', desc: 'HMAC verified external ingress' },
              { name: 'Trend Research Bots', desc: 'Daily tech digests & blogs' },
              { name: 'Crypto Ledger Log', desc: 'Every autonomous action audited' },
            ].map((b, i) => (
              <StudioCard key={b.name} theme={theme} accentTop style={{ width: 275, textAlign: 'center', transform: `scale(${useStagger(frame, fps, i * 8)})` }}>
                <div style={{ fontSize: 20, fontWeight: 900, color: theme.accent }}>{b.name}</div>
                <div style={{ fontSize: 14, color: theme.textMuted, marginTop: 8 }}>{b.desc}</div>
              </StudioCard>
            ))}
          </div>
        </div>
      );

    // =======================================================================
    // CHAPTER 10: COMPARISON & OPEN SOURCE FUTURE (Shots 73 - 80)
    // =======================================================================
    case 'comparison_matrix_1':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="CHAPTER 10 · BENCHMARK COMPARISON" headline="AgentForge vs. Legacy Agent Frameworks" frame={frame} fps={fps} theme={theme} />
          <div style={{ width: 880, background: theme.card, border: `2px solid ${theme.cardBorder}`, borderRadius: 14, overflow: 'hidden', boxShadow: crispLightShadow, transform: `scale(${s1})` }}>
            {[
              ['CAPABILITY', 'AGENTFORGE v1.1', 'LANGCHAIN / AUTOGEN', 'RAW MCP SERVERS'],
              ['Permission Gates', '5-Tier Deterministic', 'Manual / Prompt Only', 'None Built-In'],
              ['Credential Vault', 'DPAPI / AES-256-GCM', '.env Plaintext Sprawl', 'Plain JSON Configs'],
              ['Visual Studio UI', 'React 19 (localhost)', 'Paid Cloud SaaS', 'CLI Only'],
              ['Media Synthesis', 'Google Flow + Veo 2', 'None Native', 'None Native'],
            ].map((row, idx) => (
              <div key={row[0]} style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.2fr 1.2fr 1fr', padding: '13px 20px', borderBottom: `1px solid ${theme.cardBorder}`, background: idx === 0 ? '#0F172A' : 'transparent', color: idx === 0 ? '#FFFFFF' : theme.text, fontWeight: idx === 0 ? 900 : 700, fontSize: 15 }}>
                <span>{row[0]}</span>
                <span style={{ color: idx === 0 ? '#38BDF8' : '#059669', fontWeight: 900 }}>{row[1]}</span>
                <span style={{ color: idx === 0 ? '#94A3B8' : '#D97706' }}>{row[2]}</span>
                <span style={{ color: idx === 0 ? '#94A3B8' : '#DC2626' }}>{row[3]}</span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'comparison_matrix_2':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="CODE BOUNDARIES > PROMPT WARNINGS" headline="Why Deterministic Code Beats Prompt Engineering Alone" frame={frame} fps={fps} theme={theme} />
          <div style={{ display: 'flex', gap: 32, alignItems: 'center' }}>
            <StudioCard theme={theme} style={{ width: 410, borderColor: '#DC2626', transform: `scale(${s1})` }}>
              <div style={{ fontSize: 18, fontWeight: 900, color: '#DC2626' }}>Prompt-Based Rules</div>
              <p style={{ fontSize: 15, color: theme.textMuted, marginTop: 8 }}>Can be overridden by indirect injections inside scraped HTML or GitHub issues.</p>
            </StudioCard>
            <StudioCard theme={theme} accentTop style={{ width: 410, borderColor: '#059669', transform: `scale(${s2})` }}>
              <div style={{ fontSize: 18, fontWeight: 900, color: '#059669' }}>AgentForge Enforcement</div>
              <p style={{ fontSize: 15, color: theme.textMuted, marginTop: 8 }}>Code halts execution physically until cryptographic human approval matches input hashes.</p>
            </StudioCard>
          </div>
        </div>
      );

    case 'trilogy_stack':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="THE SOVEREIGN ENGINEERING STACK" headline="KeplerBridge + Remotion REA + AgentForge" frame={frame} fps={fps} theme={theme} />
          <div style={{ display: 'flex', gap: 20 }}>
            {[
              { name: 'KeplerBridge', tag: 'D3D12 on Legacy GPUs' },
              { name: 'Remotion REA', tag: 'Code-Driven Documentaries' },
              { name: 'AgentForge', tag: 'Zero-Trust Agent OS' },
            ].map((p, i) => (
              <StudioCard key={p.name} theme={theme} accentTop style={{ width: 280, textAlign: 'center', transform: `scale(${useStagger(frame, fps, i * 8)})` }}>
                <div style={{ fontSize: 24, fontWeight: 900, color: theme.accent }}>{p.name}</div>
                <div style={{ fontSize: 15, color: theme.textMuted, marginTop: 8 }}>{p.tag}</div>
              </StudioCard>
            ))}
          </div>
        </div>
      );

    case 'zero_saas_tax':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="100% LOCAL SOVEREIGNTY" headline="Zero Cloud Subscriptions, Zero Vendor Lock-In" frame={frame} fps={fps} theme={theme} />
          <div style={{ display: 'flex', gap: 36, alignItems: 'center' }}>
            <StudioCard theme={theme} accentTop style={{ width: 420, textAlign: 'center', transform: `scale(${s1})` }}>
              <div style={{ fontSize: 56, fontWeight: 900, color: '#10B981', fontFamily: 'JetBrains Mono, monospace' }}>$0 / mo</div>
              <div style={{ fontSize: 18, fontWeight: 800, marginTop: 8 }}>Open-Source MIT Core Infrastructure</div>
            </StudioCard>
            <RubberStamp text="SOVEREIGN RUNTIME" color="#10B981" frame={frame} fps={fps} delay={16} rotate={-4} />
          </div>
        </div>
      );

    case 'comment_cta':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="BUILD WITH US" headline="Which Bridge or Workflow Do You Want Next?" frame={frame} fps={fps} theme={theme} />
          <StudioCard theme={theme} accentTop style={{ width: 780, textAlign: 'center', transform: `scale(${s1})` }}>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#FBBF24' }}>Drop Your Request in the Comments Below &#x1F4AC;</div>
            <p style={{ fontSize: 17, color: theme.textMuted, marginTop: 12 }}>
              Tell us which MCP integration, automated publishing flow, or security guide you want covered in the next full-length video!
            </p>
          </StudioCard>
        </div>
      );

    case 'github_star_cta':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="OPEN SOURCE · MIT LICENSE" headline="Star & Fork github.com/HamzaShaikhAI/AgentForge" frame={frame} fps={fps} theme={theme} />
          <RealScreenshotFrame assetPath="assets/agentforge_doc/github_agentforge_readme.png" label="github.com/HamzaShaikhAI/AgentForge — 38 Bridges · 56 MCPs · 508 Tests" badge="STAR ON GITHUB ★" frame={frame} fps={fps} theme={theme} width={840} />
        </div>
      );

    case 'website_cta':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="DEEP ARCHITECTURE GUIDES" headline="Read Full Security Whitepapers at hamzashaikhai.com" frame={frame} fps={fps} theme={theme} />
          <StudioCard theme={theme} accentTop style={{ width: 760, textAlign: 'center', transform: `scale(${s1})` }}>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 30, fontWeight: 900, color: '#F43F5E' }}>https://hamzashaikhai.com/agentforge/</div>
            <p style={{ fontSize: 16, color: theme.textMuted, marginTop: 12 }}>Interactive architecture diagrams, benchmark matrices &amp; daily technical dispatches.</p>
          </StudioCard>
        </div>
      );

    case 'subscribe_final_cta':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <SceneHeader kicker="THANKS FOR WATCHING" headline="Subscribe to @HamzaShaikhAI" frame={frame} fps={fps} theme={theme} />
          <div style={{ display: 'flex', gap: 34, alignItems: 'center' }}>
            <div style={{ width: 150, height: 150, borderRadius: '50%', overflow: 'hidden', border: '4px solid #10B981', transform: `scale(${s1})` }}>
              <Img src={staticFile('assets/agentforge_doc/official_hs_logo.png')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <StudioCard theme={theme} accentTop style={{ width: 520, transform: `scale(${s2})` }}>
              <div style={{ fontSize: 26, fontWeight: 900, color: '#10B981' }}>Deep Systems &amp; Autonomous AI</div>
              <div style={{ fontSize: 16, color: theme.textMuted, marginTop: 10 }}>Like, Comment &amp; Subscribe for zero-hype open-source engineering breakdowns.</div>
            </StudioCard>
          </div>
        </div>
      );

    default:
      return null;
  }
};
