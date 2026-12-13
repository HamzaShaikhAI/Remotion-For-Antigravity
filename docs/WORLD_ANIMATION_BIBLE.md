# World Animation & Repo Teardown Bible

> **Owner:** `@world-researcher` (REA Visual Research & Architecture Audit)  
> **Machine-Readable Counterpart:** [`src/tokens/worldAnimationKnowledge.ts`](../src/tokens/worldAnimationKnowledge.ts)  
> **Scope:** Cross-platform visual craft benchmarks (X/Twitter, YouTube Product Films, LinkedIn `360Brew`, Remotion, Framer Motion, GSAP, HyperFrames, Screen Studio) contrasted honestly against current compositions and engines in `src/compositions/` and `src/engines/`.

---

## 1. Executive Summary: Why Static Boxy Templates Look Amateur

Top developer launches (Linear, Vercel, Raycast, Apple Keynote) and high-retention explainers (Kurzgesagt, Vox, Screen Studio, HyperFrames) treat software and data as **physical objects inhabiting illuminated 3D space**. Amateur SaaS videos fail within the first **1.5–2.0 seconds** on X/Twitter and LinkedIn mobile feeds for four structural reasons:

1. **The Static Card / Figma Screenshot Disease:** Flat 2D rectangles stacked in a split column (`MonitorShell` left + 3 stacked dark boxes right) read like a PowerPoint slide deck rather than living software.
2. **The Text Wall Penalty (`>15–50` words/screen):** 80–90% of LinkedIn and X mobile viewers watch on mute autoplay. Forcing viewers to parse paragraphs (`calloutTitle` + multi-sentence `calloutSub` + 3–7 stacked metric bullets) triggers immediate scroll-away and kills dwell time.
3. **Uniform Entrance Fatigue & Idle Wobble:** Giving every card the identical `translateY(20px) + opacity` reveal—or vibrating an entire text container continuously with `Math.sin()` tilt/scale—either feels like a $15 template pack or blurs Chromium text rasterization.
4. **Missing Optical & Tactile Cues:** No directional keylight rim borders, no 3-tier contact/ambient/bleed shadow staging, no Screen Studio cursor glide + bounding-box focal push-in, and no self-drawing Bezier data flows.

**Core Law:** **Motion IS Information Hierarchy.** Every camera move, spring overshoot, specular glint, and cursor click must physically direct the viewer's eye to *one* focal idea in **<=5 overlay words**, changing visual focus every **1.8–3.0 seconds**, while synced voiceover and captions carry nuanced narrative.

---

## 2. World-Class Creator & Studio Benchmarks

### 2.1 Linear, Vercel & Raycast (Industrial Software-as-Glass)
* **Spatial Camera & 3D Perspective:** UI windows are treated as physical glass/aluminum slabs mapped into `perspective: 1100px–1400px` (`35mm–50mm` lens feel, never distorted extreme isometric). Windows enter with subtle `rotateX` / `rotateY` tilts (`±2°–8°`) and dolly forward along the Z-axis rather than flat 2D scaling.
* **Physics Over Fixed Timers:** Mass-spring-damper curves (`stiffness`, `damping`, `mass`) give modals and command palettes physical weight and a tight **`1.00 -> 1.018 -> 1.00`** overshoot rebound. Sibling items cascade with **`2–4 frame` (`33–67ms` @ 60fps)** stagger offsets so momentum visibly transfers across elements.
* **Signature Specular Rim Border:** A uniform `1px solid` border looks flat. High-craft slabs pair:
  1. An overhead directional gradient border (`135deg`, bright top-left highlight `rgba(255,255,255,0.22)` fading to `rgba(255,255,255,0.03)` bottom-right),
  2. An inner top bevel highlight (`inset 0 1px 0 rgba(255,255,255,0.14)`), and
  3. A moving diagonal specular glare (`linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.14) 50%, transparent 65%)`).
* **3-Tier Shadow Stack (Ambient Occlusion + Diffusion):**
  1. **Contact Shadow:** Tight blur (`4–10px`), high opacity (`0.45–0.65`), minimal Y offset (`2–4px`) anchoring the slab.
  2. **Soft Ambient Shadow:** Wide blur (`80–140px`), low opacity (`0.18–0.32`), deep Y offset (`32–48px`).
  3. **Colored Brand Bleed:** Subtle accent glow (`40–90px` blur, `0.12–0.24` opacity) cast behind the hero slab.

