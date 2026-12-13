---
name: rea-video
description: Render and verify deterministic React videos in Antigravity/Claude Code using the REA CLI pipeline.
---

# REA Video Compiler Skill (`rea-video`)

Follow the full specification in [AGENTS.md](../../../AGENTS.md) and [CLAUDE.md](../../../CLAUDE.md):
- Never run raw `npx remotion` commands directly — invoke `node bin/rea-cli.js <cmd>`.
- Always start with `rea spec init` / `rea spec validate` before coding scenes.
- Keep visual overlays `<= 5` words (`<= 3` words for kickers/pills), settle typography to `transform: none` (`1.0x`), use normalized `pathLength={100}` for SVG draws, and pass `rea check` + `rea audio-qa` prior to final release.
