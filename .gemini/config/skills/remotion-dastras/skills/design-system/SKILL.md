---
name: design-system
description: Build and audit a semantic, WCAG-verified Brand Design System (`brand/design.json` + `brand/design.md`), generate interactive click-to-preview design grills, and log dated production rules.
---

# Brand Design System Skill (`rea brand`)

Use this skill at the start of every project or channel setup instead of hardcoding dark cyan/slate boxes.

## Commands
- **List presets:** `node bin/rea-cli.js brand presets` (`editorialCream`, `darkObsidian`, `swissBlueprint`, `cyberNight`)
- **Initialize workspace tokens:** `node bin/rea-cli.js brand init --preset=editorialCream --ratio=16:9 --name="Channel Name"`
- **Interactive HTML visual grill:** `node bin/rea-cli.js brand grill` -> opens/generates `brand/grill.html` where choices live-preview Hero, Compare Cards, Palette contrast, and Export JSON.
- **WCAG Contrast Verification:** `node bin/rea-cli.js brand audit`
- **Persist user feedback:** `node bin/rea-cli.js brand add-rule "Prefer warm cream background with dark terminal chrome"`

## Remotion Usage
Wrap scenes in `<BrandStage design={...}>` (or pass `design` to `<WordTimedMovie>`). Call `useBrandTheme()` inside custom components to read resolved WCAG-audited `theme.colors`, `theme.typography`, `isVertical`, and `safePadding`.
