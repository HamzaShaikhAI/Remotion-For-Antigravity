# Engineering Blueprint: Upgrading `Remotion-For-Antigravity` (`v2.4.0` → Level 4–5)

> **Owner:** `@plan-architect`  
> **Grounded In:** [`01_AI_CODE_ANIMATION_STACKS.md`](./01_AI_CODE_ANIMATION_STACKS.md) ([`data_stacks_catalog.json`](./data_stacks_catalog.json)), [`02_ANIMATION_STYLES_AND_LEVELS.md`](./02_ANIMATION_STYLES_AND_LEVELS.md) ([`data_styles_taxonomy.json`](./data_styles_taxonomy.json)), and [`03_REPO_GAP_AUDIT.md`](./03_REPO_GAP_AUDIT.md)  
> **Link Convention:** Links point strictly to files verified on disk today. Proposed files and directories not yet created are written in inline code with a `[NEW]` tag.

---

## 1. Executive Synthesis & Architectural North Star

Direct inspection across the repository ([`03_REPO_GAP_AUDIT.md`](./03_REPO_GAP_AUDIT.md)) establishes that `antigravity-remotion-skills` (`v2.4.0`) currently operates as a **split-brain codebase**:

| Repo Layer | Current Maturity | Observed Reality | Target Level (`P0–P4`) |
| :--- | :---: | :--- | :---: |
| **Cinematic Core & Word-Timing** | **L3** | Split-plane `1.0x` HUD vs. `perspective: 1400px` 3D stage, Catmull-Rom cursors, `pathLength={1}` Bezier $B(t)$ streams, WCAG contrast solver, Edge-TTS `WordBoundary` pause tightening (`-14 LUFS`), `>=0.35s` debounced SFX | **L4–L5** |
| **Editorial Shot Primitives** | **L2–L2.5** | `WordTimedEditorialProof.tsx` disables `showSyncedCaptions` by default; `StoryAndProcessShots.tsx` / `SelfDrawingSvgPath.tsx` hardcode `2200` / `1000` lengths; `KineticCodeWalkthrough.tsx` retains CSS `transition` | **L4** |
| **Legacy Showcases & Generators** | **L1–L1.5** | Boxitis (`sprint1_slate/`, `HybridProofShort.tsx` beat towers), `ReaMasterShowcase.tsx:203` `transition: 'all'` + `scale(1.08)` word jitter, `DynamicComponentSynthesizer.ts` emitting dark glassmorphic boxes, `rea init` scaling `<h1>` on blank `#0a0f1d` | **Deprecated / L3+** |
| **Shader, 3D, Vector & Effects Modules** | **L1.5 (Stubbed)** | `0` imports across `src/` load `three`, `@remotion/three`, `@remotion/effects`, `@remotion/motion-blur`, `flubber`, `gsap`, `shiki`, or `@lottiefiles/dotlottie-web`; `Shaders.tsx`, `GlassRefractionShader.tsx`, `Deterministic3dCanvas.tsx`, `DeterministicLottiePlayer.tsx`, `VectorMorphEngine.tsx`, and `CanvasEffectsMatrix.tsx` are 2D/CSS/SVG placeholders | **L4–L5** |
| **CLI QA Gates, Runtime & Hygiene** | **Broken / Theater** | `rea validate` exits `0` on 81 errors; `npm test` runs `--help`; `test_word_timed_engine.js` crashes (`EXIT:1`); `edit-plan.json` hijacks `rea render`; `backend.js` uses `Math.random()` & returns `score: 100`; Node `24.12.0` native `.ts` `require()` breaks CI Node `20`; 47 root files | **CI-Enforced Truth** |

**North Star Objective:** Close every `P0` integrity defect first, upgrade core rendering to genuine **Level 4–5** primitives (WebGL/R3F/GLSL, `flubber`/Shiki morphs, Playwright `BeginFrame` capture, HyperFrames `hf-seek` interop, `dotLottie`/Rive & `ManimCE` bridges), unify Antigravity/Claude Code/Codex director contracts around `STORYLINES.md` + numeric `SPEC.md` + AST synthesis, and enforce HyperFrames-grade optical/DOM/seek/audio QA (`rea check`, upgraded `mean-art-director.js`) under a quantitative benchmark suite.

---

## 2. Phased Engineering Roadmap (`P0` → `P4`)

### Phase `P0`: Cleanup, Hygiene & Truthful Contracts
**Goal:** Eliminate silent failures, fake `PASS`/`9.8/10`/`100/100` telemetry, Node version mismatch, and root clutter before adding any L4 capability.

