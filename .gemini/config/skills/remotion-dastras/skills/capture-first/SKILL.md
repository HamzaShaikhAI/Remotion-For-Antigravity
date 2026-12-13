---
name: capture-first
description: Deterministic Playwright frame-stepped web capture, offline Mercator map baking, and HyperFrames hybrid compositing.
---

# Capture-First & Hybrid Workflows

1. **Web UI / App Recording (`rea capture`):** Run `rea capture <url> --out=public/clips/<clip>.mp4 --fps=30 --duration=4` to freeze `requestAnimationFrame` & virtual time in Playwright Chromium and transcode clean H.264 MP4 + `.meta.json`.
2. **Offline Map Baking (`rea bake-map`):** Run `rea bake-map --origin=lat,lng --dest=lat,lng --out=public/assets/maps/route.png` before mounting inside map scenes.
3. **HyperFrames Hybrid (`rea hybrid-render`):** Render HTML/GSAP/Canvas sequences via `rea hybrid-render hyperframes-reel --out=...mp4`, then overlay captions/HUD inside `<HyperFramesClip>` (`kind: "hyperframes-clip"`).
4. **Spec Gate (`rea spec`):** Run `rea spec init` & `rea spec validate spec/spec.json` before composing scenes.