### 2.2 Apple Keynote & Hardware Reveal Films
* **Weightless Motorized Dolly & Parallax:** Continuous, micro-incremental Z-axis push-ins and lateral arcs separate foreground particles/glows (`1.3x`), hero product (`1.0x`), midground geometry (`0.6x`), and far backdrop (`0.2x`).
* **Surgical Rack Focus:** Instead of hard jump-cuts, Apple shifts the plane of sharpness (`blur(8px) -> blur(0px)`) from a micro-detail (e.g., machined edge / single CLI line) to wide context in tight sync with the voiceover beat.
* **Softbox Lighting & Perimeter Rim Separation:** Diffused wrap-around top gradients eliminate harsh hotspots, while razor-thin edge highlights separate dark hardware/UI (`#050811`) from dark backgrounds.
* **Magic Move Permanence:** Persistent anchors morph position and scale across beats rather than vanishing and reappearing from scratch.

### 2.3 Emil Kowalski (`animations.dev`, Sonner, Vaul), Sam Selikoff & Jhey Tompkins
* **The `<300ms` UI Responsiveness Ceiling (Emil Kowalski):**
  * Button press feedback: **`100–160ms`** (`6–10f` @ 60fps)
  * Tooltips & small popovers: **`125–200ms`** (`8–12f`)
  * Dropdowns & command selects: **`150–250ms`** (`9–15f`)
  * Heavy drawers / iOS sheets (Vaul): **`200–500ms`** (`12–30f`)
* **Never `ease-in` for Entrances:** Slow initial frames make interfaces feel laggy. Strong custom `ease-out` curves start immediately with rapid deceleration:
  * **Strong UI Enter/Exit:** `cubic-bezier(0.23, 1, 0.32, 1)`
  * **On-Screen Layout Morph (`ease-in-out` replacement):** `cubic-bezier(0.77, 0, 0.175, 1)`
  * **iOS Sheet / Vaul Drawer:** `cubic-bezier(0.32, 0.72, 0, 1)`
* **Restrained Bounce & Layout Choreography:** Keep spring `bounce` in **`0.1–0.3`** (reserve heavier bounce strictly for playful/elastic moments). Sam Selikoff's shared-layout choreography smoothly interpolates sibling coordinates across states instead of teleporting indices; Jhey Tompkins uses multi-stage CSS `linear()` curves and tactile physical detents.

### 2.4 Screen Studio (Modern Developer Demo Standard)
* **Synthesized Cursor Paths:** Raw screen recordings suffer from jagged mouse jitter and hesitation. Screen Studio re-maps cursors onto smooth **Catmull-Rom splines** + spring acceleration curves, adding subtle velocity-coupled directional tilt (`±4°–10°`) during rapid turns.
* **Bounding-Box Focal Zoom (`1.35x–2.1x`):** Automatically zooms and pans (`translateX = (centerX - focalX) * (scale - 1)`) onto clicked targets, active code blocks, or typing inputs so mobile viewers never squint at `12px` UI text.
* **Directional Motion Blur:** Applies subtle velocity-scaled directional blur specifically during fast cursor glides, zoom transitions, and panned slews—keeping settled resting frames razor-sharp.

### 2.5 Kurzgesagt & Vox (Editorial Explainer Craft)
* **Visual Metaphor First:** Abstract concepts become concrete physical diagrams, animated proportions, and kinetic charts rather than bullet lists.
* **Self-Drawing Trajectories & Morphs:** SVG `pathLength="1"` (`stroke-dasharray: 1; stroke-dashoffset: 1 -> 0`) draws relationships cleanly at the exact moment the narrator speaks them, augmented by 2.5D specular rim highlights.
* **Beat-Locked Typography:** Text overlays stay hyper-terse (1–5 words or single hero metrics) snapped cleanly to vocal inflection and foley transients.

