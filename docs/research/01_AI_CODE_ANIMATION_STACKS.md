# AI Code-to-Animation Stacks & Rendering Architectures (2025–2026)

> **Author:** `@stack-scout` (AI Code-to-Animation Stack Scout)  
> **Companion Machine Dataset:** [`data_stacks_catalog.json`](./data_stacks_catalog.json)  
> **Repo Baseline Context (Read-Only):** [`AGENTS.md`](../../AGENTS.md), [`package.json`](../../package.json), [`.gemini/config/skills/remotion-dastras/SKILL.md`](../../.gemini/config/skills/remotion-dastras/SKILL.md)  
> **Source Provenance Convention:** Every claim and architectural detail below is explicitly tagged **`[Local Source]`** (verified directly in files inspected on this machine/repo) or **`[Web Source]`** (retrieved via web search across GitHub, arXiv, X/Twitter, YouTube, and vendor engineering docs).

---

## 1. Executive Landscape: Why AI Video Shifted to "Video-as-Code"

In 2025–2026, production teams, open-source developer ecosystems, and academic labs converged on **code-centric deterministic video generation** instead of raw pixel-diffusion generators (Sora, Veo, Wan) for product launches, technical explainers, STEM proofs, and SaaS demos **`[Web Source]`**. Pixel models hallucinate UI labels, warp mathematical notation, and cannot guarantee exact frame reproducibility or targeted parameter edits; code-based engines compile deterministic state graphs (React DOM, HTML/GSAP, Canvas 2D/WebGL, Three.js, or Python/Manim) into pixel-exact MP4s via headless Chromium, Cairo, or hardware WebCodecs **`[Local Source]`** **`[Web Source]`**.

### Key Headline Findings
1. **Two Distinct Web Video Paradigms Now Compete Directly:**
   - **React/JSX Pure-Function Frame Trees (`Remotion`):** Best for component reuse, Zod-typed SaaS batching, AWS Lambda fan-out (up to 200 concurrent Lambdas), and Studio visual editing, at the cost of per-frame React reconciliation and Chromium Blink layout overhead **`[Local Source]`** **`[Web Source]`**.
   - **Zero-Bundler HTML/CSS/GSAP (`HyperFrames`, Apache 2.0 by HeyGen):** Strips React and bundler complexity so LLMs author plain HTML `<template>` scenes + paused GSAP timelines (`window.__timelines`) + custom `hf-seek` hooks, paired with the strongest pre-render automated QA gate (`check --json`, WCAG contrast auto-suggestions, `*.motion.json` seek assertions, 8 fps craft sweep, and 360 px mobile legibility sheets) **`[Local Source]`** **`[Web Source]`**.
2. **Canvas-First & Multi-Agent VLM Loops Outperform Naive Prompting:**
   - **Motion Canvas / Revideo** eliminate DOM reflow completely via ES6 generator stepping (`yield*`), delivering `60+ FPS` live previews and MIT-licensed headless automation **`[Web Source]`**.
   - **Code2Video (`arXiv:2510.01174`)** proves that adding a **Planner → Coder → VLM Critic** loop improves Manim video quality by **up to 40%** over direct code-gen baselines and raises `TeachQuiz` comprehension from **55.0 to 88.1** **`[Web Source]`**.
3. **Critical Repo Baseline Delta (`antigravity-remotion-skills` v2.4.0):**
   - Our repo has strong bespoke audio-first (`Edge TTS WordBoundary` + FFmpeg silence tightener in [`bin/rea-word-timing.js`](../../bin/rea-word-timing.js)) and cinematic split-plane rules ([`AGENTS.md`](../../AGENTS.md), [`cinematic-visual-storytelling.md`](../../.gemini/config/skills/remotion-dastras/rules/cinematic-visual-storytelling.md)), **but** [`package.json`](../../package.json) pins `remotion ^4.0.0` alongside `@remotion/lambda ^4.0.543` and omits `@remotion/three`, `three`, `@remotion/effects`, `@remotion/motion-blur`, `@remotion/whisper-webgpu`, and `gsap` **`[Local Source]`**.

---

## 2. AI Ecosystem Deep-Dives (Prompt → Code → Render)

### 2.1 Anthropic Claude Ecosystem (Claude Motion, Claude Code, Remotion Skills & MCP)

Anthropic and its developer ecosystem operate two complementary code-to-video tracks:

| Track | Surface & Access | Underlying Runtime | Prompt → Edit → Export Workflow | Provenance |
| :--- | :--- | :--- | :--- | :--- |
| **Claude Motion (Beta)** | Claude Web / Desktop **Artifacts** tab (Team & Enterprise plans) | Seekable code-driven timeline engine inside Artifacts | Upload report/CSV/brief → prompt explainer → conversational edits → native **Export → MP4** frame-by-frame capture | `[Web Source]` |
| **Claude Code + Remotion** | Terminal / IDE (`remotion-dev/skills`, ~9.1k GitHub stars; `remotion-dev/claude-code-plugin`) | Remotion 4.x (`React 18+`, `useCurrentFrame()`, `interpolate()`, `spring()`) | `npx create-video@latest --skills` → `npx remotion studio` → prompt `/remotion-create` / `/remotion-markup` → `npx remotion render` | `[Local Source]` + `[Web Source]` |
| **Claude + GSAP / SVG / Three.js** | Artifacts preview or local Playwright/HTML bridge | HTML5/SVG + GSAP timelines or Three.js/R3F | Prompt interactive SVG/GSAP Artifact (Cassie Evans / Webflow pattern); Pro/Free users export MP4 via external headless frame capture | `[Web Source]` |
| **Remotion MCP Bridges** | Community MCP UI apps (`mcp-use/remotion-mcp-app`) | Remotion + Vite/ESBuild + `@remotion/player` | Agent writes JSX to MCP server → server compiles live `<Player>` UI inline inside chat | `[Web Source]` |

