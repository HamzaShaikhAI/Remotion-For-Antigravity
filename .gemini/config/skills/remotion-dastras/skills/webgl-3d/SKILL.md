---
name: webgl-3d
description: Real @remotion/three R3F shader stages, WebGL2 uniforms, and motion blur compositing.
---

# WebGL & 3D Shader Stage (`R3fShaderStage`)

- Use `R3fShaderStage` (`src/engines/three/R3fShaderStage.tsx`) or `kind: "webgl-hero-stage"` for real `@react-three/fiber` + `@remotion/three` `<ThreeCanvas>` stages.
- Pass `shader: "plasma" | "aurora" | "holo-grid"` and `model: "icosa-core" | "torus-knot" | "data-lattice"`.
- Headless OpenGL is preconfigured via `Config.setChromiumOpenGlRenderer('angle')` in `remotion.config.ts`.
- Use `WebGlShaderPipeline` (`src/engines/visual/WebGlShaderPipeline.tsx`) and `CanvasEffectsMatrix` (`@remotion/motion-blur` `<CameraMotionBlur>` + `@remotion/effects`) instead of linear CSS filters.