### 2.6 HyperFrames Motion Doctrine (Deterministic HTML-to-Video Rules)
* **Single Deterministic Clock:** Every visual property is a pure function of `frame` and `fps`; zero `Math.random()`, `Date.now()`, or runtime DOM layout queries (`getBoundingClientRect` inside render ticks).
* **Vector Continuity Law:** How element/scene $N$ exits (Z-scale direction, translational velocity vector) determines how scene $N+1$ enters so multi-shot films flow as one continuous camera track.
* **Ban Uniform Entrance Fatigue:** Never repeat identical `translateY + fade` entrances across consecutive scenes. Alternate between:
  * *Word-by-word blur reveal:* `blur(6px) -> 0` + `opacity 0 -> 1` over `~0.13s` (`8f` @ 60fps), `0.067s` (`4f`) stagger, **zero geometric shift**.
  * *Color-sweep word reveal:* Ink luminance shift `0.07–0.1s` without translation.
  * *3D slab tilt settle* and *radial mask wipes*.
* **Ban Idle Wobble & Keep Stillness Before Climax:** Do not let headlines or content cards continuously bob or rock back and forth. Landed typography settles to dead-still `1.0x` crispness while motion transfers outward to background caustics, data packets, cursors, or camera slews.
* **Transform-Only Tweens + Gradient Grain:** Animate `x`, `y`, `scale`, `rotateX/Y/Z`, and `opacity`—never `width`/`height`/`top`/`left` reflows. Use subtle CSS `radial-gradient` / texture grain (`<=3.5%` opacity) over heavy SVG filter data URIs.

### 2.7 X/Twitter & LinkedIn (`360Brew`) Developer Video Pacing
* **Silent Autoplay (`80–90%` Mobile Views):** Videos must pass the **2-Second Muted Comprehension Test** (*in media res*: show live code execution, terminal diff, or 3D UI action immediately in frames `0–60`, never blank title cards).
* **LinkedIn `360Brew` Dwell & Retention Benchmarks:**
  * Median video dwell time is **`3.5–4.5s`**; pushing dwell **`>6.0s`** requires zoomed-in legible UI/code changes that invite engineer inspection.
  * Completion rates: **`<30s`** averages **`35–45%`**; **`30–90s`** averages **`35–40%`**; **`>90s`** drops **`<20%`**. Tight **`21–45s`** technical showcases hit peak developer retention.
  * `360Brew` semantically parses on-screen text overlays + speech transcript + post text; clean concise overlays (`<=5` words) outperform cluttered bullet paragraphs both visually and algorithmically.

---

## 3. Concrete Visual Mechanics & Mathematical Cookbook

### 3.1 Reconciling 3D Camera Motion with Remotion `MOTION.md` §6 Raster Hygiene
A critical engineering conflict often breaks Remotion builds: **continuous fractional camera scaling (`scale(1.0 + sin * 0.014)`) applied over DOM typography causes Chromium subpixel glyph blur and text jitter.**

**The World-Class Remotion Solution (Split-Plane Camera Architecture):**
1. **Layer 0 & 1 — Optical Backdrop & 3D Media/Diagram Stage:** `AmbientDepthLayers` (`0.2x` far, `0.6x` mid, `1.3x` foreground rim/bokeh) + SVG diagrams + video/screenshot UI mockups sit inside the 3D `CinematicCameraStage` (`perspective: 1200px`, `rotateX/Y`, dolly Z-push, focal Screen Studio zoom).
2. **Layer 2 — Crisp Settled Typography & Caption Overlay:** Headlines, kinetic overlays (`<=5` words), and bottom captions sit in a clean foreground plane (or settle via `spring()` within `<=18 frames` and snap strictly to `transform: 'none'`, exact `1.0x` scale).
3. **Discrete Focal Holds for Readable UI/Code:** When zooming into a UI mockup or code block via Screen Studio framing, transition smoothly using an eased spring over `18–28 frames`, then **hold cleanly** at the target focal stop (or at `1.0x` when reading dense terminal output `>=23px`) rather than wobbling continuously with `Math.sin()`.

### 3.2 Deterministic Spring & Easing Presets
All presets below are exported verbatim in [`src/tokens/worldAnimationKnowledge.ts`](../src/tokens/worldAnimationKnowledge.ts):

