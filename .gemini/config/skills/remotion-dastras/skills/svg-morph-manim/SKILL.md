---
name: svg-morph-manim
description: Topological Flubber SVG path morphing, Manim CE sidecar proofs, and normalized pathLength=100 curves.
---

# SVG Morphing & Manim Proofs

- Use `VectorMorphEngine` (`src/engines/vector/VectorMorphEngine.tsx`) backed by `flubber.interpolate(fromPath, toPath)` and `evalManimSmooth(t, 10)` (or `kind: "svg-morph"` in `ShotDispatcher`).
- Use `pathLength={100}` + `strokeDasharray={100}` on all self-drawing SVG strokes (`SelfDrawingSvgPath` and `RoadmapPathShot`).
- For vector geometry & mathematical LaTeX proofs, render clips with `rea manim <scene.py> <SceneName> [--quality=qm] [--fps=60]` and mount with `kind: "manim-proof"` or `<OffthreadVideo>`.
- Use `DeterministicLottiePlayer` (`lottie-web`/`dotlottie-web`) and `DeterministicRivePlayer` (`@rive-app/canvas`) for frame-scrubbed character actors.