#### Exact Architecture & Why Remotion Chose Agent Skills Over MCP
* **Skills Architecture (`remotion-dev/skills`):** Locally installed at `C:\Users\win10\.gemini\config\skills\remotion-best-practices\SKILL.md` (**version `4.0.543`**) **`[Local Source]`**. Uses a thin router (`SKILL.md`) linking domain modules: `remotion-create`, `remotion-markup` (effects, 3D, `<HtmlInCanvas>`, `<HtmlInCanvasMotionBlur>`, maps, transitions, voiceover, sfx), `remotion-studio`, `remotion-render`, `remotion-captions`, `remotion-saas`, and `remotion-multimedia` **`[Local Source]`**.
* **Skills vs. MCP Rationale:** Remotion's official documentation explicitly prioritizes **Agent Skills** (`npx remotion skills add` / `npx skills add remotion-dev/skills`) over Model Context Protocol servers because video engineering depends on rapid local file edits, TypeScript compiler feedback, Zod prop schemas, and live Remotion Studio previewing (which now exposes **WebMCP tools** natively in Studio per `remotion-best-practices/SKILL.md` L68) rather than remote RPC calls **`[Local Source]`** **`[Web Source]`**.
* **Studio-Editable Markup Contract (`remotion-markup/REFERENCE.md` v4.0.543):**
  * Keep `useCurrentFrame()` scoped to the smallest leaf component to prevent full-tree frame re-renders.
  * Keep `interpolate()` inline inside JSX `style` props and prefer individual CSS properties (`scale`, `translate`, `rotate`) plus `output: 'perceptual-scale'` so Remotion Studio can reverse-parse keyframes into interactive GUI handles **`[Local Source]`**.
  * Wrap editable blocks in `<Interactive.Div>` and use `CalculateMetadataFunction` for dynamic audio-locked durations **`[Local Source]`**.

**Pros & Cons:**
* **Pros:** Best React/Tailwind/shadcn UI reuse; mature SaaS rendering (`<Player>`, Lambda, Vercel, Cloudflare Containers); first-class WebGL2/WebGPU `@remotion/effects` (`blur`, `lut`, `chromaticAberration`, `pageTurn`, custom `createEffect()`) and `<HtmlInCanvasMotionBlur>` **`[Local Source]`** **`[Web Source]`**.
* **Cons:** React reconciliation + Blink DOM layout per frame slow local CPU rendering; commercial seat license (>3 users); `<HtmlInCanvas>` requires Chrome 149+ `#canvas-draw-element` flag for live preview; Claude Motion native MP4 export is restricted to Team/Enterprise tiers **`[Local Source]`** **`[Web Source]`**.

---

### 2.2 Google Antigravity (AGY) + HyperFrames Ecosystem (`heygen-com/hyperframes`)