| Preset | Stiffness ($k$) | Damping ($c$) | Mass ($m$) | Clamp | Nominal Settle (@60fps) | Intended Motion Role |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| `snappyUi` | `520` | `36` | `0.80` | `false` | `~14f` (`233ms`) | Tactile badges, pills, toggle snaps (Linear/Emil) |
| `heroTilt3D` | `180` | `18` | `0.95` | `false` | `~26f` (`433ms`) | 3D UI slab arrival with subtle `~2%` physical overshoot |
| `cursorGlide` | `260` | `26` | `0.85` | `true` | `~18f` (`300ms`) | Screen Studio cursor transitions & focal target locks |
| `dollyPush` | `120` | `20` | `1.10` | `true` | `~34f` (`567ms`) | Smooth Apple-style optical camera push-in / zoom-to-focus |
| `tactileSheet` | `380` | `32` | `1.00` | `false` | `~20f` (`333ms`) | Floating drawers, glass modals, card elevation changes |
| `dataPulse` | `140` | `16` | `0.75` | `false` | `~24f` (`400ms`) | Self-drawing Bezier connections, gauge sweeps, sonar rings |
| `microPop` | `460` | `22` | `0.70` | `false` | `~18f` (`300ms`) | Click confirmation badges, checkmark stamps, ripple triggers |
| `heavyHardware` | `95` | `20` | `1.25` | `true` | `~42f` (`700ms`) | Monumental hardware reveals, exploded chassis separation |

### 3.3 Camera Choreography & 3-Plane Parallax Formulas
* **3-Plane Parallax Depth Factors:**
  * `far` (caustic glow / subtle grid): `0.20x` camera pan/drift
  * `mid` (translucent light geometry / secondary nodes): `0.60x`
  * `hero` (3D UI slab / primary diagram): `1.00x`
  * `foreground` (soft edge bokeh / rim flare): `1.30x`
* **Screen Studio Focal Transform (`computeScreenStudioFocusTransform`):**
  ```ts
  const translateX = (stageWidth / 2 - focalX) * (scale - 1);
  const translateY = (stageHeight / 2 - focalY) * (scale - 1);
  // Applied with transformOrigin: `${stageWidth / 2}px ${stageHeight / 2}px` or clamped bounds
  ```
* **Vector Continuity Law Between Shots:**
  * If Shot $A$ exits with forward push-in (`1.00 -> 1.12`), Shot $B$ enters from `0.92 -> 1.00` (same Z-velocity sign) so cuts feel like uninterrupted forward motion.

### 3.4 Specular Lighting, Gradient Borders & 3-Tier Shadows
* **Linear Dark Obsidian Glass (`linearObsidianGlass`):**
  * Surface: `rgba(13, 19, 34, 0.86)` with `backdropFilter: 'blur(24px)'`
  * Outer Rim Border Gradient (`135deg`): `linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.08) 45%, rgba(255,255,255,0.03) 100%)`
  * Inner Top Specular Bevel: `inset 0 1px 0 rgba(255, 255, 255, 0.14)`
  * 3-Tier Shadow Stack: `0 2px 6px rgba(0,0,0,0.55), 0 32px 80px -16px rgba(0,0,0,0.75), 0 0 48px rgba(56,189,248,0.16)`
* **Apple Editorial Oyster Light (`appleEditorialOyster`):**
  * Surface: `rgba(255, 255, 255, 0.88)` with `backdropFilter: 'blur(28px)'`
  * Inner Bevel: `inset 0 1px 0 rgba(255, 255, 255, 0.96)`
  * 3-Tier Shadow Stack: `0 2px 6px rgba(15,23,42,0.08), 0 28px 68px -14px rgba(15,23,42,0.14), 0 0 40px rgba(16,185,129,0.10)`

