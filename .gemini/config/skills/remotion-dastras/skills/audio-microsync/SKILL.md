---
name: audio-microsync
description: WordBoundary timing, +1f SFX transient alignment, -14 LUFS / -1.0 dBTP mastering, and audio-qa verification.
---

# Audio Micro-Sync & Mastering (`rea audio-qa`)

- Generate speech + WordBoundary tokens first: `rea words --file=script.txt --tighten [--align=whispercpp|webgpu]`.
- Percussive SFX cues (`slam`, `pop`, `stamp`, `drop`) automatically schedule `+1` frame behind keyframe peak velocity (`sfxPeakLagFrames: 1`) while maintaining `>= 0.35s` debounce spacing.
- FFmpeg normalization uses `loudnorm=I=-14:LRA=11:TP=-1.0` (`-1.0 dBTP` true-peak ceiling).
- Always run `rea audio-qa <out.mp4|wav>` to verify integrated LUFS (`-16..-14`), true peak (`<= -1.0 dBTP`), and zero dead trailing silence.
