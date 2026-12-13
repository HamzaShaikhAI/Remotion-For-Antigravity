# Cinematic Visual-First Storytelling & Cross-Platform Motion Rules

Default standard for all developer explainers, SaaS demos, YouTube videos/Shorts, X (`Phoenix`) native clips, and LinkedIn (`360Brew`) motion assets: **treat UI and data as physical objects in illuminated 3D space (`docs/WORLD_ANIMATION_BIBLE.md`); never render narrator sentences as static slide boxes.**

---

## 1. Visual-to-Text Ratio & Word Budgets (`WORLD_PACING_INVARIANTS`)
- **75–85% Motion Canvas Allocation:** Dedicate `>= 75%` (`75%–85%`) of every frame to full-bleed 3D UI stages, Screen-Studio focal close-ups, 3-plane parallax environments, live `>= 23px` code diffs, or self-drawing Bezier packet diagrams—never a `45%` right-hand text column of stacked cards.
- **Strict Non-Caption Overlay Caps (Zero Subtitle-Paragraph Cards):** Never render `calloutSub` summary prose beside spoken narration. Audio + word-locked captions carry nuance; visual overlays stay within `WORLD_PACING_INVARIANTS`:
  - **Kicker Pill / Diagram Node Pill:** `<= 3` words (`"EDGE COMPILER"`, `"ZERO-COPY STREAM"`)
  - **Focal Overlay Headline:** `<= 5` words (`"525 MB FREED INSTANTLY"`, `"src/permissions.ts"`)
  - **Metric Delta Badge:** `<= 2` tokens (`+525.7 MB`, `-97.3%`)
  - **Simultaneous Non-Caption Words on Screen:** `<= 10` words total
- **Vertical `9:16` Declutter Rule:** Ban stacked `5–7`-card beat towers beside phone frames (`HybridProofShort` anti-pattern). Render **one** full-width animated focus stage (`>= 75%` vertical fill) + at most **one** floating badge inside the top safe zone (`top >= 120px`, `right >= 150px`, `bottom >= 340px`).

---

## 2. Split-Plane 3D Camera, Lighting & Raster Hygiene (`MOTION.md` §6)
To prevent Chromium subpixel text blur while achieving Linear / Apple / Screen Studio motion:
1. **Split-Plane Camera Architecture (`CinematicCameraStage`):** Place `AmbientDepthLayers` (`0.2x` far caustics/grid, `0.6x` mid geometry, `1.3x` peripheral bokeh/rim), `HeroUiDevice3D`, and `VisualStreamDiagram` inside the `perspective: 1100–1400px` 3D camera rig; mount settled headlines and captions outside fractional camera transforms (`hudOverlay` / foreground layer locked to `transform: none` at `1.0x` once entrance `spring()` settles past `~18f` @ 60fps).
2. **Screen Studio Cursor & Focal Push-In (`HeroUiDevice3D` + `AnimatedCursor`):** Smooth cursor travel with Catmull-Rom splines (`tension: 0.5`), velocity-coupled banking (`±10°`), `3f` pre-click compression (`0.86x`), and expanding concentric click sonar rings (`8–56px` / `22f`), paired with bounded `1.35x–2.1x` focal push-ins (`computeScreenStudioFocusTransform`) that **hold crisp** during dense UI reading instead of continuous `Math.sin()` wobble.
3. **135° Specular Rim & 3-Tier Shadow Stack (`WORLD_LIGHTING_PRESETS`):** Replace uniform `1–2px` flat boxes with `135deg` directional gradient rims, `inset 0 1px 0` top bevels, diagonal glare sweeps, and 3-tier shadows (contact + wide ambient + colored brand bleed, `backdropFilter: blur(18–28px)`, grain `<= 3.5%`).
4. **Vector Continuity & Varied Entrances (HyperFrames Doctrine):** Match exit Z-velocity (`1.00 -> 1.12` push-out) to the next shot's entry Z-velocity (`0.92 -> 1.00` push-in). Never repeat identical `translateY + fade` entrances back-to-back—alternate blur-word reveals (`blur(6px) -> 0`, zero shift), color sweeps, 3D slab tilts, and radial mask wipes; never use `ease-in` for UI entrances (`cubic-bezier(0.23, 1, 0.32, 1)` enter, `< 300ms` snappy response).
5. **Self-Drawing Bezier Flows & Native Visual Engines (`VisualStreamDiagram`):** Normalize SVG drawing with `pathLength={1}` (`strokeDashoffset: 1 -> 0`, never hardcoded `1000`/`2200` lengths) and evaluate moving packets along exact cubic Bezier `B(t)` + tangent `atan2(dy, dx)` trajectories (never straight-line chords across curved connectors). Never hold a raw still PNG behind a passive scanline—pair `src/engines/cinematic/` with `AnimatedDataChart`, `IsometricTechShowcase`, `Deterministic3dCanvas`, `VectorMorphEngine`, or `HyperFrames` blocks. Zero CSS `transition` properties in render trees.

---

## 3. Pattern Interrupt Rhythm & Muted-Autoplay Platforms (YouTube, X, LinkedIn)
- **0–2 Second Silent Hook:** Lead frames `0–60` (`<= 2.0s`) mid-action (live terminal execution, cursor click ripple, surging packet flow). Strip slow logo stingers and `"welcome back"` cards.
- **1.8–3.0s Visual Progression:** Shift focal zoom target, cursor waypoint, active stream node, or shot metaphor every `1.8–3.0s` (`maxStaticHoldSec: 3.0s`), locking `>= 0.35s`-debounced `rea sfx` cues (`pop` / `whoosh` / `riser`) to visual transitions.
- **LinkedIn `360Brew` & X `Phoenix` Readiness:** Target `21–45s` high-density cuts (`> 6s` dwell via legible `>= 23px` zoomed code/UI changes), design for `80–90%` muted mobile autoplay, and cap `9:16` Shorts trailing silence at `<= 0.25s`.
