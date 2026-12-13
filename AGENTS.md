# Agent Architecture & Governance Rules (AGENTS.md)

This file defines the mandatory engineering standards and execution policies for AI agents working in this repository.

---

## 1. Tooling Directives
- **Remotion CLI Commands:** Never execute standard `npx remotion ...` commands directly. Always use the project's native `rea` CLI tool (`bin/rea-cli.js`).
- **Video Cutting & Trimming:** Always use `rea cut <in.mp4> <start> <duration> [out.mp4] [--normalize]` to leverage Remotion's isolated cross-platform FFmpeg engine without quality loss.
- **Media Telemetry:** Before modifying or cutting unknown video or audio files, run `rea probe <file>` to inspect codecs, framerate, and audio channels.

---

## 2. Deterministic Rendering Rules
- **No Math.random():** Remotion renders frames concurrently and out-of-order. Never introduce `Math.random()` inside render loops or React component bodies. Always derive particle states and positions deterministically using `frame`, `useVideoConfig()`, and particle index offsets.
- **Spring Over Linear:** All motion scaling, transitions, and translation coordinates must use Remotion's `spring()` physics or `interpolate()` curves. Never use linear CSS transitions.
- **Asset Access:** All assets in `public/` must be referenced using `staticFile('filename.ext')`. Direct path strings or relative imports (`../public/img.png`) are strictly forbidden.

---

## 3. Plugin Architecture Standards
- Modular visual plugins must reside in `src/plugins/<plugin-name>/` with an `index.tsx` component and an `index.ts` re-export.
- Plugins must not introduce unmanaged DOM side effects or window timers (`setInterval`, `setTimeout`).
- In Remotion Studio preview mode, interactive listeners (e.g. mouse physics) must clean up event listeners on unmount.

---

## 4. Pre-Render Validation Gate
- Always run `rea validate` before initiating a video render.
- The `hooks/pre-render.json` lifecycle hook intercepts all `run_command` executions matching `rea render` to verify that all assets and entry points are intact before Chromium workers are launched.

---

## 5. Mandatory Pre-Edit Inspection & Viral Planning Protocol
- Before authoring any Remotion composition or editing raw footage, execute the pre-edit protocol (`rea plan <raw-video> [audio-track]` or manual media telemetry).
- Inspect raw video for subject locations (avoiding the 9:16 vertical cropping trap), narrative beats, and scene cuts.
- Analyze audio transients (sub-bass 808 drops, cowbells, and silence breaths) to calculate frame-accurate drop offsets.
- Formulate the audience retention plan (0.8s hook, tension arc, aura freeze-frames, dopamine release, and seamless replay loop).
- Generate high-CTR titles, curiosity-gap hooks, and SEO/GEO keyword metadata before compiling.
- For rich 30s raw battle footage, target 25–40s (1,500–2,400 frames @ 60fps) with beat-drop aura freeze-frames and bass-reactive aura counters. Do not rush or over-compress narrative climaxes.

---

## 6. Raster Clarity, Visual Craft & Thumbnail Standards (`MOTION.md` Sync)
- **Settled 1.0x Typography & Terminal Scale:** Lock text, card, and terminal wrappers to `transform: none` (`1.0x` scale once entrance `spring()` settles past ~18 frames) to avoid blurry Chromium sub-pixel glyph rasterization. Keep desktop code/terminal panes `>= 1120px` wide with `fontSize >= 23px`.
- **Word-Boundary Clipping Only:** Truncate card labels at complete word boundaries with `...`; never slice words mid-token (`"instea"`, `"grap"`).
- **2-Second Muted Comprehension Test:** Lead frames `0–60` (`0–2s`) with recognizable live terminal, app, or hardware motion—never blank or abstract text-only cold opens.
- **HiDPI Repo-Detailed High-CTR Thumbnails:** Render `1280×720` lossless PNG thumbnails downsampled with Lanczos from `2×` Chromium renders (`>= 18px` readable at `360px` mobile feed scale). Pair a high-contrast curiosity/clickbait top headline (`4–6` impactful words) with dramatic custom left focal 3D/reaction art and a crisp tilted GitHub repo proof card showing real module filenames, commands, and passing test/benchmark stamps—never vague generic 2-word covers. Avoid `0` vs `O` ambiguity in uppercase display fonts (`0ms` -> `INSTANTLY` or lowercase spans).
- **Mandatory QA Gates Before Final Delivery:** Execute `rea validate`, `rea audit-polish`, `rea smoke-audio`, and `rea art-director --video=<out.mp4>` after final edits, then visually inspect exported PNG stills via `read_file`.

