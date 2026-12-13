# CLAUDE.md — Remotion For Antigravity (REA)

This repository uses the **REA (Remotion Engine for Antigravity)** deterministic compiler & QA suite.
Always follow `AGENTS.md` alongside this quick guide:

## Mandatory Workflow Order
1. **Spec First:** Run `node bin/rea-cli.js spec init <dir> --ratio=16:9|9:16` -> author `STORYLINES.md` + `spec.json` -> verify with `node bin/rea-cli.js spec validate <dir>/spec.json`.
2. **Capture / Assets:** Record live UI via `rea capture <url> --out=public/clips/...mp4`, bake terrain via `rea bake-map`, or synthesize TTS/timing with `rea words --tighten` (`+1f` SFX peak lag, `-14 LUFS`, `<= -1.0 dBTP`).
3. **Compose (`<= 5` Words / Overlay):** Prefer L4–L5 visual shots in `ShotDispatcher` (`webgl-hero-stage`, `svg-morph`, `shiki-code-morph`, `data-flow-stream`, `kinetic-metric-orb`, `hyperframes-clip`, `manim-proof`, `lottie-actor`, `rive-actor`). Never use linear CSS transitions or text-wall sidebars.
4. **Verify:** Run `npm test && rea validate && rea motion-lint && rea audit-polish && rea check <CompId> && rea audio-qa <out.mp4>` before delivery.