Inspected directly across 13 local skill/reference files under `C:\Users\win10\.agents\skills\` and cross-checked with GitHub/blog sources, **HyperFrames** (Apache 2.0, by HeyGen) is purpose-built for coding agents (`Write HTML. Render video. Built for agents.`) **`[Local Source]`** **`[Web Source]`**.

#### Core HTML-to-Video Architecture & Render Contract
* **Zero-Bundler DOM + GSAP Timeline:** Root `index.html` declares `data-composition-variables` JSON schemas, canvas dimensions (`data-width`, `data-height`, default `1920x1080` @ `30fps`), `data-duration`, and mounts sub-compositions from `compositions/*.html` (each wrapped inside a `<template>` with `#root` styling and `inset: 0`) **`[Local Source]`**.
* **Paused Timeline & `hf-seek` Protocol (`runtimes.md`):**
  * GSAP scenes build a paused timeline and register `window.__timelines["<data-composition-id>"] = tl` **last** (after async `document.fonts.ready` or mesh builds, else renders blank).
  * Inside sub-compositions, tweens **must** use `gsap.fromTo()` rather than `gsap.from()` because re-seeking drifts `from()` start states **`[Local Source]`**.
  * Custom engines (Three.js, WebGPU, p5, Canvas 2D) bind to `window.addEventListener("hf-seek", (e) => { renderAt(e.detail.time); e.detail.waitUntil(promise); })` and register heavy async setup (e.g., `await renderer.compileAsync(scene, camera)`) via `window.__hf.buildReady["<key>"]` **`[Local Source]`**.
  * `Date.now()` and `performance.now()` return frozen seek time during capture; `requestAnimationFrame`, unseeded `Math.random()`, `scheduler.yield()`, `repeat: -1`, and CSS `transition` / `transform` conflicts on GSAP targets are banned **`[Local Source]`**.
* **Multi-Runtime Coverage:** Natively coordinates CSS `@keyframes` (finite iterations + `animation-fill-mode: both`), WAAPI (`element.animate(...); pause()`), dotLottie (`@lottiefiles/dotlottie-web` local ESM + WASM pushed to `window.__hfLottie`), `anime.js v4` (`window.__hfAnime` + `anime.createSeededRandom`), and Three.js/WebGPU **`[Local Source]`**.
* **Headless Capture & Encoding (`preview-render.md`):**
  * Defaults to Chrome **`HeadlessExperimental.beginFrame`** (falls back to `screenshot capture` on Linux software GL without `chrome-headless-shell` or under `--resolution` supersampling via `deviceScaleFactor`) **`[Local Source]`** **`[Web Source]`**.
  * Spawns parallel Chrome workers (`--workers auto`, **~256 MB RAM per worker**) and supports `--chroma-subsampling 444` (yuv444p lossless PNG capture for crisp colored UI/code text), `--docker --strict` (byte-identical cross-host output), `--gpu` (NVENC/VideoToolbox/VAAPI/QSV), and cloud targets (`cloud`, `lambda`, `cloudrun`) **`[Local Source]`**.

#### Registry, Quality Gates, `reverse-any-video`, and `style-sampling`
* **450-Item Source Registry (`hyperframes-registry`):** Search via `npx hyperframes catalog --query ...` (local keyword tier or opt-in **~33 MB** `--on-device` semantic index) and install editable HTML/GSAP source directly into `compositions/` (`npx hyperframes add <name>`). Includes transitions (`beat-freeze-cut`, `chromatic-radial-split`), HUDs (`camcorder-hud`), code diffs (`code-diff`), charts (`bar-chart-race`), and 3D/shaders (`app-showcase`, `aurora`, `ascii-render-pass`, `browser-device-stage`) **`[Local Source]`**.
* **Story & Numeric Spec Workflow (`story.md`, `spec.md`, `look.md`):** Before coding films `>15s`, agents draft `STORYLINES.md` (3 divergent worlds/devices/forms) and `SPEC.md` converting vague adjectives (`"premium"`, `"modern"`, `"cinematic"`) into concrete hex/px/%/curve numbers and explicitly banning AI defaults (dark void + glowing orbs, floating particles, cream-serif-mono pill templates, `translateY + fade` repeats, 3-card rows) **`[Local Source]`**.
* **Automated Multi-Modal QA (`lint-validate-inspect.md`, `review.md`):**
  * `npx hyperframes check --json` runs static linting + a single Chrome session sweeping at **8 FPS** (`craft`: `line_unread`, `dead_stretch >3s`, `text_below_floor <2.6% short side`, `first_frame_empty`, `film_silent >15s`) + **WCAG AA contrast** (`4.5:1` normal / `3:1` large with computed `suggestedColor`) + layout geometry (`content_overlap`, `escaped_container`, `connector_detached`, `--caption-zone`, `--frame-check`) + **`*.motion.json` sidecar assertions** (`appearsBy`, `before`, `staysInFrame`, `keepsMoving`) + `sweep_static` freeze detection **`[Local Source]`**.
  * `npx hyperframes snapshot --review` automatically writes `review-beats.jpg`, `review-seam-NN.jpg` (`-0.2s` to `+0.2s` around cuts), and **`review-phone.jpg` (360 px width)** for mobile legibility inspection **`[Local Source]`**.
* **Specialized Pro Pipelines:**
  * **`reverse-any-video` (`SKILL.md`):** Probes exact rational FPS (e.g., `30000/1001`), detects jump cuts/punch-ins (`hyperframes measure cuts`), inspects consecutive boundary frames (`measure frames --range a,b --roi`), rebuilds UI/text/charts in HTML, extracts sub-assets, re-shoots presenters with HeyGen (`remove-background` matte downloads **168 MB**, runs at **~2 fps CPU @ 1080p**), and validates against source via `hyperframes diff <orig> <out> --sbs` (**~20–50 min** turnaround for clips `<1 min`) **`[Local Source]`**.
  * **`style-sampling` (`SKILL.md`):** Clones structural grammar (not creator identity) from 5 production styles: `collage-explainer` (Vox), `finance-explainer` (小Lin说), `animated-science-explainer` (Kurzgesagt), `3d-brand-explainer` (Fern), and `3d-true-crime` (Fern), gated at human storyboard & draft checkpoints **`[Local Source]`**.
  * **`remotion-to-hyperframes`:** Mentioned in `hyperframes/SKILL.md` L79 and HeyGen documentation as a migration skill translating Remotion React compositions into GSAP + HTML **`[Local Source]`** **`[Web Source]`**.

---

### 2.3 OpenAI / ChatGPT (Code Interpreter & Codex CLI) & Manim LLM Pipelines

OpenAI workflows split into **cloud sandbox mathematical video (ChatGPT Code Interpreter + ManimCE)** and **local CLI coding agents (Codex CLI + Manim/HTML/Remotion)** **`[Web Source]`**.

#### ManimCE vs. ManimGL for LLM Coding
* **ManimCE (`Manim Community Edition`, `pip install manim`)** dominates LLM generation due to stable APIs, dense training data, plugins (`manim-slides`, `manim-voiceover`), and headless Cairo/FFmpeg reliability **`[Web Source]`**.
* **ManimGL (`3b1b/manim`)** uses ModernGL interactive previews and shifting internal `Mobject` signatures; LLMs routinely mix ManimGL and ManimCE syntax, breaking renders **`[Web Source]`**.
* **ChatGPT Code Interpreter Pattern:** Writes `scene.py` using ManimCE + `SVGMobject` → runs `manim -pql scene.py SceneName` inside the sandboxed Linux container → parses Python/LaTeX tracebacks to auto-fix coordinates → outputs downloadable `.mp4`/`.gif`. **Hard Limits:** no OpenGL interactive viewport, container CPU/memory timeouts on complex multi-minute scenes, and LaTeX (`tex2pdf`) latency **`[Web Source]`**.

#### Academic Multi-Agent & Open-Source Manim Benchmarks
| Project / Paper | Architecture | Benchmark & Verified Quantitative Results | Provenance |
| :--- | :--- | :--- | :--- |
| **TheoremExplainAgent** (`TIGER-AI-Lab`, `arXiv:2502.19400`) | Planner Agent (narrative/script) → Coding Agent (5+ min Manim Python) | Evaluated on **TheoremExplainBench** (**240 STEM theorems**, 68 subfields, 5 dims); OpenAI `o3-mini` achieved **93.8% execution success rate** and **0.77 overall benchmark score** | `[Web Source]` |
| **Code2Video** (`showlab`, `arXiv:2510.01174`, ICML) | Tri-agent **Planner → Coder (scope auto-fix) → VLM Critic** (anchor visual prompts inspecting layout overlaps) | Evaluated on **MMMC** & **TeachQuiz**: up to **40% improvement** over direct code-gen baselines; student `TeachQuiz` comprehension **88.1 vs 55.0 baseline** (and **83% vs 78%** post-test relative to traditional formats) | `[Web Source]` |
| **Manimator** (`arXiv:2507.14306`) | Research paper PDF/text → structured scene planner → Manim visual explanation | Automates paper-to-Manim explanatory video conversion | `[Web Source]` |
| **Open-Source / MCP Manim** | `marcelo-earth/generative-manim` (Animo), `OwenPawl/chatgpt-manim` (MCP + containers), `rohitg00/manim-video-generator`, `paulnegz/manim-mcp`, `abhiemj/manim-mcp-server`, `MengAiDev/manim-video-renderer` (GitHub Actions LaTeX+Cairo+FFmpeg CI) | Offloads heavy LaTeX/Cairo rendering from local laptops & ChatGPT sandboxes into MCP tool calls or CI runners | `[Web Source]` |
| **Codex HTML/SVG Toolkits** | `nexu-io/html-video`, `iart-ai/motion-skills` (`pixel2motion`) | Lets Codex/Claude/Cursor agents compile repo/article context into self-contained HTML/Tailwind/GSAP/SVG + headless browser MP4 renders | `[Web Source]` |

---

### 2.4 Cursor & Modern Web Agent Pipelines (Motion Canvas, Revideo, Theatre.js)

1. **Cursor + `.cursorrules` + `remotion-dev/skills`:** Project `.cursorrules` files constrain Cursor (`Cmd+I`) to forbid `Math.random()`, `setTimeout`, and unclamped `interpolate()`, enforce `useVideoConfig()` dimensions and per-item staggers (`delay = index * 5`), and keep `npx remotion studio` open for real-time visual steering **`[Web Source]`**.
2. **Motion Canvas (`motion-canvas/motion-canvas`, MIT):** TypeScript ES6 generators (`yield*`) + reactive signals (`createSignal`) rendering directly to an **HTML5 `<canvas>`** inside Vite at **60+ FPS live preview**, bypassing Blink DOM layout/reflow completely. Exports PNG sequences or FFmpeg video; unmatched for algorithmic code-block animations and vector diagrams, though lacking Remotion's native Lambda cloud fan-out **`[Web Source]`**.
3. **Revideo (`redotvideo/revideo`, MIT):** Forked/inspired by Motion Canvas's procedural generator model but engineered specifically for **headless server-side video automation** and **WebCodecs**, offering an open-source MIT alternative to Remotion without React DOM reconciliation overhead or team-seat licensing fees **`[Web Source]`**.
4. **Theatre.js (`theatre-js/theatre`):** Bridges visual curve/keyframe editing (Theatre Studio GUI) with Three.js / React Three Fiber / DOM code objects (`sheet.object`). Deterministic export relies on **`rafDrivers` (`createRafDriver`)**, allowing external Puppeteer/Playwright/Remotion render loops to intercept `requestAnimationFrame` and step frames manually **`[Web Source]`**.

---

## 3. Core Technical Subsystems & Quantitative Comparison

### 3.1 Master Rendering Engine Comparison Matrix

| Engine / Stack | Language & Authoring Model | Render Backend | Deterministic Clock Mechanism | GPU / Shader Support | Observed Speed & Memory Benchmarks | Provenance |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Remotion (`4.x` / `4.0.543`)** | React / TypeScript (`<Composition>`, `<Sequence>`) | Headless Chromium DOM/SVG + `<HtmlInCanvas>` + FFmpeg | `useCurrentFrame()`, `delayRender()`, `Easing.spring/bezier` | `@remotion/three` (`<ThreeCanvas>`), `@remotion/effects` (WebGL2/WebGPU), `--gl=angle`/`swangle` | **~8–16+ FPS** local 1080p (10s clip ~6–13s); **300 MB–1 GB+ RAM/tab** (+30–80 MB parallel FFmpeg); Lambda max **200** workers, min `framesPerLambda=5` | `[Local Source]` + `[Web Source]` |
| **HyperFrames (`heygen-com/hyperframes`)** | Plain HTML / CSS / JS / GSAP `<template>` | Headless Chrome (`HeadlessExperimental.beginFrame` / `screenshot`) + FFmpeg | Paused `window.__timelines`, `hf-seek` + `waitUntil()`, frozen `Date.now()`/`performance.now()` | Host GPU (`--browser-gpu`) or software GL (`--docker`); `--gpu` NVENC/VideoToolbox; `three-gpu-pathtracer` | **~256 MB RAM/worker**; 8s 720p Apple M4 Max: **10.8s raster vs 810.5s path-traced** (32 spp, 6 bounces = 75×); faster DOM pass than Remotion (no React runtime) | `[Local Source]` + `[Web Source]` |
| **Motion Canvas / Revideo** | TypeScript ES6 generators (`yield*`) + signals | Direct HTML5 2D/WebGL `<canvas>` + FFmpeg / WebCodecs | Synchronous generator stepping (`dt = 1/fps`) | Canvas 2D / custom WebGL | **60+ FPS** live Vite preview; **fastest local 2D/vector export** (zero Blink DOM reflow or React reconciliation) | `[Web Source]` |
| **ManimCE / ManimGL** | Python (`Scene.construct()`, `Mobject`) + LaTeX | Cairo (2D CPU) or ModernGL/OpenGL + FFmpeg | Fixed-step `self.play()` / `run_time` interpolation | OpenGL backend (ManimGL default; optional ManimCE) | **Slowest** under Python GIL + `tex2pdf` LaTeX compilation; **93.8%** `o3-mini` success on 240 TEB theorems (`TheoremExplainAgent`) | `[Web Source]` |
| **Theatre.js** | JS/TS `sheet.object` + GUI Keyframe Studio | Hybrid WebGL/Three.js/DOM (requires capture wrapper) | Custom `rafDrivers` (`createRafDriver`) manual tick | Full Three.js / WebGL / custom GLSL shaders | Live 60 FPS authoring; export throughput bounded by paired headless capture harness | `[Web Source]` |
| **Playwright / CDP / WebCodecs** | Node.js + CDP + JS/Canvas/App | `HeadlessExperimental.beginFrame`, `page.screenshot`, `Emulation.setVirtualTimePolicy`, or `VideoEncoder` + `Mediabunny` | Virtual time override (`16.66ms` steps) or explicit JS seek hook (`timecut`) | ANGLE/SwiftShader or browser hardware WebCodecs | WebCodecs + `Mediabunny` avoids PNG disk I/O (orders of magnitude faster than `ffmpeg.wasm`); `startScreencast` drops frames under load | `[Web Source]` |
| **REA Repo Baseline (`v2.4.0`)** | React 18 + Remotion `^4.0.0` + `shots.json` | Remotion CLI wrapped by `bin/rea-cli.js` + bundled FFmpeg | `useCurrentFrame()` + `spring()` + `rea render-long` (>120s chunking) | **Gap:** No `@remotion/three`, `three`, `@remotion/effects`, or `@remotion/motion-blur` in `package.json` | `rea` CLI wraps Remotion + Playwright (`1.65.1`) + `ffmpeg-static`; no local benchmark numbers logged | `[Local Source]` |

---

### 3.2 Three.js, React Three Fiber (R3F), WebGPU & GLSL Shader Determinism

WebGL/WebGPU 3D scenes are the #1 source of flickering, blank frames, and non-determinism in AI video pipelines **`[Local Source]`** **`[Web Source]`**. Verified rules across both Remotion and HyperFrames:

1. **Clock Hijacking (Mandatory Frame-Locked Uniforms):**
   - **Remotion (`3d.md` v4.0.543):** Wrap 3D scenes in `<ThreeCanvas width={width} height={height}>`. Calling R3F's `useFrame((state, delta))` is **strictly forbidden** because frame render order is parallel and out-of-order; derive all positions, camera splines, and GLSL `u_time` uniforms from `useCurrentFrame() / fps`, call `mixer.setTime(frame / fps)` for GLTF animations, and pass `<Sequence layout="none">` inside `<ThreeCanvas>` **`[Local Source]`** **`[Web Source]`**.
   - **HyperFrames (`runtimes.md`, `path-tracing.md`):** Never call `renderer.setAnimationLoop` or `requestAnimationFrame`. Compute everything inside `hf-seek` using `e.detail.time`, await `e.detail.waitUntil(promise)` for GPU submission/image decode, and pre-compile shaders inside `window.__hf.buildReady` using `await renderer.compileAsync(scene, camera)` + a throwaway warmup frame + 1-pixel readback (`gl.finish()` alone can return prematurely on SwiftShader) **`[Local Source]`**.
2. **Headless GPU Backends (`ANGLE` vs `SwiftShader` / `swangle`):**
   - Without `--gl=angle` (default in Remotion 5+, explicit `Config.setChromiumOpenGlRenderer('angle')` in Remotion 4.x) or `--gl=swangle` (SwiftShader on ANGLE for headless CI/Docker), headless Chromium strips WebGL contexts and renders black canvases **`[Local Source]`** **`[Web Source]`**.
   - Software SwiftShader stalls heavily on complex shaders: HyperFrames measured **~60 seconds** for the first path-tracer shader compile at just `320×180`, exceeding the default 45 s readiness timeout unless `--timeout 170000` / `--player-ready-timeout 180000` are configured **`[Local Source]`**.
3. **Remotion 4.0.543 Native Pixel/Shader Pipeline (`effects.md`, `html-in-canvas.md`, `motion-blur.md`):**
   - `<HtmlInCanvas>` + `createEffect({ backend: '2d' | 'webgl2' | 'webgpu' })` lets DOM/UI trees pass directly into WebGL2/WebGPU post-processing (`@remotion/effects` provides 60+ built-in shaders like `chromaticAberration()`, `lightLeak()`, `halftone()`, `radialProgressiveBlur()`, `cylinder()`, `pageTurn()`) and `<HtmlInCanvasMotionBlur samples={8} shutterAngle={180} />` renders true fractional-frame HTML motion blur **`[Local Source]`**.
4. **3D Visual Craft Hazards (`types/3d.md`, `path-tracing.md`):**
   - Seed `Math.random()` during scene + tracer setup across distributed workers (Three.js object UUIDs dictate light/mesh sort order and tracer noise textures—unseeded workers produce visible grain seams across chunk cuts) **`[Local Source]`**.
   - Clamp any division inside custom shaders/materials because **one `NaN` pixel turns an entire frame black when passed through bloom** **`[Local Source]`**.

---

### 3.3 Playwright / Puppeteer Frame-Capture Pipelines

When agents build animations outside Remotion (custom HTML, SVG, Canvas, Three.js, or live web apps), capture architecture determines whether frames drop or lock deterministically **`[Web Source]`**:

| Capture Strategy | Mechanism | Frame Accuracy | Throughput & Bottlenecks | Provenance |
| :--- | :--- | :--- | :--- | :--- |
| **`Page.startScreencast` / `puppeteer-screen-recorder`** | Streams live compositor frames at wall-clock time | **Non-deterministic** (drops frames under JS/WebGL spikes) | Low latency, unsuitable for production 60fps renders | `[Web Source]` |
| **`Emulation.setVirtualTimePolicy` + `timecut`** | Freezes Chromium clock via CDP; advances exact `16.66ms` increments | **Deterministic** for `rAF` / `setTimeout` / CSS | `page.screenshot()` IPC round-trip + disk PNG serialization bottlenecks long clips | `[Web Source]` |
| **`HeadlessExperimental.beginFrame`** (`puppeteer-capture`, **HyperFrames**) | Hooks directly into Chrome compositor frame-pump, awaiting GPU/JS paint before readback | **Bit-exact deterministic** | Eliminates redundant repaint waits; used by HyperFrames (`~256 MB` RAM/worker) | `[Local Source]` + `[Web Source]` |
| **In-Browser `WebCodecs` + `Mediabunny` (`VideoEncoder` / `VideoFrame`)** | Captures `<canvas>` / `OffscreenCanvas` frames natively in browser GPU encoder, muxes via `Mediabunny` / `mp4box.js` | **Deterministic** when driven by stepped clock | Eliminates PNG disk I/O and runs orders of magnitude faster than `ffmpeg.wasm`; used natively by Remotion's media/whisper pipeline (`@remotion/whisper-webgpu` + `mediabunny`) | `[Local Source]` + `[Web Source]` |

---

### 3.4 TTS Word-Alignment, Audio Mastering & SFX Pipelines

Word-locked motion and sub-frame caption synchronization separate amateur AI videos from top-tier explainers.

| Stack | Type | Native Word Timestamps? | Measured Speed / RTF / Latency | Strengths & Pitfalls | Provenance |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **ElevenLabs (`convertWithTimestamps` / Scribe / `@remotion/elevenlabs`)** | Cloud Neural TTS + Forced Alignment | **Yes** (`timestamps_granularity="word"`) | **75–100 ms** median model inference (Flash v2.5 / Turbo); **~200–250 ms** real-world TTFB | Single-pass audio + exact word JSON; paid API & concurrency caps | `[Local Source]` + `[Web Source]` |
| **Edge TTS + REA Tightener (`bin/rea-word-timing.js`)** | Cloud Neural TTS (`edge-tts-universal`) + FFmpeg | **Yes** (native `WordBoundary` events) | Free streaming synthesis + local FFmpeg `silencedetect` (`-38dB`, `0.30s`) + `-14 LUFS` EBU R128 pass | Zero API key cost; remaps word timestamps seamlessly across tightened pauses; requires network for Edge TTS | `[Local Source]` |
| **Gemini Flash TTS (`@google/genai`)** | Cloud Neural TTS | **No** (not emitted natively in standard TTS payloads) | **Sub-100 ms** TTFB | Fast expressive voice synthesis, but **must** run secondary WhisperX/Whisper.cpp alignment pass for word sync | `[Local Source]` + `[Web Source]` |
| **WhisperX + `wav2vec2`** | Local/GPU STT + Phoneme Forced Alignment | **Yes** (phoneme-snapped) | Fast GPU batched execution | Fixes Whisper utterance timestamp drift; heavy Python/CUDA stack | `[Web Source]` |
| **Whisper.cpp / `@remotion/whisper-webgpu` + `mediabunny`** | Local C++/GGML or WebGPU STT | **Yes** (`Caption[]` JSON) | Whisper.cpp CPU/Metal **RTF 0.05–0.15** (`tiny`/`base`), **0.2–0.5** (`small`/`medium`) | Zero Python; `@remotion/whisper-webgpu` decodes 16kHz `pcm-f32` via `mediabunny` (requires GPU, no Linux arm64). Whisper hallucinates `"Thank you."` over silence unless trimmed with `silencedetect=noise=-35dB:d=0.6` | `[Local Source]` + `[Web Source]` |
| **HyperFrames `tts` / `transcribe` / `beats` / `normalize-audio`** | Local Kokoro TTS + Whisper + FFmpeg | **Yes** (`assets/transcript.json`) | Runs locally or via HeyGen Voice Turbo (3 min/mo free) | Default `small.en` translates non-English to English unless `--model small --language <code>` is passed; normalizes to **`-16 to -14 LUFS`**, **`-1 dBTP`**, music bed ~`0.14` vol, SFX peak **1 frame after visual** | `[Local Source]` |

---

## 4. Local Skill Contracts vs. Repo Baseline (`antigravity-remotion-skills` v2.4.0)

Comparing the four installed global/user skills directly against [`AGENTS.md`](../../AGENTS.md), [`package.json`](../../package.json), and [`.gemini/config/skills/remotion-dastras/SKILL.md`](../../.gemini/config/skills/remotion-dastras/SKILL.md) exposes concrete architectural strengths and critical gaps **`[Local Source]`**:

1. **Where REA (`antigravity-remotion-skills`) Already Leads:**
   - **Word-Boundary Audio Tightening:** [`bin/rea-word-timing.js`](../../bin/rea-word-timing.js) (`words --tighten`) combines free Edge TTS `WordBoundary` capture with FFmpeg silence compression and timestamp remapping—neither `remotion-best-practices` nor `hyperframes` includes a one-command TTS-to-tightened-word-timeline pipeline out of the box **`[Local Source]`**.
   - **Zero-Dependency Procedural SFX:** `rea sfx <whoosh|pop|riser|typewriter>` synthesizes deterministic 44.1 kHz 16-bit mono WAV files locally via PRNG, avoiding external URL reliance (whereas `remotion-best-practices/remotion-markup/sfx.md` fetches `https://remotion.media/*.wav`) **`[Local Source]`**.
   - **Visual-First Rules & Declarative Shots:** [`AGENTS.md`](../../AGENTS.md) §8, [`cinematic-visual-storytelling.md`](../../.gemini/config/skills/remotion-dastras/rules/cinematic-visual-storytelling.md), and [`src/engines/cinematic/`](../../src/engines/cinematic/index.ts) codify `<=5` words/overlay, split-plane `1.0x` crisp text, Screen Studio Catmull-Rom cursor splines, `pathLength={1}` Bezier data packets, and `>=0.35s` debounced SFX **`[Local Source]`**.

2. **Where `antigravity-remotion-skills` Trails HyperFrames & Remotion 4.0.543:**
   - **Missing Core Remotion 4.0.543 Packages in [`package.json`](../../package.json):** `package.json` declares `"remotion": "^4.0.0"` and `"@remotion/lambda": "^4.0.543"` without `@remotion/three`, `three`, `@remotion/effects`, `@remotion/motion-blur`, `@remotion/whisper-webgpu`, `mediabunny`, or `gsap`—meaning REA lacks real WebGL/R3F hardware 3D geometry, native `<HtmlInCanvasMotionBlur>`, and built-in WebGL2/WebGPU shader effects **`[Local Source]`**.
   - **No Real-Time Headless Browser Layout + Contrast + Motion-Sidecar Gate:** HyperFrames' single-pass `check --json` runs an 8 FPS browser audit verifying **WCAG AA contrast with computed `suggestedColor`**, **DOM box overlaps/overflows/detached connectors**, **craft lints (`line_unread`, `dead_stretch`, `first_frame_empty`)**, and **`*.motion.json` seek assertions** (`appearsBy`, `before`, `staysInFrame`, `keepsMoving`), plus `snapshot --review` (`360px` phone contact sheets). REA's `motion-lint` / `audit-polish` / `art-director` should be audited against this bar by `@repo-auditor` **`[Local Source]`**.
   - **No Dual-Engine HTML/GSAP Interop or Manim/Revideo Bridge:** When an AI prompt asks for fast vector/typography explainers (Motion Canvas/HyperFrames sweet spot) or LaTeX math proofs (ManimCE sweet spot), REA forces everything through React DOM reconciliation—losing both HyperFrames' ~450 editable registry blocks and Manim's mathematical precision **`[Local Source]`** **`[Web Source]`**.
   - **No Automated VLM Critic Self-Repair Loop (`Code2Video` Pattern):** While `rea storyboard` exports still contact sheets for manual `read_file` inspection, REA does not yet implement an automated Planner → Coder → VLM Critic coordinate-repair loop like `Code2Video` (`arXiv:2510.01174`) or HyperFrames' `finding-NN-<code>.png` bbox zoom crops **`[Local Source]`** **`[Web Source]`**.

---

## 5. Actionable Takeaways for Downstream Swarm Agents

* **For `@repo-auditor`:** Verify how [`bin/rea-cli.js`](../../bin/rea-cli.js) (`motion-lint`, `audit-polish`, `art-director`, `storyboard`, `compile-shots`), `src/engines/cinematic/`, and `src/engines/visual/` actually behave on disk versus the aspirational contracts in `AGENTS.md` and `package.json` (especially missing `three`/`@remotion/three`/`@remotion/effects` dependencies and whether `src/engines/visual/*Shaders.tsx` use real WebGL or CSS mocks).
* **For `@plan-architect`:**
  1. **Unify & Upgrade Remotion Dependencies:** Align `remotion`, `@remotion/cli`, `@remotion/three`, `@remotion/effects`, `@remotion/motion-blur`, and `mediabunny` versions (`>=4.0.543`), configuring `--gl=angle` / `swangle` defaults.
  2. **Adopt HyperFrames-Grade Headless Verification in Playwright:** Leverage `playwright ^1.65.1` (already installed in `package.json`!) to build an automated headless DOM/WCAG contrast + overlap + `first_frame_empty` + `360px` phone sheet + `*.motion.json` seek-assertion gate (`rea check`).
  3. **Build Hybrid Render Bridges:** Add a clean Playwright/CDP `BeginFrame` / `hf-seek` capture bridge so REA can composite **HyperFrames HTML/GSAP scenes**, **Three.js/Theatre.js WebGL scenes**, and **ManimCE mathematical renders** directly alongside Remotion React sequences.
  4. **Enforce Numeric `SPEC.md` + `Code2Video` VLM Critic Loop:** Eliminate generic AI video tropes by requiring numeric `SPEC.md` manifests before authoring and automated VLM inspection on cropped bounding boxes when layout defects fire.

---

## 6. Cited Sources Index

### A. Local Sources Verified on Disk (`[Local Source]`)
1. `C:\Users\win10\.agents\skills\hyperframes\SKILL.md` — Core HyperFrames contract, CLI loop, safe zones, editability.
2. `C:\Users\win10\.agents\skills\hyperframes\references\format.md` — `<template>` sub-compositions, variables, bundled fonts, layout opt-outs, lint rules.
3. `C:\Users\win10\.agents\skills\hyperframes\references\runtimes.md` — GSAP `fromTo` & `window.__timelines`, `hf-seek`, `waitUntil`, dotLottie WASM, `anime.js v4`, WAAPI.
4. `C:\Users\win10\.agents\skills\hyperframes\references\motion.md` — Motion craft, `data-motion-blur`, ease-by-role, beat grid math, 9 transition mechanics, `keyframes --shot`, `*.motion.json`.
5. `C:\Users\win10\.agents\skills\hyperframes\references\spec.md` & `story.md` & `look.md` — Numeric `SPEC.md` template, `STORYLINES.md`, `BANNED by default` AI tells, 13 presets.
6. `C:\Users\win10\.agents\skills\hyperframes\references\review.md`, `sound.md`, `captions.md`, `path-tracing.md`, `types/3d.md` — Review rubric, audio mixing (`-16..-14 LUFS`, `-1 dBTP`, peak +1 frame), Whisper silence scrubbing, `three-gpu-pathtracer` 75× benchmark (`10.8s` vs `810.5s`).
7. `C:\Users\win10\.agents\skills\hyperframes-cli\SKILL.md`, `references/lint-validate-inspect.md`, `references/preview-render.md`, `references/beats.md` — `BeginFrame` vs `screenshot`, `256 MB`/worker, `--chroma-subsampling 444`, `--docker --strict`, 8 FPS craft checks, `--zoom` bbox crops, `review-phone.jpg`.
8. `C:\Users\win10\.agents\skills\hyperframes-registry\SKILL.md` — ~450 blocks/components, 33 MB `--on-device` semantic catalog.
9. `C:\Users\win10\.agents\skills\style-sampling\SKILL.md`, `reverse-any-video\SKILL.md`, `media-use\SKILL.md` — 5 style series templates, frame-by-frame reverse pipeline (`20–50 min`), `168 MB` matting model (`2 fps` CPU), Kokoro TTS.
10. `C:\Users\win10\.gemini\config\skills\remotion-best-practices\SKILL.md` (v4.0.543) + `remotion-markup/` (`REFERENCE.md`, `3d.md`, `html-in-canvas.md`, `effects.md`, `motion-blur.md`, `sfx.md`, `voiceover.md`, `timing.md`, `remotion-maps/REFERENCE.md`), `remotion-create/`, `remotion-render/`, `remotion-captions/transcribe-captions.md`, `remotion-saas/` (`rendering.md`, `player.md`).
11. Repo Baseline (Read-Only): `c:\Users\win10\Documents\antigravity-remotion-skills\AGENTS.md`, `package.json`, `docs/WORLD_ANIMATION_BIBLE.md`, `bin/rea-cli.js`, `bin/rea-word-timing.js`, `.gemini/config/skills/remotion-dastras/SKILL.md`, `rules/cinematic-visual-storytelling.md`, `skills/cinematic-motion/SKILL.md`.

### B. Web, Academic & Repository Sources (`[Web Source]`)
1. **Remotion Official Skills & Docs:** [github.com/remotion-dev/skills](https://github.com/remotion-dev/skills) (~9.1k stars), [remotion.dev/docs/ai](https://www.remotion.dev/docs/ai), [remotion.dev/docs/benchmark](https://www.remotion.dev/docs/benchmark), [remotion.dev/docs/lambda](https://www.remotion.dev/docs/lambda), [remotion.dev/docs/three](https://www.remotion.dev/docs/three), [remotion.dev/docs/whisper-webgpu](https://www.remotion.dev/docs/whisper-webgpu)
2. **Remotion MCP App:** [github.com/mcp-use/remotion-mcp-app](https://github.com/mcp-use/remotion-mcp-app)
3. **Anthropic Claude Motion & GSAP/Artifacts Guides:** [claude.com](https://claude.com) (Claude Motion Beta on Team/Enterprise Artifacts), [webflow.com](https://webflow.com) (*Animating with Claude and GSAP, from video to the web* by Cassie Evans), [inspoai.io](https://inspoai.io) (*How to Make Animations With Claude*)
4. **HyperFrames Open Source:** [github.com/heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) (Apache 2.0, `HeadlessExperimental.beginFrame`, `remotion-to-hyperframes`)
5. **TheoremExplainAgent (`arXiv:2502.19400`):** [arxiv.org/abs/2502.19400](https://arxiv.org/abs/2502.19400) & [github.com/TIGER-AI-Lab/TheoremExplainAgent](https://github.com/TIGER-AI-Lab/TheoremExplainAgent)
6. **Code2Video (`arXiv:2510.01174`):** [arxiv.org/abs/2510.01174](https://arxiv.org/abs/2510.01174) & [github.com/showlab/Code2Video](https://github.com/showlab/Code2Video)
7. **Manimator (`arXiv:2507.14306`):** [arxiv.org/abs/2507.14306](https://arxiv.org/abs/2507.14306)
8. **Open-Source / MCP Manim & Codex HTML Video Repos:** [marcelo-earth/generative-manim](https://github.com/marcelo-earth/generative-manim), [OwenPawl/chatgpt-manim](https://github.com/OwenPawl/chatgpt-manim), [rohitg00/manim-video-generator](https://github.com/rohitg00/manim-video-generator), [MengAiDev/manim-video-renderer](https://github.com/MengAiDev/manim-video-renderer), [paulnegz/manim-mcp](https://github.com/paulnegz/manim-mcp), [abhiemj/manim-mcp-server](https://github.com/abhiemj/manim-mcp-server), [github.com/iart-ai/motion-skills](https://github.com/iart-ai/motion-skills), `nexu-io/html-video`
9. **Canvas-First & 3D Timeline Engines:** [github.com/motion-canvas/motion-canvas](https://github.com/motion-canvas/motion-canvas), [github.com/redotvideo/revideo](https://github.com/redotvideo/revideo), [github.com/theatre-js/theatre](https://github.com/theatre-js/theatre) & [Theatre.js rafDrivers docs](https://www.theatrejs.com/docs/latest/manual/rafDrivers)
10. **Capture, WebCodecs & Alignment:** [github.com/tungs/timecut](https://github.com/tungs/timecut), [mediabunny.dev](https://mediabunny.dev), [github.com/m-bain/whisperX](https://github.com/m-bain/whisperX), [elevenlabs.io/docs](https://elevenlabs.io/docs)