#### `P0.1` Honest CLI Exit Codes & Render Isolation
* **Target Files:** [`bin/rea-cli.js`](../../bin/rea-cli.js), [`src/engines/shots/ShotDispatcher.tsx`](../../src/engines/shots/ShotDispatcher.tsx), [`src/compositions/WordTimedEditorialProof.tsx`](../../src/compositions/WordTimedEditorialProof.tsx), [`src/engines/cinematic/VisualStreamDiagram.tsx`](../../src/engines/cinematic/VisualStreamDiagram.tsx)
* **Concrete Changes:**
  1. **`handleValidate` (`bin/rea-cli.js:2202–2264`):** Call `process.exit(1)` whenever `issues.length > 0`, adding explicit escape flags `--warn-only` and `--comp=<CompositionId>` (AST/graph-scoped asset checking so validating `CinematicVisual16x9` does not trip on archived compositions).
  2. **`handleRender` (`bin/rea-cli.js:2321–2375`):** Remove implicit `./edit-plan.json` CWD auto-loading; require explicit `--plan=<path>`. Scope `public/clips/*.meta.json` continuity checks to compositions declaring external clip inputs instead of forcing `--bypass-continuity` on motion-graphics comps.
  3. **Fix `PLUGIN_TEMPLATES['rea-captions']` (`bin/rea-cli.js:579–602`):** Remove `scale(0.95..1.18)` and active `padding` jump (`4px 18px` vs `4px 8px`) inside `flexWrap: 'wrap'`, keeping uniform `padding` and `fontWeight` per [`captions.md`](../../.gemini/config/skills/remotion-dastras/rules/captions.md) and [`MOTION.md`](../../MOTION.md) §6.
  4. **Upgrade `rea init` (`bin/rea-cli.js:2092–2148`):** Replace the static `#0a0f1d` scaling `<h1>` starter with a split-plane `CinematicCameraStage` + `AmbientDepthLayers` + `HeroUiDevice3D` scaffold complying with `AGENTS.md` §6 & §8.
  5. **Fix Immediate Active Bugs:** Enable `showSyncedCaptions={true}` in [`WordTimedEditorialProof.tsx`](../../src/compositions/WordTimedEditorialProof.tsx) (or default `showSyncedCaptions = true` when `captionWords.length > 0` in [`ShotDispatcher.tsx:314`](../../src/engines/shots/ShotDispatcher.tsx#L314)), and change `<svg preserveAspectRatio="none">` at [`VisualStreamDiagram.tsx:412`](../../src/engines/cinematic/VisualStreamDiagram.tsx#L412) to `preserveAspectRatio="xMidYMid meet"` (deriving viewBox dimensions dynamically from stage aspect) so data packets stay circular.

#### `P0.2` Retire Fake Approvals, Vaporware Commands & Dual `.js`/`.ts` Backends
* **Target Files:** [`bin/rea-cli.js`](../../bin/rea-cli.js), [`src/engines/backend.js`](../../src/engines/backend.js), [`src/engines/backend.ts`](../../src/engines/backend.ts), [`src/engines/sync/UpstreamSyncEngine.ts`](../../src/engines/sync/UpstreamSyncEngine.ts), [`src/engines/psychoacoustic/GoogleLyriaMusicEngine.ts`](../../src/engines/psychoacoustic/GoogleLyriaMusicEngine.ts), [`src/engines/training/MultiStepTrainer.ts`](../../src/engines/training/MultiStepTrainer.ts)
* **Concrete Changes:**
  1. **Purge Hardcoded Approvals:** Delete unconditional `Score: 9.8/10` (`bin/rea-cli.js:3531` manifest branch) and fake `PASSED (Grade A+)` logging (`bin/rea-cli.js:4450` `handleBatchGenerate`). Manifest audits must evaluate actual rendered stills via `mean-art-director.js`; `batch-generate` must compile real `.tsx` + `shots.json` + pass `tsc --noEmit`.
  2. **Fix No-Ops & Hardcoded Templates:** Update `handleReframe` (`bin/rea-cli.js:4207`) to parse and wrap the target TSX with `UniversalResponsiveContainer` (exiting `1` if file absent). Update `handleDiagram` (`bin/rea-cli.js:4171`) to branch cleanly on `flowchart | code | chart` using `VisualStreamDiagram`, `KineticCodeWalkthrough`, and `AnimatedDataChart`.
  3. **Quarantine Vaporware CLI Surface:** Move unbacked ML/cloud stubs (`upscale-4k`, `upscale`, `track-momentum`, `stems`, `debate`, `vlm-qa`, `cloud-cost` heuristics) out of top-level `printHelp()` into `rea experimental <subcmd>` that checks real binary/SDK availability (`python` + `ultralytics`/`realesrgan`, `@remotion/lambda`, `GEMINI_API_KEY`) and fails with exit `1` when missing.
  4. **Eliminate `src/engines/backend.js` Split:** Remove duplicate mock functions in [`src/engines/backend.js`](../../src/engines/backend.js) (`generateProceduralFoley` `Math.random()` at lines `408, 431, 440`, hardcoded `score: 100` `auditUpstreamSync` at line `798`, `synthesizeComponent`, `applyTweak`). Route all CLI commands through compiled TypeScript modules (`dist-cli/`) built from `src/engines/*.ts`.
  5. **Honest Sync & Beat Telemetry:** Update [`UpstreamSyncEngine.ts`](../../src/engines/sync/UpstreamSyncEngine.ts) to audit `package.json` dependency parity (Remotion version alignment, `@remotion/three`, `@remotion/effects`, `@remotion/motion-blur`) and scan `.js` files for `Math.random()`/`Date.now()`. Fix [`GoogleLyriaMusicEngine.ts:76`](../../src/engines/psychoacoustic/GoogleLyriaMusicEngine.ts#L76) (`const bpm = 128`) to estimate onsets via FFmpeg `ebur128`/energy envelope or tag `{ bpmSource: 'fallback-assumed' }`. Strip `setTimeout` delays from [`MultiStepTrainer.ts:135,145`](../../src/engines/training/MultiStepTrainer.ts#L135).

#### `P0.3` Fix Node `20`/`24` Compatibility, `npm test` & CI Workflows
* **Target Files:** [`package.json`](../../package.json), `tsconfig.cli.json` `[NEW]`, [`bin/test_word_timed_engine.js`](../../bin/test_word_timed_engine.js), `src/compositions/word_timed_proof/words.json` `[NEW]`, [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml)
* **Concrete Changes:**
  1. **Cross-Node CLI Compilation:** Add `tsconfig.cli.json` `[NEW]` (`module: "CommonJS"`, `outDir: "dist-cli"`) and script `"build:cli": "tsc -p tsconfig.cli.json"`. Update [`bin/rea-cli.js`](../../bin/rea-cli.js) and [`bin/test_word_timed_engine.js`](../../bin/test_word_timed_engine.js) to import compiled `./dist-cli/...` modules rather than raw `.ts` files (removing the silent Node `24.12.0`-only crash on CI Node `20` and `engines >= 18`).
  2. **Self-Contained `test_word_timed_engine.js`:** Commit deterministic word fixture `src/compositions/word_timed_proof/words.json` `[NEW]` and update [`bin/test_word_timed_engine.js:120`](../../bin/test_word_timed_engine.js#L120) (or validate both `word_timed_proof` and committed `src/compositions/cinematic_visual/words.json`) so tests pass with zero gitignored `public/audio/` dependencies.
  3. **Real `npm test` & CI Gate:** Replace `"test": "node bin/rea-cli.js --help"` in [`package.json`](../../package.json) with `"test": "npm run build:cli && npx tsc --noEmit && node bin/test_word_timed_engine.js && node bin/test_rea_upgrades.js && node bin/rea-cli.js motion-lint"`. Update [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) to execute `npm test` and scoped asset validation (`node bin/rea-cli.js validate --comp=CinematicVisual16x9`).

#### `P0.4` Root Cleanup & Legacy Asset Quarantine
* **Target Files:** [`src/Root.tsx`](../../src/Root.tsx), [`.gitignore`](../../.gitignore), `scripts/campaigns/legacy/` `[NEW]`
* **Concrete Changes:**
  1. Move the 25+ one-off campaign scripts (`build_and_qa_hybrid_shorts.js`, `capture_hybrid_proofs.py`, `collect_*.py`, `generate_*.py`, `prepare_agentforge_metadata.py`, `publish_*.mjs`, `regenerate_long_thumbs.py`, `render_agentforge_master.py`, `restore_original_thumbnails.mjs`, `run_youtube_ab_test.mjs`, `stage_sprint1_publish_pack.py`, `update_*.mjs`) out of root into `scripts/campaigns/legacy/` `[NEW]`. Delete or `.gitignore` stray root outputs (`test-frame.jpeg`, `vlm-qa-report.json`, `edit-plan.json`).
  2. Partition legacy compositions referencing deleted local media (`clips/scene_*.mp4`, `audio/seismo_paced/*.wav`, `audio/phonk.mp3`) inside [`src/Root.tsx`](../../src/Root.tsx) under `process.env.REA_INCLUDE_LEGACY === '1'` (or restore/prune missing refs) so default `rea validate` evaluates active compositions cleanly.

* **`P0` Verification Gate:**
  * `npm run build:cli && npx tsc --noEmit` → exit `0`
  * `npm test` (on both Node `20` and Node `24`) → exit `0` (`test_word_timed_engine.js` 4/4 suites pass, `test_rea_upgrades.js` 5/5 pass)
  * `node bin/rea-cli.js validate --comp=CinematicVisual16x9` → exit `0`; `rea validate` on a synthetic missing-asset test fixture → exit `1`
  * Root-level file count reduced from `47` → `<= 15` canonical project files

---

### Phase `P1`: Core Engine Upgrades (Level 3 → Level 4–5 Capabilities)

**Global `P1` Dependency Alignment ([`package.json`](../../package.json) & [`remotion.config.ts`](../../remotion.config.ts)):**
* Align all Remotion packages to a single pinned minor (`4.0.543` or latest `4.0.x` matching local `remotion-best-practices` `4.0.543`): `remotion`, `@remotion/cli`, `@remotion/renderer`, `@remotion/bundler`, `@remotion/lambda`, `@remotion/media-utils`, `@remotion/zod-types`, `@remotion/three`, `@remotion/effects`, `@remotion/motion-blur`, `@remotion/paths`, `@remotion/google-fonts`, `@remotion/captions`.
* Add `Config.setChromiumOpenGlRenderer('angle')` in [`remotion.config.ts`](../../remotion.config.ts) (with CLI `--gl=swangle` auto-selected inside Docker/Linux headless CI).
* **Fix Font Determinism ([`src/engines/fonts/DeterministicFontLoader.ts`](../../src/engines/fonts/DeterministicFontLoader.ts)):** Replace raw remote `@import` strings with `@remotion/google-fonts` + bundled local `.woff2` assets gated by `delayRender('fonts')` and `await document.fonts.ready` + `continueRender()` so zero FOUT occurs offline.

#### `P1.1` Three.js / React Three Fiber / WebGL2-WebGPU Shaders & Motion Blur
* **Target Files:** [`src/engines/three/Deterministic3dCanvas.tsx`](../../src/engines/three/Deterministic3dCanvas.tsx), [`src/engines/three/index.ts`](../../src/engines/three/index.ts), `src/engines/three/R3fShaderStage.tsx` `[NEW]`, [`src/engines/visual/Shaders.tsx`](../../src/engines/visual/Shaders.tsx), [`src/engines/visual/GlassRefractionShader.tsx`](../../src/engines/visual/GlassRefractionShader.tsx), [`src/engines/visual/DepthParallaxStage.tsx`](../../src/engines/visual/DepthParallaxStage.tsx), [`src/engines/visual/AudioReactiveMesh.tsx`](../../src/engines/visual/AudioReactiveMesh.tsx), [`src/engines/visual/HybridScreenCompositor.tsx`](../../src/engines/visual/HybridScreenCompositor.tsx), [`src/engines/effects/CanvasEffectsMatrix.tsx`](../../src/engines/effects/CanvasEffectsMatrix.tsx), [`src/engines/shots/ShotDispatcher.tsx`](../../src/engines/shots/ShotDispatcher.tsx), [`bin/rea-shots.js`](../../bin/rea-shots.js)
* **Dependencies:** `three`, `@types/three`, `@react-three/fiber`, `@remotion/three`, `@remotion/effects`, `@remotion/motion-blur`, `@react-three/postprocessing` (or `three/examples/jsm/postprocessing/*` `EffectComposer`, `UnrealBloomPass`, `BokehPass`), optional `three-gpu-pathtracer` + `three-mesh-bvh`.
* **Exact TypeScript Interfaces:**
  ```ts
  // src/engines/three/R3fShaderStage.tsx [NEW] & upgraded Deterministic3dCanvas.tsx
  export interface R3fCameraKeyframe {
    frame: number;
    position: [number, number, number];
    lookAt: [number, number, number];
    fovDeg?: number;
    focusDistance?: number;
    aperture?: number;
  }
  export interface R3fShaderStageProps {
    width: number;
    height: number;
    seed?: number; // Seeds deterministic Three.js UUIDs & tracer/particle buffers
    cameraTrack: R3fCameraKeyframe[];
    bloom?: { enabled: boolean; strength?: number; radius?: number; threshold?: number }; // default 0.4 / 0.5 / 0.85
    bokehDof?: { enabled: boolean; focus?: number; aperture?: number; maxblur?: number };
    pathTrace?: { enabled: boolean; samples?: number; bounces?: number; stableNoise?: boolean }; // L5 opt-in
    children?: React.ReactNode;
  }

  // src/engines/visual/WebGlShaderPipeline.tsx [NEW] (replaces CSS stubs in Shaders.tsx / CanvasEffectsMatrix.tsx)
  export type WebGlEffectKind = 'chromaticAberration' | 'crtScanlines' | 'halftone' | 'radialBlur' | 'directionalMotionBlur' | 'plasmaField';
  export interface WebGlShaderPipelineProps {
    effect: WebGlEffectKind;
    intensity?: number;
    velocityVecPx?: [number, number]; // Drives directional slew blur >=18 px/frame
    clampNanSafe?: boolean;           // Clamps divisions before bloom to prevent black-frame NaN bug
    children?: React.ReactNode;
  }
  ```
* **Key Implementation Rules:**
  1. Strictly forbid R3F `useFrame()`; bind all animations, camera matrices, `AnimationMixer.setTime(frame / fps)`, and GLSL `u_time` to `useCurrentFrame() / fps` inside `<ThreeCanvas>` + `<Sequence layout="none">`.
  2. Run `await gl.compileAsync(scene, camera)` + a 1-pixel readback inside `delayRender()` so SwiftShader/ANGLE renders zero black warm-up frames. Enforce `roughness >= 0.45` on `MeshPhysicalMaterial` to avoid harsh specular white streaks.
  3. Replace `PlasmaAuraShader` 2D canvas (`Shaders.tsx:72`), `GlassRefractionShader.tsx` 3-frame `drop-shadow` toggle, `AudioReactiveMesh.tsx:21` fake sine wave (wire real `@remotion/media-utils` `useAudioData()` + `visualizeAudio()`), and CSS `transition:` strings in `DepthParallaxStage.tsx:56` and `HybridScreenCompositor.tsx:318`.
  4. Wire `<HtmlInCanvas>` + `<HtmlInCanvasMotionBlur samples={8} shutterAngle={180} />` / `@remotion/effects` (`createEffect()`) into [`CanvasEffectsMatrix.tsx`](../../src/engines/effects/CanvasEffectsMatrix.tsx) and expose `'webgl-hero-stage'` in `SUPPORTED_KINDS` ([`bin/rea-shots.js`](../../bin/rea-shots.js)).

#### `P1.2` Topological SVG Morphing, Round-Cap Vector Fixes & Shiki AST Code Morphs
* **Target Files:** [`src/engines/vector/VectorMorphEngine.tsx`](../../src/engines/vector/VectorMorphEngine.tsx), [`src/engines/diagramming/SelfDrawingSvgPath.tsx`](../../src/engines/diagramming/SelfDrawingSvgPath.tsx), [`src/engines/diagramming/KineticCodeWalkthrough.tsx`](../../src/engines/diagramming/KineticCodeWalkthrough.tsx), [`src/engines/shots/StoryAndProcessShots.tsx`](../../src/engines/shots/StoryAndProcessShots.tsx), [`src/engines/cinematic/KineticMotionCurves.ts`](../../src/engines/cinematic/KineticMotionCurves.ts), [`src/engines/shots/ShotDispatcher.tsx`](../../src/engines/shots/ShotDispatcher.tsx), [`bin/rea-shots.js`](../../bin/rea-shots.js)
* **Dependencies:** `flubber`, `@types/flubber`, `shiki`, `@remotion/paths`.
* **Exact TypeScript Interfaces:**
  ```ts
  // src/engines/vector/VectorMorphEngine.tsx (replacing modulo straight L-segment interpolation)
  export interface VectorMorphProps {
    paths: string[];                 // Arbitrary SVG path d="" strings (supports holes & curves)
    durationsFrames?: number[];
    maxSegmentLength?: number;       // Flubber resolution (default 2)
    easing?: 'manimSmooth' | 'heroTilt3D' | 'snappyUi';
    strokeColor?: string;
    fillColor?: string;
  }

  // src/engines/diagramming/ShikiCodeStage.tsx [NEW] (used by upgraded KineticCodeWalkthrough.tsx)
  export type CodeStageMode = 'code-diff' | 'code-morph' | 'code-highlight' | 'code-typing';
  export interface ShikiCodeStageProps {
    states: Array<{ code: string; lang: string; focusLines?: number[]; addedLines?: number[]; removedLines?: number[] }>;
    mode: CodeStageMode;
    theme?: 'one-dark-pro' | 'dracula' | 'github-dark';
    fontSizePx?: number;             // Clamped >= 23px at 1080p
    inactiveLineOpacity?: number;    // 0.25 - 0.40
  }
  ```
* **Key Implementation Rules:**
  1. Add `evalManimSmooth(t, inflection = 10)` ($\text{clip}((\sigma(10(t-0.5)) - \sigma(-5)) / (1 - 2\sigma(-5)), 0, 1)$) to [`KineticMotionCurves.ts`](../../src/engines/cinematic/KineticMotionCurves.ts).
  2. Replace hardcoded `pathLength = 1000` (`SelfDrawingSvgPath.tsx:36`) and `approxLen = 2200` (`StoryAndProcessShots.tsx:130`) with `pathLength={100}`, `strokeDasharray="100 120"`, `strokeDashoffset={interpolate(p, [0, 1], [110, 0])}` to eliminate round-cap end-dot glitches.
  3. Pre-tokenize `shiki` AST output deterministically (`codeToTokens` inside `delayRender()` or compile-time pre-pass), preserving italic/bold style bitflags and animating token position transitions (`code-morph`) with zero CSS `transition` properties. Register `'svg-morph'` and `'shiki-code-morph'` in `SUPPORTED_KINDS`.

#### `P1.3` Real Browser, Mobile App & Cartographic Capture Bridge
* **Target Files:** `src/engines/capture/PlaywrightBeginFrameCapturer.ts` `[NEW]`, `src/engines/capture/MapBakeBridge.ts` `[NEW]`, `bin/rea-capture.js` `[NEW]`, [`bin/rea-cli.js`](../../bin/rea-cli.js), [`src/engines/shots/CinematicShots.tsx`](../../src/engines/shots/CinematicShots.tsx)
* **Dependencies:** `playwright ^1.65.1` (installed), `mediabunny` (WebCodecs muxer), optional `maplibre-gl` (for offline/self-hosted map tile flyover baking).
* **Exact CLI & TypeScript Contract:**
  ```bash
  rea capture <url-or-script.js> [--viewport=1920x1080|430x932] [--dpr=2] [--fps=60] [--mode=beginframe|virtualtime|webcodecs] [--out=public/captures/app.mp4]
  rea bake-map <route.json> [--style=dark|voyager|satellite] [--fps=30] [--out=public/captures/map.mp4]
  ```
  ```ts
  export interface CaptureTelemetrySidecar {
    schemaVersion: '1.0.0';
    fps: number;
    width: number;
    height: number;
    dpr: number;
    videoPath: string;
    cursorWaypoints: Array<{ frame: number; x: number; y: number; click?: boolean; disableSplineSmoothing?: boolean }>;
    focusRects: Array<{ fromFrame: number; toFrame: number; x: number; y: number; w: number; h: number; zoomScale: number }>;
  }
  export interface MapBakeSidecar {
    videoPath: string;
    attributionText: string;
    frames: Array<{ frame: number; zoom: number; center: [number, number]; projectedPins: Record<string, [number, number]> }>;
  }
  ```
* **Key Implementation Rules:**
  1. Capture strictly deterministically via CDP `HeadlessExperimental.beginFrame` (preferred) or `Emulation.setVirtualTimePolicy` (`16.66ms` steps) — never `Page.startScreencast` (drops frames).
  2. Record exact DOM/mouse coordinates into `*.capture.json` (`disableSplineSmoothing: true` during text selection/hover menus) and feed directly into `HeroUiDevice3D` (`AnimatedCursor`) and `CinematicCameraStage` (`focusPoints`).
  3. Enforce `MapBakeBridge` attribution + real tile MP4 baking (`-g 1` all-intra for smooth frame seeking inside Remotion `<OffthreadVideo>`), keeping live SVG borders/routes strictly anchored via `projectedPins` rather than passing raw Natural Earth GeoJSON off as real maps.

#### `P1.4` Hybrid HyperFrames / HTML-Timeline Interoperability Bridge
* **Target Files:** [`scripts/render_hyperframes.js`](../../scripts/render_hyperframes.js), `bin/rea-hyperframes.js` `[NEW]`, `src/engines/hybrid/HyperFramesBridge.tsx` `[NEW]`, [`src/engines/shots/ShotDispatcher.tsx`](../../src/engines/shots/ShotDispatcher.tsx), [`bin/rea-shots.js`](../../bin/rea-shots.js)
* **Dependencies:** `hyperframes` (CLI/runtime via Node `child_process` or optional package) + `playwright ^1.65.1`.
* **Exact Contract:**
  ```bash
  rea hybrid-render <hf-project-dir> [--fps=60] [--chroma=444] [--out=public/captures/hf_scene.mp4]
  ```
  ```ts
  export interface HyperFramesClipShotProps {
    src: string;                 // staticFile('captures/hf_scene.mp4')
    hfDir?: string;              // Optional live preview HTML source folder with index.html + compositions/*.html
    compositionId?: string;      // data-composition-id key in window.__timelines
    livePreviewMode?: 'baked-video' | 'iframe-hf-seek';
  }
  ```
* **Key Implementation Rules:**
  1. **Production Path (`baked-video`):** Invoke HyperFrames' zero-bundler renderer (`--chroma-subsampling 444`, `--docker --strict` optional) or Playwright `hf-seek` driver (`window.__timelines[id].seek(t)` + `e.detail.waitUntil()` + `window.__hf.buildReady`) to produce intra-frame MP4s mounted via `<OffthreadVideo>` inside `CinematicCameraStage` (`shot kind: 'hyperframes-clip'`).
  2. **Studio Live Path (`iframe-hf-seek`):** Inside local Remotion Studio preview, sync an isolated `<iframe>` via `delayRender()` dispatching `hf-seek` per integer frame so any of the ~450 HyperFrames registry blocks (`hyperframes-registry`) can be auditioned before baking.

#### `P1.5` Procedural Lottie / Rive Rigged Actors & `ManimCE` Math Proof Bridge
* **Target Files:** [`src/engines/vector/DeterministicLottiePlayer.tsx`](../../src/engines/vector/DeterministicLottiePlayer.tsx), [`src/engines/vector/index.ts`](../../src/engines/vector/index.ts), `src/engines/vector/DeterministicRivePlayer.tsx` `[NEW]`, `src/engines/bridges/ManimBridge.ts` `[NEW]`, `bin/rea-manim.js` `[NEW]`, [`bin/rea-shots.js`](../../bin/rea-shots.js)
* **Dependencies:** `@lottiefiles/dotlottie-web` (or `lottie-web`), `@rive-app/canvas`, optional system Python + `manim` (`ManimCE`, never `ManimGL`).
* **Exact TypeScript & CLI Contracts:**
  ```ts
  // Upgraded DeterministicLottiePlayer.tsx (replaces hardcoded star/circle SVG)
  export interface DeterministicLottiePlayerProps {
    src?: string;                    // staticFile('lottie/actor.lottie') or .json
    animationData?: LottieAnimationData;
    speed?: number;
    loop?: boolean;
    renderer?: 'svg' | 'canvas';
  }

  // src/engines/vector/DeterministicRivePlayer.tsx [NEW]
  export interface DeterministicRivePlayerProps {
    src: string;                     // staticFile('rive/character.riv')
    artboard?: string;
    stateMachine?: string;
    inputsAtFrame?: (frame: number, fps: number) => Record<string, number | boolean>;
  }
  ```
  ```bash
  rea manim <scene.py> <SceneClass> [--fps=60] [--transparent] [--out=public/captures/manim_proof.mov]
  ```
* **Key Implementation Rules:**
  1. `DeterministicLottiePlayer` must initialize `lottie-web` / `DotLottie` with `autoplay: false, loop: false`, block initial frame paint via `delayRender()`, and seek deterministically via `goToAndStop(targetFrame, true)` / `setFrame(targetFrame)`. Throw an explicit validation error if neither `animationData.layers?.length` nor `src` is valid (never silently render a spinning star).
  2. `rea manim` strictly validates against `ManimGL` syntax imports (`from manimlib import`), enforces `ManimCE` (`from manim import *`), exports transparent `.mov` / PNG sequence + `*.manim.json` duration/LaTeX bounding-box sidecar, and wires into `'manim-proof'` in `ShotDispatcher.tsx`.

* **`P1` Verification Gate:**
  * `0` stubbed shader/3D/vector mocks remain (`Shaders.tsx`, `GlassRefractionShader.tsx`, `Deterministic3dCanvas.tsx`, `DeterministicLottiePlayer.tsx`, `VectorMorphEngine.tsx`, `CanvasEffectsMatrix.tsx` all backed by real `three`, `@remotion/effects`, `flubber`, `dotlottie`/`lottie-web`, `shiki`)
  * `rea capture` produces deterministic `60fps` MP4 + `*.capture.json` from a local HTML/app target
  * `rea hybrid-render` compiles `hyperframes-reel/` cleanly and composites inside `CinematicCameraStage`
  * Out-of-order seek test renders frames `120 -> 0 -> 120` across WebGL `<ThreeCanvas>`, `flubber`, `dotLottie`, and `HyperFrames` clips with **0-byte** PNG/SHA-256 variance

---

### Phase `P2`: Level 4–5 Director, Prompting & Multi-Agent Skill Architecture

**Goal:** Align Antigravity, Claude Code, and OpenAI ChatGPT/Codex onto a single spec-first, anti-slop workflow backed by real TypeScript AST synthesis rather than string-replace hacks.

#### `P2.1` Spec-First Storyline + Numeric `SPEC.md` / `spec.schema.json` Gate
* **Target Files:** `src/schemas/VideoSpecSchema.ts` `[NEW]`, `bin/rea-spec.js` `[NEW]`, [`bin/rea-cli.js`](../../bin/rea-cli.js)
* **Contract (`rea spec init` / `rea spec validate <spec.json>`):**
  * Requires `STORYLINES.md` (3 divergent visual worlds/forms for videos `>15s`) and a Zod-validated `spec.json` encoding exact hex colors, typography sizes (`>=23px` desktop code, `>=28px` portrait captions), spring role presets, overlay budgets (`<=5` headline words, `<=3` kicker words, `<=10` non-caption words), interrupt cadence (`1.8–3.0s`), and explicit `antiTropeAck` banning AI defaults (dark void + glowing orbs, 3-card grids, `translateY+fade` repeats, idle text wobble).
  * `rea compile-shots` checks `spec.json` constraints automatically if present alongside `shots.json` (and warns/fails when headline strings exceed `<=5` words before React rendering even starts).

#### `P2.2` Cross-Platform Agent Skills & Rules Unification
* **Target Files:** [`AGENTS.md`](../../AGENTS.md), [`.gemini/config/skills/remotion-dastras/SKILL.md`](../../.gemini/config/skills/remotion-dastras/SKILL.md), [`.gemini/config/skills/remotion-dastras/rules/cinematic-visual-storytelling.md`](../../.gemini/config/skills/remotion-dastras/rules/cinematic-visual-storytelling.md), [`.gemini/config/skills/remotion-dastras/skills/cinematic-motion/SKILL.md`](../../.gemini/config/skills/remotion-dastras/skills/cinematic-motion/SKILL.md), `CLAUDE.md` `[NEW]`, `.claude/skills/rea-video/SKILL.md` `[NEW]`, `docs/prompts/CODEX_MANIM_DIRECTOR.md` `[NEW]`
* **Exact Architecture per Ecosystem:**
  1. **Google Antigravity (`.gemini/config/skills/remotion-dastras/`):** Add modular sub-skills (`webgl-3d/SKILL.md`, `svg-morph-manim/SKILL.md`, `capture-first/SKILL.md`, `audio-microsync/SKILL.md` `[NEW]`), keeping every skill/rule file well under Antigravity's `24,000` byte cap. Note that `handleInstallSkill()` (`bin/rea-cli.js:1088`) already copies `remotion-dastras/` recursively via `fs.cpSync`, whereas Antigravity's skill loader only auto-scans top-level `~/.gemini/config/skills/<name>/SKILL.md` directories (not nested `remotion-dastras/skills/*/SKILL.md` paths); therefore either index every sub-skill explicitly in `remotion-dastras/SKILL.md` Progressive Disclosure or update `handleInstallSkill()` to also expose/link promoted top-level skill directories (`~/.gemini/config/skills/rea-<subskill>/SKILL.md`).
  2. **Anthropic Claude Code (`CLAUDE.md` + `.claude/skills/rea-video/SKILL.md` `[NEW]`):** Mirror `remotion-dev/skills` (`4.0.543`) best practices—leaf-scoped `useCurrentFrame()`, Studio-editable inline `interpolate()` with individual `scale`/`translate`/`rotate` properties + `output: 'perceptual-scale'`, `<Interactive.Div>`, `CalculateMetadataFunction`, and WebMCP Studio live controls—paired with `rea` CLI gates (`rea words --tighten`, `rea compile-shots`, `rea check`).
  3. **OpenAI ChatGPT & Codex (`AGENTS.md` + `docs/prompts/CODEX_MANIM_DIRECTOR.md` `[NEW]`):** Encode the `Code2Video` **Planner → Coder (scope-guided auto-fix) → VLM Critic** loop, strict `ManimCE`-only API constraints (banning `ManimGL` `Mobject` drift), and LaTeX bounding-box validation prior to Remotion compositing.

#### `P2.3` Real TypeScript Compiler AST Synthesis, Tweaking & Audio Micro-Sync
* **Target Files:** [`src/engines/interactive/ConversationalTweakEngine.ts`](../../src/engines/interactive/ConversationalTweakEngine.ts), [`src/engines/generative/DynamicComponentSynthesizer.ts`](../../src/engines/generative/DynamicComponentSynthesizer.ts), [`src/engines/audio/wordTimingCore.js`](../../src/engines/audio/wordTimingCore.js), [`src/engines/audio/wordTimingCore.d.ts`](../../src/engines/audio/wordTimingCore.d.ts), [`bin/rea-word-timing.js`](../../bin/rea-word-timing.js)
* **Concrete Upgrades:**
  1. **`ConversationalTweakEngine.ts`:** Replace fragile regex `.replace()` calls (`lines 29–63`) with TypeScript Compiler AST (`ts.createSourceFile` + `ts.visitEachChild`) targeting exact JSX attributes, `spring()` config object literals, and `WorldCameraRig` props, followed by `tsc --noEmit` validation before writing.
  2. **`DynamicComponentSynthesizer.ts`:** Rewrite `saas`, `data`, `tech`, and `abstract` code generators to emit `CinematicCameraStage` + `HeroUiDevice3D` / `VisualStreamDiagram` / `R3fShaderStage` / `ShikiCodeStage` compositions (`<=5`-word overlays, zero dark glassmorphic box grids).
  3. **Audio Micro-Sync & Alignment Expansion (`wordTimingCore.js` & `rea-word-timing.js`):**
     * Add `sfxPeakLagFrames` (`default: 1`, `+1 frame` peak-after-visual cut per HyperFrames `sound.md`) and `preHitLeadSec` (`0.04–0.19s` anticipation window) into `scheduleDebouncedSfx` / `resolveShotTimeline`.
     * Enforce EBU R128 `-16..-14 LUFS` **and `-1.0 dBTP` true-peak ceiling** (`loudnorm=I=-14:TP=-1.0:LRA=7`) in `bin/rea-word-timing.js`.
     * Add `--align=whispercpp|webgpu` fallback in `bin/rea-word-timing.js` so Gemini Flash TTS (`@google/genai`, sub-100ms TTFB, no native timestamps) or raw user audio runs `silencedetect=noise=-35dB:d=0.6` pre-trimming + local `whisper.cpp`/`@remotion/whisper-webgpu` forced word alignment cleanly.

* **`P2` Verification Gate:**
  * `rea spec validate` rejects `>5`-word headlines or missing `SPEC.md` invariants with exit `1`
  * `rea generate "Zero-Copy IPC" --archetype=saas` emits TSX passing `tsc --noEmit`, `rea motion-lint`, and `rea check` with `0` boxitis errors
  * `rea install-skill` exposes/links sub-skills for top-level Antigravity discovery (or indexes them in `SKILL.md` Progressive Disclosure, all `<24 KB`), and `rea words` emits `-14 LUFS / <= -1.0 dBTP` audio + `+1f` SFX alignment metadata

---

### Phase `P3`: Automated Visual Critic, Optical Pixel-Delta & Audio-Beat QA

**Goal:** Match and surpass HyperFrames `check --json` + `Code2Video` VLM Critic loops natively inside `antigravity-remotion-skills`.

#### `P3.1` Real TypeScript AST `motion-lint` & Strict `audit-polish`
* **Target Files:** [`scripts/motion-lint.js`](../../scripts/motion-lint.js), [`scripts/polish-and-overflow-lint.js`](../../scripts/polish-and-overflow-lint.js)
* **Concrete Upgrades:**
  1. Replace regex-only scanning in [`scripts/motion-lint.js`](../../scripts/motion-lint.js) with TypeScript Compiler API AST traversal across `src/**/*.{ts,tsx,js}`:
     * Flag **all** inline/object `transition` or `animation` style properties (fixing the miss on `transition: 'all 0.08s ease'` at `ReaMasterShowcase.tsx:203` and `DepthParallaxStage.tsx:56`).
     * Flag `Math.sin`/`Math.cos` expressions inside `transform` props of ancestors containing typography (`<h1-h6|p|span|code|pre>`).
     * Flag fractional `scale()` without settle clamps, `fontWeight` changes inside flex caption spans, numeric tickers missing `fontVariantNumeric: 'tabular-nums'`, and unguarded shader divisions risking `NaN` black frames.
  2. Update [`scripts/polish-and-overflow-lint.js`](../../scripts/polish-and-overflow-lint.js) to trace imported wrapper components (`WordTimedMovie`, `ShotRenderer`, `CinematicShots`), require explicit `--allow-muted` waivers instead of printing `23/67 MUTED` and exiting `0`, and return exit code `1` on failures.

#### `P3.2` Single-Browser Playwright `rea check` Gate (`HyperFrames` Parity)
* **Target Files:** `bin/rea-check.js` `[NEW]`, `src/engines/qa/BrowserDomAuditor.ts` `[NEW]`, [`bin/rea-cli.js`](../../bin/rea-cli.js)
* **Exact CLI & Output Contract:**
  ```bash
  rea check <CompId> [--shots=timeline.json] [--motion-spec=comp.motion.json] [--review] [--json]
  ```
  ```ts
  export interface ReaCheckReport {
    compositionId: string;
    passed: boolean;
    determinismSeekSha256Match: boolean; // Evaluates frames [F_mid, 0, F_mid] -> requires 0-byte delta
    craftFindings: Array<{
      code: 'first_frame_empty' | 'dead_stretch' | 'boxitis_overflow' | 'word_cap_exceeded' | 'wcag_contrast' | 'content_overlap' | 'escaped_container' | 'safe_zone_collision' | 'text_below_floor' | 'motion_assertion_failed';
      severity: 'error' | 'warning';
      timeSec: number;
      frame: number;
      selector?: string;
      bbox?: { x: number; y: number; w: number; h: number };
      suggestedColor?: string;
      croppedSnapshotPath?: string; // finding-NN-<code>.png zoomed around bbox
      message: string;
    }>;
    reviewSheets?: { beatsPath: string; seamsPath: string; phone360Path: string };
  }
  ```
* **Key Implementation Checks (Single Playwright Browser Session at `8 FPS` Sweep):**
  1. **Out-of-Order Determinism Probe:** Render `[F_mid, 0, F_mid]` in the same Chromium page and assert **SHA-256 pixel-buffer identity** between both `F_mid` captures.
  2. **DOM Bounding-Box & Safe-Zone Geometry:** Query `getBoundingClientRect()` on visible text, badges, and containers to detect overlaps, clipped overflows, text below `23px` (desktop code) / `28px` (portrait captions), `>5`-word headlines / `>10`-word non-caption overlays, `>35%` bordered card canvas fill ("boxitis"), and `1080×1920` placement outside the `860×1280` universal safe box (`top >=220px`, `bottom >=420px`, `right >=160px`, `left >=60px`).
  3. **Live Computed WCAG Contrast + `suggestedColor`:** Compute real contrast between computed foreground color and resolved background (`brandThemeCore.js` `getContrastRatio`) across 8+ sampled beats and emit exact `suggestedColor` meeting `4.5:1` / `3.0:1`.
  4. **Sidecar `*.motion.json` Assertions:** Support declarative assertions (`appearsBy`, `staysInFrame`, `keepsMoving`, `settledAt1x`, `before`) similar to HyperFrames `motion.md`.
  5. **Automated Review Sheets (`--review`):** Emit `review-beats.jpg`, `review-seams.jpg` (`±0.2s` at every cut), **`review-phone.jpg` (`360px` mobile width)**, and cropped `finding-NN-<code>.png` images for VLM inspection.

#### `P3.3` Upgraded `mean-art-director.js` + `Code2Video` VLM Critic & Audio QA
* **Target Files:** [`src/engines/studio/mean-art-director.js`](../../src/engines/studio/mean-art-director.js), `bin/rea-audio-qa.js` `[NEW]`, [`bin/rea-cli.js`](../../bin/rea-cli.js)
* **Concrete Upgrades:**
  1. **Fix `mean-art-director.js` Measurement Bugs:**
     * Replace `bgR = data[0]` top-left single-pixel background assumption (`line 89`) with **border-perimeter median + 4-quadrant histogram mode** and compute Sobel edge-density occupancy alongside color delta so radial gradients cannot spoof `>=75%` occupancy.
     * Fix `is9x16` (`line 135`) so empty `{}` props do not default to `9:16`; require explicit composition metadata (`width`, `height`) from Remotion config.
     * Drop `--video` frame sampling step from `1.5s` (`line 138`) to `0.5s` (catching brief black/blank seam flashes and confirming `maxStaticDurationSec <= 3.0s`).
     * Pass `finding-NN-<code>.png` zoomed bbox crops + `SPEC.md` rules to `gemini-2.5-pro` (`Code2Video` VLM Critic pattern) so structured JSON `fixes[]` directly patch `shots.json` or TSX AST props and re-run up to 3 attempts.
  2. **Strict Audio Mastering & Beat-Sync Gate (`rea smoke-audio --strict` / `rea audio-qa`):** Verify integrated `-16..-14 LUFS`, `<= -1.0 dBTP` true peak (FFmpeg `ebur128=peak=true`), opening 3s speech signal (`> -55 dB`), trailing silence (`<= 0.25s` on Shorts), and compare FFmpeg `astats`/onset peaks against `compiled_timeline.json` `sfx[]` frames to verify `+1 frame` transient micro-lag.

* **`P3` Verification Gate:**
  * Intentionally injected defects (`transition: 'all'`, low-contrast `#444` text on `#333`, `9:16` text at `y=1750px`, `>3.5s` static frame, non-deterministic `Math.random()`, `-0.2 dBTP` clipping audio) all fail `rea motion-lint` / `rea check` / `rea audio-qa` with exit `1` and precise JSON diagnostics
  * `CinematicVisual16x9` and `CinematicVisualShorts` pass `rea check --review --json` with `0` errors and `determinismSeekSha256Match: true`

---

### Phase `P4`: Benchmark Suite & Continuous Regression Harness

**Goal:** Measure visual craft, rendering throughput, determinism, audio mastering, and VLM comprehension objectively on every change.

#### `P4.1` 6-Composition Canonical Multi-Engine Benchmark Suite
* **Target Files:** `benchmarks/README.md` `[NEW]`, `benchmarks/suite.manifest.json` `[NEW]`, `benchmarks/compositions/` `[NEW]` (registered under `<Folder name="Benchmarks">` in [`src/Root.tsx`](../../src/Root.tsx) when `REA_BENCHMARKS=1`)
* **Six Reference Benchmarks (Covering Styles 1–8 & Levels 4–5):**
  1. `BenchSaas3dLaunch` (`1920×1080`, `60fps`, `25s`): `<ThreeCanvas>` + `MeshPhysicalMaterial` + `BokehPass` + `HeroUiDevice3D` + `<HtmlInCanvasMotionBlur>`
  2. `BenchScreenStudioApp` (`1920×1080`, `60fps`, `20s`): Playwright `BeginFrame` live DOM capture + `*.capture.json` Catmull-Rom cursor + `1.8x` focal push-in + directional slew blur
  3. `BenchShikiCodeExplainer` (`1920×1080`, `60fps`, `25s`): Fireship-tempo (`190 WPM`) `rea words --tighten` + `ShikiCodeStage` AST `code-diff`/`code-morph` (`>=23px` font) + `+1f` mechanical SFX
  4. `BenchFlubberManimProof` (`1920×1080`, `60fps`, `30s`): `Flubber` SVG morphs + `ManimCE` `TransformMatchingTex` transparent overlay + `VisualStreamDiagram` Bezier $B(t)$ flows
  5. `BenchHyperFramesHybrid` (`1920×1080`, `60fps`, `20s`): HyperFrames HTML/GSAP composition rendered via `rea hybrid-render --chroma=444` and sequenced in `CinematicCameraStage`
  6. `BenchShortsRetention9x16` (`1080×1920`, `60fps`, `22s`): `860×1280` universal safe-zone + `DotLottie`/`Rive` character take + zero-reflow synced captions + `-14 LUFS / -1 dBTP` audio

#### `P4.2` Automated Benchmark Runner & Telemetry Ledger
* **Target Files:** `scripts/run-benchmarks.js` `[NEW]`, `reports/benchmarks/baseline.json` `[NEW]`, [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml)
* **Measured Metrics & Hard Pass Thresholds (`rea benchmark [--suite=fast|full]`):**

| Benchmark Metric | Target Pass Threshold | Measurement Tooling |
| :--- | :--- | :--- |
| **Out-of-Order Seek Determinism** | `100%` (`0` SHA-256 pixel diffs across `[F_mid, 0, F_mid]`) | `rea check --json` Playwright readback |
| **Render Throughput & RAM Ceiling** | DOM/Shader `>= 8 FPS` local @ 1080p; `<= 450 MB` / tab (HyperFrames `<= 256 MB` / worker) | Node `process.memoryUsage()` + Chromium CDP metrics + wall-clock timer |
| **Layout, Contrast & Safe-Zone Gate** | `0` WCAG AA failures, `0` DOM overlaps, `0` `9:16` safe-zone breaches, `<= 5` headline words, `<= 3.0s` max static hold | `rea check --json` (`8 FPS` sweep + `360px` phone check) |
| **Audio Mastering & Sync Gate** | `-16.0` to `-14.0 LUFS`, `<= -1.0 dBTP`, trailing silence `<= 0.25s` (Shorts), SFX lag `+1f ± 1f` | `rea audio-qa` (FFmpeg `ebur128`, `astats`, `silencedetect`) |
| **VLM Visual Critic (`Code2Video`)** | Mean Grade `>= A-` (`>= 8.5/10`), `<= 1` auto-repair pass, `100%` `review-phone.jpg` legibility | Upgraded `mean-art-director.js` (`gemini-2.5-pro` on beats + cropped `finding-NN` boxes) |

* **CI Integration Strategy:** PRs run `fast` tier (`build:cli`, `tsc`, unit tests, AST `motion-lint`, `rea check` on 2 lightweight compositions); `main` pushes / nightly schedule run `full` 6-benchmark suite + upload `reports/benchmarks/latest.json` and `review-phone.jpg` artifacts.

---

## 3. Dependency & Migration Summary Matrix

| Phase | New / Updated Dependencies | Primary Repo Surface Touched | Key Unlock |
| :---: | :--- | :--- | :--- |
| **`P0`** | `tsc` CLI build (`tsconfig.cli.json` `[NEW]`) | `bin/rea-cli.js`, `package.json`, `ci.yml`, `Root.tsx`, `backend.js` (retired) | Truthful `EXIT:1` gates, Node 20/24 parity, zero fake `9.8/10` / `Grade A+`, clean root |
| **`P1`** | `remotion@4.0.543`, `@remotion/three`, `three`, `@react-three/fiber`, `@remotion/effects`, `@remotion/motion-blur`, `flubber`, `shiki`, `@lottiefiles/dotlottie-web`, `@rive-app/canvas`, `mediabunny`, optional `manim` / `maplibre-gl` | `src/engines/{three,visual,effects,vector,diagramming,fonts}/`, `src/engines/{capture,hybrid,bridges}/` `[NEW]` | True 3D/GLSL/DoF shaders, topological morphs, Shiki diffs, Playwright `BeginFrame` + HyperFrames + Manim + Rive/Lottie |
| **`P2`** | `zod` (installed), `typescript` AST compiler API | `AGENTS.md`, `CLAUDE.md` `[NEW]`, `.gemini/config/skills/remotion-dastras/`, `DynamicComponentSynthesizer.ts`, `ConversationalTweakEngine.ts`, `wordTimingCore.js` | Numeric `SPEC.md`, cross-agent Antigravity/Claude/Codex parity, AST edits, `+1f` audio micro-sync |
| **`P3`** | `playwright ^1.65.1` (installed), `@google/genai` (installed), bundled FFmpeg | `scripts/motion-lint.js`, `scripts/polish-and-overflow-lint.js`, `bin/rea-check.js` `[NEW]`, `mean-art-director.js` | Single-browser `8 FPS` WCAG + bbox + `t=4,0,4` seek check + `360px` phone review + VLM self-repair |
| **`P4`** | None beyond `P0–P3` | `benchmarks/` `[NEW]`, `scripts/run-benchmarks.js` `[NEW]`, `.github/workflows/ci.yml` | Quantitative L4–L5 regression tracking (FPS, RAM, determinism, LUFS, VLM rubric) |
