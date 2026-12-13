---
name: word-timed-edit
description: Execute audio-first, word-locked video editing: capture WordBoundary timings, tighten >0.30s silences with -14 LUFS loudness normalization, compile declarative metaphor shots (`shots.json`), and verify a stitched storyboard contact sheet before rendering.
---

# Word-Timed Editorial Workflow (`rea words` -> `rea compile-shots` -> `rea storyboard`)

## Step 1 — Synthesize or Parse Word Timings + Tighten Pauses
For a spoken script supporting `<break time="0.6s"/>` intentional pauses:
```bash
node bin/rea-cli.js words --file=script.txt --voice=en-US-AndrewNeural --out=public/audio/vo.wav --tighten
```
Outputs `vo.wav`, `vo.words.json`, `vo_tight.wav` (`-14 LUFS`, `12ms` fades, pauses `>0.30s` trimmed to `0.22s`), and remapped `vo_tight.words.json`.

For existing narration audio + transcript:
```bash
node bin/rea-cli.js tighten raw_vo.mp3 public/audio/vo_tight.wav --words=words.json --out-words=vo_tight.words.json
```

## Step 2 — Author Declarative Metaphor Shots (`shots.json`)
Anchor each shot's `at` phrase directly to words in `vo_tight.words.json` using any of the 13 shot kinds (`word-slam`, `strike-flip`, `pick-list`, `compare`, `bars`, `gauge`, `meter`, `roadmap`, `receipt`, `tracks`, `terminal`, `chat`, `spotlight`).

```bash
node bin/rea-cli.js compile-shots shots.json --words=vo_tight.words.json --fps=30 --out=public/compiled_timeline.json
```

## Step 3 — Pre-Render Storyboard Gate & Final QA
1. Render 1 still per shot stitched into one labeled contact sheet:
   ```bash
   node bin/rea-cli.js storyboard <CompId> --shots=public/compiled_timeline.json --out=storyboard.jpg
   ```
2. Visually inspect `storyboard.jpg` via `read_file`. Fix any crowding, low contrast, or misplaced `mark` coordinates first.
3. Run static lint + render + post-render pixel-delta verification:
   ```bash
   npx tsc --noEmit
   node bin/rea-cli.js audit-polish
   node bin/rea-cli.js render <CompId> out.mp4
   ```
