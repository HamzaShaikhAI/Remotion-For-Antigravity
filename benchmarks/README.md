# REA Canonical Multi-Engine Benchmark Suite

Six deterministic compositions covering **Styles 1–8** and **Motion Craft Levels 4–5** for continuous regression verification via `rea benchmark`.

## Suites

- **`fast` tier (PRs / quick local regression):** `BenchShikiCodeExplainer`, `BenchShortsRetention9x16`
- **`full` tier (main pushes / nightly):** All 6 compositions in `benchmarks/suite.manifest.json`

## Reference Compositions

1. **`BenchSaas3dLaunch`** (`1920×1080`, `60fps`, `25s`) — `<ThreeCanvas>` WebGL hero mesh + specular rim parallax + `@remotion/motion-blur` + EBU R128 normalized audio.
2. **`BenchScreenStudioApp`** (`1920×1080`, `60fps`, `20s`) — Catmull-Rom spline cursor + `1.8x` focal push-in + `CinematicCameraStage` multi-plane parallax.
3. **`BenchShikiCodeExplainer`** (`1920×1080`, `60fps`, `25s`) — AST `ShikiCodeStage` syntax morphing (`>=23px` desktop readability floor) + Fireship-tempo word timing + zero-reflow `SyncedCaptions`.
4. **`BenchFlubberManimProof`** (`1920×1080`, `60fps`, `30s`) — `Flubber` SVG silhouette morphing + `evalManimSmooth` math curves + `VisualStreamDiagram` $B(t)$ Bezier packets.
5. **`BenchHyperFramesHybrid`** (`1920×1080`, `60fps`, `20s`) — Hybrid HTML/GSAP composition slot (`HyperFramesClip` with deterministic canvas fallback) inside `CinematicCameraStage`.
6. **`BenchShortsRetention9x16`** (`1080×1920`, `60fps`, `22s`) — Strict `860×1280` universal `9:16` safe zone + procedural `DeterministicLottiePlayer` actor + `>=28px` zero-reflow captions + `-14 LUFS / <= -1 dBTP` audio.

## Running Benchmarks

```bash
node bin/rea-cli.js benchmark --suite=fast
node bin/rea-cli.js benchmark --suite=full
```
