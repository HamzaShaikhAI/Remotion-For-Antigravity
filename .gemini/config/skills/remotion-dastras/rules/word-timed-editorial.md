# Word-Timed Editorial Story & Brand Design Rules

This rule codifies the production architecture for creating crisp, high-retention editorial explainer and developer product videos in REA across both `16:9` horizontal and `9:16` vertical Shorts.

## 1. Establish the Brand Design System First
- Run `rea brand init --preset=editorialCream` (or `--preset=darkObsidian`, `swissBlueprint`, `cyberNight`) before coding any composition.
- Use `rea brand grill` to generate `brand/grill.html` when exploring visual styles with the user.
- Run `rea brand audit` to verify WCAG contrast (`>= 4.5:1` small ink, `>= 7.0:1` primary text) mathematically via `BrandThemeSolver`.
- Record every visual review correction as a dated rule: `rea brand add-rule "2026-12-08 — Keep terminal cards dark even on cream canvas"`.

## 2. Audio-First Word Timing (Never Guess Frame Numbers)
- Synthesize or align narration BEFORE animating cuts:
  - `rea words --file=script.txt --out=public/audio/vo.wav --tighten` captures exact `WordBoundary` millisecond timings (`words.json`), trims pauses `>0.30s` down to `0.22s` (preserving explicit `<break time="0.6s"/>` pauses), normalizes to `-14 LUFS`, and remaps timestamps into `vo_tight.words.json`.
  - For external voice/recorded audio, use `rea tighten audio.mp3 --words=words.json` or `rea words --from-sub=subs.vtt`.
- Anchor every shot (`at="phrase"`) and internal cue (`cues: { stampAt: "free" }`) with `rea compile-shots shots.json --words=vo_tight.words.json`.

## 3. Show Metaphors, Not Paragraph Walls
- Prefer components in `src/engines/shots/` wrapped in `<WordTimedMovie>` / `<BrandStage>`:
  `word-slam`, `strike-flip`, `pick-list`, `compare`, `bars`, `gauge`, `meter`, `roadmap`, `receipt`, `tracks`, `terminal`, `chat`, `spotlight`.
- Landed headline text stays crisp and stationary (`1.0x` scale after entrance spring settles) — never apply continuous blur-inducing zoom/pulse loops on text.
- Never wrap captured app screenshots or `<OffthreadVideo>` in fake browser URL chrome or taskbar clutter; use `<BrowserSpotlightShot>` (`mark` box) to highlight real features directly.

## 4. Debounced Foley Discipline
- Render cue audio via `<DebouncedSfxTrack>` (`minGapSec: 0.35`).
- Rotate subtle takes (`paper_slide.wav`, `ui_card_pop.wav`, `stamp_press.wav`, `impact_thud.wav`, `ui_soft_tap.wav`) and reserve dialogue clarity by holding SFX at `~0.28–0.35` volume and background music around `~0.12–0.16`.
- Do not blanket transitions with repetitive metallic elevator/bell chimes.

## 5. Mandatory Pre-Render Storyboard Contact Sheet Gate
- Before launching a full MP4 render, generate a labeled contact sheet:
  `rea storyboard <CompositionId> --shots=compiled.json --out=storyboard.jpg`
- Visually inspect `storyboard.jpg` with `read_file` to verify contrast, zero overflow across `16:9` and `9:16` safe zones, and exact cue pacing before running `rea render`.