### 3.5 Cursor Choreography & Self-Drawing Cubic Bezier Packets
* **Cursor Spline:** Evaluate a 4-point **Catmull-Rom spline** (`evaluateCatmullRomPoint`) across cursor waypoints—never piecewise-linear sharp corners. Couple rotation angle to velocity vector (`atan2(vy, vx)` damped to `±10°`).
* **Click Impulse:** `3 frames` pre-click anticipation (`scale: 0.86`), release snap (`1.00`), simultaneously spawning an expanding concentric sonar ring (`radius: 8px -> 56px`, `opacity: 0.85 -> 0` over `22 frames` @ 60fps).
* **Self-Drawing SVG (`pathLength={1}`):** Always set `<path pathLength={1} strokeDasharray="1" strokeDashoffset={1 - clampedProgress} />` instead of hardcoding `1000` or `2200` pixel lengths.
* **Curved Bezier Data Packets:** Evaluate exact cubic Bezier position $B(t)$ and derivative tangent $\theta(t) = \text{atan2}(B'_y(t), B'_x(t))$ so packets ride strictly along curved connectors rather than cutting straight across chords.

### 3.6 Visual-First Pacing & `<=5`-Word Overlay Budget
* **Cold Open Hook:** `<=2.0s` (`0–60f` @ 30fps / `0–120f` @ 60fps) showing live motion, cursor action, or code execution.
* **Visual Interrupt Cadence:** Shift focal zoom, packet state, cursor target, or shot metaphor every **`1.8–3.0s`** (`maxStaticHoldSec: 3.0s`).
* **Strict Word Caps (Excluding Synced Captions):**
  * Kicker Pill: **`<=3` words**
  * Focal Overlay Headline: **`<=5` words**
  * Diagram Node Pill: **`<=3` words**
  * Metric Delta Badge: **`<=2` tokens** (e.g., `+525.7 MB`, `-97.3%`)
  * Simultaneous Non-Caption Words on Screen: **`<=10` words**

---

## 4. Honest Repo Teardown: Existing Compositions vs. World Benchmarks

We audited the live compositions and engine modules across `src/compositions/` and `src/engines/`. Below is an unvarnished, line-cited evaluation.

### 4.1 `src/compositions/sprint1_slate/` (`Sprint1DocMaster.tsx`, `Sprint1DocScenes.tsx`, `video01_timeline.json`, `video02_timeline.json`, `short_presets_sprint1.json`)
* **What Works:**
  * `settledSlideY` in `Sprint1DocScenes.tsx:32-34` properly snaps settled text containers to `transform: 'none'` past `s >= 0.998` (protecting crisp 1080p glyph rasterization).
  * `Sprint1DocMaster.tsx:177-216` keeps caption `fontWeight: 800` uniform across active/inactive words to eliminate horizontal layout jitter.
  * Real device recordings (`OffthreadVideo` with safe loop bounds `SAFE_CLIP_LOOPS`) prevent synthetic footage faking.
* **Why It Looks Boxy, Dated & Text-Heavy vs. World Benchmarks:**
  1. **Rigid Split-Column Box Prison (`Sprint1DocScenes.tsx:283-372`):** Nearly every shot renders the exact same 2-column grid: left flat `MonitorShell` (`1060x720`) + right stack of 3 opaque rectangular dark boxes (`#0D1526` / `#0B1322`) + a generic 26-bar `KineticPulseDeck` (`Math.sin` fake equalizer at lines `36-94`).
  2. **Extreme Text Walls (`video01_timeline.json`, `video02_timeline.json`):** Shot 1 (`id: 1`) simultaneously shows top editorial header (`ANDROID AI OPTIMIZER` + `actTitle` + `@HamzaShaikhAI`), `hudLabel` (`5` words), `calloutTitle` (`5` words), `calloutSub` (`19` words), 2 metric cards (`~12` words), and a 7-word caption bar—roughly **`50+` concurrent words**!
  3. **Zero Camera Choreography or 3D Depth (`Sprint1DocMaster.tsx`, `Sprint1DocScenes.tsx`):** No `perspective`, no 3D slab tilt, no Screen Studio focal zoom into UI details inside `MonitorShell`, and no multi-pass specular rim lighting (uses plain `2px solid ${accent}` box borders).
  4. **Uniform Entrance Fatigue (`snapSpring` lines `23-30`):** Every shot enters identically via `translateY(18..22px)`, and a `445`-frame (`14.8s`) shot relies on a crude `Math.floor(frame / 45)` highlight toggle across static cards.

