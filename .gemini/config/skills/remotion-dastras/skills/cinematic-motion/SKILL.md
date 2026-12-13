---
name: cinematic-motion
description: >-
  Architect visual-first, 3D-staged Remotion scenes and declarative shots with <=5-word
  overlays, 3-plane parallax depth, Catmull-Rom cursor choreography, 135-deg specular glass
  slabs, and normalized Bezier data streams. Use when building or upgrading developer explainers,
  SaaS product launches, 9:16 Shorts, or X/LinkedIn motion demos instead of static box cards.
---

# Cinematic Motion Workflow (Visual-First Remotion Engine)

Use this skill whenever creating new visual scenes, upgrading legacy split-column/box compositions, or authoring declarative `shots.json` sequences with `src/engines/cinematic/` and `src/engines/shots/CinematicShots.tsx`. See [Cinematic Visual-First Storytelling](../../rules/cinematic-visual-storytelling.md) for cross-platform standards.

## Step 1 — Audit Tokens, Timing & Visual Budget First
1. Consult design/motion tokens in `src/tokens/worldAnimationKnowledge.ts` (`WORLD_SPRING_PRESETS`, `WORLD_EASING_CURVES`, `WORLD_CAMERA_RIGS`, `WORLD_LIGHTING_PRESETS`, `WORLD_PACING_INVARIANTS`), `src/tokens/motion.ts`, and `docs/WORLD_ANIMATION_BIBLE.md`.
2. Establish the WCAG-verified theme (`rea brand init` + `rea brand audit`) and synthesize/tighten audio first (`node bin/rea-cli.js words --file=script.txt --out=public/audio/vo.wav --tighten`) so cuts lock to real `WordBoundary` timestamps.
3. Enforce hard non-caption text caps before writing JSX or `shots.json`:
   - `<= 3` words per kicker pill or diagram node (`clampWordBoundary` / `validateOverlayWordBudget`)
   - `<= 5` words per focal headline
   - `<= 2` tokens per metric badge (`+525.7 MB`, `-97.3%`)
   - `<= 10` simultaneous non-caption overlay words on screen
   - `>= 75%` animated visual canvas area (`>= 75%` vertical fill on `9:16`)

## Step 2 — Choose Visual Metaphor Primitives (Zero Static Box Cards)
Select the right deterministic component or shot kind instead of building flat `2px` bordered bullet cards:

| Visual Need | Declarative Shot Kind (`shots.json`) | Native Engine Component (`src/engines/cinematic/`) | Key Mechanics |
| :--- | :--- | :--- | :--- |
| App/Terminal Zoom & Click | `cinematic-focus` (`CinematicFocusShot`) | `<CinematicCameraStage>` + `<AmbientDepthLayers>` | `rigPreset`, `focusPoints` push-ins, `vectorContinuity`, rack focus, radial spotlight, `hudOverlay` pinned at `1.0x` |
| 3D Product / Code Slab | `hero-3d-ui` (`Hero3DUiShot`) | `<HeroUiDevice3D>` + `<AnimatedCursor>` | `135deg` specular rim, 3-tier shadows, diagonal glare sweep, Catmull-Rom cursor + click sonar ripples |
| Architecture / Flow | `data-flow-stream` (`DataFlowStreamShot`) | `<VisualStreamDiagram>` | `pathLength={1}` self-drawing curves, exact `B(t)` glowing packets + wakes, arrival sonar rings (`<= 3`-word pills) |
| Hero Metric / Gauge | `kinetic-metric-orb` (`KineticMetricOrbShot`) | `<AmbientDepthLayers>` + `<CinematicCameraStage>` | SVG radial energy ring, spring-driven counter, single `<= 5`-word thesis |

## Step 3 — Enforce Split-Plane Determinism & Raster Hygiene
1. **Keep Text Razor-Sharp (`MOTION.md` §6):** Render settled headlines, terminal code (`width >= 1120px`, `fontSize >= 23px`), and captions in a `transform: none` (`1.0x`) plane (or via `CinematicCameraStage` `hudOverlay`), snapping entrance springs cleanly via `computeSettledScale` / `isMotionSettled` past frame `~18` (`60fps`). Never wrap text in continuous `Math.sin()` scale/tilt wobble.
2. **Respect Vector Continuity & Rhythm:** Match outgoing Z-velocity (`computeVectorContinuityScale` / `dollyFrom` / `dollyTo`) into the next shot's entry scale, rotate entrance styles across consecutive cuts (`computeWordBlurReveal`, 3D tilt, radial mask, dolly push), and place visual focus shifts every `1.8–3.0s` backed by `>= 0.35s`-debounced `rea sfx`.
3. **Zero Anti-Patterns:** Never introduce `Math.random()`, `Date.now()`, inline CSS `transition:` strings, hardcoded SVG `pathLength={1000}`, or straight-line packet chords on curved Bezier links.

## Step 4 — Compile, Storyboard & Run Quality Gates
1. Compile declarative shots (validates `SUPPORTED_KINDS` and `>= 0.35s` SFX debounce):
   ```bash
   node bin/rea-cli.js compile-shots shots.json --words=public/audio/vo_tight.words.json --fps=30 --out=public/compiled_timeline.json
   ```
2. Render pre-render contact sheet and inspect every frame via `read_file`:
   ```bash
   node bin/rea-cli.js storyboard <CompId> --shots=public/compiled_timeline.json --out=storyboard.jpg
   ```
3. Run static, determinism, and audio gates before full MP4 render:
   ```bash
   npx tsc --noEmit
   node bin/rea-cli.js motion-lint
   node bin/rea-cli.js audit-polish
   node bin/rea-cli.js validate <CompId>
   ```
