/**
 * scripts/synthesize-proof-audio.js
 * Deterministic 16-bit PCM WAV cadence generator for proof showcase tracks
 * (public/audio/word_timed_proof/vo_tight.wav and public/audio/cinematic_visual/vo_tight.wav).
 * Preserves existing recorded/TTS WAVs when already present on disk unless --force is passed.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const SAMPLE_RATE = 44100;

function normalizeWavEbuR128(wavPath) {
  try {
    const ff = require('ffmpeg-static');
    if (!ff || !fs.existsSync(ff)) return;
    const tmp = `${wavPath}.norm.wav`;
    execFileSync(
      ff,
      ['-y', '-i', wavPath, '-af', 'loudnorm=I=-14.5:TP=-1.5:LRA=5', '-ar', String(SAMPLE_RATE), '-ac', '1', tmp],
      { stdio: 'pipe' }
    );
    if (fs.existsSync(tmp) && fs.statSync(tmp).size > 1024) {
      fs.renameSync(tmp, wavPath);
    }
  } catch {
    // Fallback leaves synthesized peak-safe PCM intact
  }
}

function writePcmWav(outPath, samples, sampleRate = SAMPLE_RATE) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, buffer);
}

function synthWordCadenceTrack(wordsJsonPath, outWavPath, force = false) {
  if (!force && fs.existsSync(outWavPath)) {
    return false;
  }
  const raw = JSON.parse(fs.readFileSync(wordsJsonPath, 'utf8'));
  const words = Array.isArray(raw) ? raw : raw.words || [];
  const durationSec = typeof raw.durationSec === 'number'
    ? raw.durationSec
    : words.reduce((max, w) => Math.max(max, Number(w.end || 0)), 5);

  const totalSamples = Math.max(SAMPLE_RATE, Math.ceil(durationSec * SAMPLE_RATE));
  const samples = new Float32Array(totalSamples);

  for (let wIdx = 0; wIdx < words.length; wIdx++) {
    const w = words[wIdx];
    const startSample = Math.max(0, Math.floor(Number(w.start || 0) * SAMPLE_RATE));
    const endSample = Math.min(totalSamples, Math.ceil(Number(w.end || 0) * SAMPLE_RATE));
    const span = Math.max(1, endSample - startSample);
    const fundamental = 148 + ((wIdx * 17) % 52);

    for (let s = startSample; s < endSample; s++) {
      const u = (s - startSample) / span;
      const t = s / SAMPLE_RATE;
      const env = Math.sin(Math.PI * u) * 0.24;
      const carrier =
        Math.sin(2 * Math.PI * fundamental * t) * 0.65 +
        Math.sin(2 * Math.PI * (fundamental * 2.01) * t) * 0.25;
      samples[s] += carrier * env;
    }
  }

  writePcmWav(outWavPath, samples);
  normalizeWavEbuR128(outWavPath);
  return true;
}

if (require.main === module) {
  const force = process.argv.includes('--force');
  const repoRoot = path.resolve(__dirname, '..');
  const specs = [
    [
      path.join(repoRoot, 'src/compositions/word_timed_proof/words.json'),
      path.join(repoRoot, 'public/audio/word_timed_proof/vo_tight.wav'),
    ],
    [
      path.join(repoRoot, 'src/compositions/cinematic_visual/words.json'),
      path.join(repoRoot, 'public/audio/cinematic_visual/vo_tight.wav'),
    ],
  ];
  for (const [wordsPath, wavPath] of specs) {
    if (fs.existsSync(wordsPath)) {
      const wrote = synthWordCadenceTrack(wordsPath, wavPath, force);
      console.log(`${wrote ? '✔ Generated' : '• Preserved'} ${path.relative(repoRoot, wavPath)}`);
    }
  }
}

module.exports = { synthWordCadenceTrack };