### 4.2 `src/compositions/HybridProofShort.tsx` + `short_presets_sprint1.json`
* **What Works:** Respects 9:16 YouTube Shorts safe margins (`150px` right, `340px` lower-third bottom clearance, `520px` caption zone), clears debug tags, and uses real `430x932` mobile screen captures.
* **Concrete Gaps:**
  1. **Stacked 7-Card Tower Next to Phone (`HybridProofShort.tsx:325-364`):** Renders all 7 `beats` simultaneously as a vertical stack of rectangular cards beside the `405x878` phone bezel—explicitly creating the "stacked multi-beat text tower" clutter banned by visual-first standards.
  2. **Fractional Text Scaling Blur (`HybridProofShort.tsx:352`):** Applies `transform: scale(${isCurrent ? 1.02 : 0.98})` directly to text cards, forcing continuous non-1.0x Chromium glyph rasterization.
  3. **Unused Camera Zoom (`short_presets_sprint1.json`):** Every beat defines `"zoomScale": 1.0`, leaving the mobile screen capture completely static except for a `±8px` sinusoidal vertical bob (`continuousPanY = Math.cos(sec * 1.15) * 8`).

### 4.3 `src/compositions/ReaSystemArchitectureShowcase.tsx` (1,638 Lines)
* **What Works:** Warm `#F7F4EE` editorial oyster canvas (`OysterChromaticMesh`), `backdropFilter: blur(28px)` glass surfaces, diagonal specular shimmer wave on Act 5 (`lines 1344-1345, 1441`), simulated developer cursor (`lines 1348-1351, 1542-1558`), semantic zoom transitions (`enterScale 0.90 -> 1.0`, `exitScale 1.0 -> 1.18`), and 122 event-locked foley cues.
* **Concrete Gaps vs. Linear / Apple / HyperFrames:**
  1. **Continuous Fractional Scale + Sinusoidal Idle Wobble on ALL Text (`lines 1571-1606, 195, 523, 803, 1084, 1366`):** Stacks a master `scale(1.0 + sin * 0.014 + frame/2700 * 0.022) rotateX(...) rotateY(...)` wrapper *on top of* per-act `scale(camScale) rotateY(camTiltY)`. This directly violates `MOTION.md` §6 (blurring `JetBrains Mono` / `Playfair Display` text on every frame) and exhibits HyperFrames' "Idle Wobble" anti-pattern.
  2. **Linear Waypoint Cursor (`lines 1349-1350`):** Cursor uses piecewise-linear `interpolate(cursorProgress, [0, 0.4, 0.8, 1], ...)` creating sharp robotic corner turns without banking tilt or click sonar ripples.
  3. **Hard 1-Frame Teleports in Coverflow (`Act2EngineCoverflow:503-596`):** `activeIndex = Math.floor(actFrame / 52)` causes cards to snap instantaneously every `52` frames with `transition: 'none'` and zero spring interpolation between `translateX` / `rotateY` states.
  4. **Box-Row Pipelines Instead of Visual Diagrams (`Act1HookPipeline:308-405`):** Uses 4 stacked rectangular cards pulsing `scale(1.02)` instead of self-drawing Bezier graphs and moving packet streams.