---

## 7. Truth-in-Media & External Publishing Gate
- **Zero Synthetic Gameplay or Device Fabrication:** Never fake gameplay captures, FPS counters, or benchmark logs; record genuine local device/OBS outputs or label exact benchmark JSON provenance honestly.
- **Staging Before External Publishing:** Always stage compiled videos, thumbnails, SEO/GEO metadata JSON, and pinned comments locally and wait for explicit user approval before running YouTube, LinkedIn, or X upload scripts.

---

## 8. Visual-First Cinematic Animation Standard (Less Text, Full Motion)
- **Banned Slide & Box Patterns:** Never build new compositions around static split-column text sidebars (`calloutTitle` + paragraph `calloutSub` + stacked dark boxes), stacked multi-beat text towers on `9:16` Shorts, unzoomed still PNG cards, continuous `Math.sin()` scale/tilt wobble over text, uniform `translateY` card repetition, or inline CSS `transition` properties.
- **Show, Don't Tell (`<= 5` Words Per Visual Overlay):** Let voiceover + `1.0x`-settled synced captions carry explanation; cap focal overlay headlines at `<= 5` words (`<= 3` words per kicker or diagram node pill, `<= 2` tokens per metric badge, `<= 10` total simultaneous non-caption overlay words) while animating `>= 75%` of canvas area via `src/engines/cinematic/` (`CinematicCameraStage`, `AmbientDepthLayers`, `HeroUiDevice3D`, `AnimatedCursor`, `VisualStreamDiagram`), `src/engines/shots/CinematicShots.tsx` (`cinematic-focus`, `hero-3d-ui`, `data-flow-stream`, `kinetic-metric-orb`), and `AnimatedDataChart` / `IsometricTechShowcase` / `VectorMorphEngine`.
- **Split-Plane 3D Depth & Vector Continuity:** Isolate `perspective: 1100–1400px` 3D tilts, 3-plane optical parallax (`0.2x` far / `0.6x` mid / `1.3x` foreground), Screen Studio Catmull-Rom cursor splines + focal zoom, 135-deg specular rim borders, and 3-tier shadows onto optical media/diagram stages while locking settled typography layers to `transform: none` (`1.0x` past frame ~18 @ 60fps). Match exit Z-velocity vectors to entry Z-velocity across cuts, draw SVGs with normalized `pathLength={1}`, and evaluate curved Bezier data packets along exact `B(t)` trajectories.
- **2s Muted Hook & `1.8–3.0s` Interrupt Cadence:** Open frames `0–60` (`<= 2.0s`) mid-action (live code, cursor click ripple, or kinetic flow) so muted feeds comprehend immediately; shift focal zoom, cursor target, packet state, or shot metaphor every `1.8–3.0s` (`maxStaticHoldSec: 3.0s`) synced to `>= 0.35s`-debounced `rea sfx` cues and gated by `rea motion-lint`, `rea audit-polish`, `rea check`, and `rea storyboard`.

---

## 9. Spec-First Production & Real Engine Stack (`P1–P4`)
- **Spec Gate First:** Run `rea spec init` to author `STORYLINES.md`, quantitative `SPEC.md`, and `spec.json`, then verify constraints (`hookBudgetWords <= 5`, `maxStaticHoldSec <= 3.0`, `bannedTropesPresent = []`) via `rea spec validate` and `--spec=` in `rea compile-shots`.
- **Real WebGL / Morph / Code / Hybrid Primitives:** Use `@remotion/three` (`R3fShaderStage`), `flubber` + `evalManimSmooth` (`VectorMorphEngine`), `shiki` AST (`ShikiCodeStage`), `lottie-web`/`@lottiefiles/dotlottie-web` (`DeterministicLottiePlayer`), `@rive-app/canvas` (`DeterministicRivePlayer`), `rea capture` (`PlaywrightBeginFrameCapturer`), `rea bake-map`, `rea hybrid-render` (`HyperFramesClip`), and `rea manim` (`ManimBridge`).
- **Audio + DOM Verification:** Master audio to `-14 LUFS` / `<= -1.0 dBTP` with `+1` frame percussive SFX impact lag (`sfxPeakLagFrames: 1`), and verify final builds with `rea check <compId>` and `rea audio-qa <file.mp4|wav>`.