### 4.4 `src/compositions/WordTimedEditorialProof.tsx` + `src/engines/shots/*` + `word_timed_proof/compiled_timeline.json`
* **What Works:** Strongest foundation in the repo. Mathematical WCAG contrast solver (`BrandThemeSolver.ts`), exact `WordBoundary` cue anchoring (`strikeAt`, `flipAt`, `pickAt`, `markAt`, `rightAt`), `>=0.35s` debounced SFX (`DebouncedSfxTrack`), `useSettledSlide` crisp `1.0x` text settlement, and 13 responsive `ShotRenderer` metaphors (`ShotDispatcher.tsx`).
* **Concrete Gaps vs. World Benchmarks:**
  1. **Zero Spatial Camera Rig (`ShotDispatcher.tsx:112-130`, `BrandContext.tsx`):** Every shot sits in a flat 2D `flex` container (`BrandStage` has only an ambient radial corner gradient shift). Zero `perspective`, zero 3D tilt, zero Vector Continuity between hard `<Sequence>` cuts, and zero parallax plane separation.
  2. **Static `BrowserSpotlightShot` (`AppAndCodeMockShots.tsx:221-302`):** Slaps a flat bordered rectangle (`boxShadow: '0 0 0 9999px rgba(10,12,16,0.36)'`) onto an unzoomed `<Img>`—lacking Screen Studio cursor travel, focal zoom into `mark`, 3D slab angle, and specular edge highlights.
  3. **Dense Multi-Bullet Shot Copy (`compiled_timeline.json:38-117`):** `CompareColumnsShot` renders ~56 words in `3.7s` (`111f`), and `PickListShot` renders ~40 words in `4.1s` (`123f`)—exceeding the `<=5` word focal overlay ceiling.
  4. **Primitive / Broken Engine Mechanics Discovered in `src/engines/`:**
     * `SelfDrawingSvgPath.tsx:36` & `RoadmapPathShot` (`StoryAndProcessShots.tsx:130`) hardcode `pathLength = 1000` / `approxLen = 2200` instead of SVG's normalized `pathLength={1}`, causing short lines to finish early and stall.
     * `ArchitecturalFlowchart.tsx:129-130` moves packets along a **straight linear chord** (`interpolate(packetPhase, [0, 1], [fromNode.x, toNode.x])`) even when `conn.curved === true`, cutting right across curved cubic Bezier connectors!
     * `DepthParallaxStage.tsx:56`, `HybridScreenCompositor.tsx:318`, and `KineticCodeWalkthrough.tsx:136` retain forbidden CSS `transition` properties (`transition: 'transform 0.04s ease-out'`, `transition: 'opacity 0.2s ease'`), breaking deterministic headless Remotion evaluation.
     * `KineticCodeWalkthrough.tsx:89, 121` scales the whole text container with unsettled `scale(${windowSpring})` and renders code at `15px` (below `MOTION.md` §6's `>=23px` desktop readability floor).

---

## 5. Concrete Remediation Blueprint (Actionable Contracts)

1. **For `@cinematic-engine` (`src/engines/cinematic/**`):**
   * Build `KineticMotionCurves.ts` importing/aligning with `WORLD_SPRING_PRESETS`, `WORLD_EASING_CURVES`, `evaluateCubicBezier2D`, and `evaluateCatmullRomPoint` from `src/tokens/worldAnimationKnowledge.ts`.
   * Build `AmbientDepthLayers.tsx` with true `0.2x` / `0.6x` / `1.3x` parallax planes and zero continuous text wobble.
   * Build `CinematicCameraStage.tsx` implementing discrete/eased Screen Studio focal push-ins (`computeScreenStudioFocusTransform`), Vector Continuity entry/exit curves, and optical vignette/keylight sweeps—isolating settled typography overlays from fractional scaling.
   * Build `HeroUiDevice3D.tsx` with 3-tier `WORLD_LIGHTING_PRESETS` shadow stacks, `135deg` specular rim borders, diagonal glare sweeps, and `<AnimatedCursor>` using Catmull-Rom paths + click compression + sonar ripple rings.
   * Build `VisualStreamDiagram.tsx` using `pathLength={1}` self-drawing SVG trajectories and exact $B(t)$ Bezier packet evaluation with trailing wakes and `<=3`-word node pills.
2. **For `@visual-shots` (`src/engines/shots/CinematicShots.tsx` + `CinematicVisualShowcase`):**
   * Enforce `WORLD_PACING_INVARIANTS`: `<=5` words per focal headline, `<=3` words per kicker/node pill, `>=75%` animated visual canvas area, `1.8–3.0s` visual interrupt cadence, zero stacked multi-bullet dark boxes, and `WordTimingSolver` word-locked VO + `>=0.35s` debounced SFX.
3. **For `@learn-curator` (Governance & Skills Proposal):**
   * Codify the `<=5`-word overlay rule, split-plane raster hygiene (`1.0x` settled typography vs. 3D optical media stage), Vector Continuity law, and ban on stacked split-column bullet boxes across `AGENTS.md` and `remotion-dastras` cinematic storytelling rules.
