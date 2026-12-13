#!/usr/bin/env node
/**
 * bin/test_p3_gates.js
 * Fast automated unit regression suite for P3 static AST linters, optical
 * radial-gradient anti-spoofing, PNG pixel decoding, and FFmpeg EBU R128 audio QA.
 */

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('assert');
const { execFileSync, spawnSync } = require('child_process');

const ROOT = process.cwd();
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rea_p3_test_'));

function writeClipWav(filePath, freq, amp, activeSec, totalSec) {
  const sr = 44100;
  const totalSamples = Math.floor(sr * totalSec);
  const activeSamples = Math.floor(sr * activeSec);
  const buf = Buffer.alloc(44 + totalSamples * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + totalSamples * 2, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(totalSamples * 2, 40);
  for (let i = 0; i < totalSamples; i++) {
    const val = i < activeSamples ? Math.sin((2 * Math.PI * freq * i) / sr) * amp : 0;
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, val)) * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buf);
}

try {
  // 1. AST motion-lint rejects inline CSS transition, Math.sin text wobble & caption fontWeight toggle
  const badTsx = path.join(tmpDir, 'bad_caption.tsx');
  fs.writeFileSync(
    badTsx,
    [
      "import React from 'react';",
      'export const BadCaption: React.FC<{ active: boolean }> = ({ active }) => {',
      '  const r = Math.random();',
      '  return (',
      '    <span style={{ transition: "all 0.2s ease", fontWeight: active ? 900 : 400, transform: `rotate(${Math.sin(r)}deg)` }}>',
      '      hello',
      '    </span>',
      '  );',
      '};',
    ].join('\n')
  );

  const mlRes = spawnSync(process.execPath, [path.join(ROOT, 'scripts/motion-lint.js'), `--file=${badTsx}`, '--json'], {
    encoding: 'utf8',
  });
  assert.strictEqual(mlRes.status, 1, 'motion-lint should exit 1 on bad TSX');
  const mlJson = JSON.parse(mlRes.stdout);
  const mlRules = new Set(mlJson.findings.map((f) => f.rule));
  assert(mlRules.has('no-css-transition'), 'expected no-css-transition AST rule');
  assert(mlRules.has('no-text-wobble'), 'expected no-text-wobble AST rule');
  assert(mlRules.has('no-caption-fontweight-reflow'), 'expected no-caption-fontweight-reflow AST rule');
  console.log('✔ [P3 Test 1/4] TypeScript AST motion-lint catches transition, text wobble & fontWeight reflow.');

  // 2. polish-and-overflow-lint rejects AST Math.random(), CSS transitions & unwaived muted composition
  const poRes = spawnSync(
    process.execPath,
    [path.join(ROOT, 'scripts/polish-and-overflow-lint.js'), `--file=${badTsx}`, '--json'],
    { encoding: 'utf8' }
  );
  assert.strictEqual(poRes.status, 1, 'audit-polish should exit 1 on Math.random() + muted comp');
  const poJson = JSON.parse(poRes.stdout);
  assert.strictEqual(poJson.determinismViolations, 1);
  assert.strictEqual(poJson.unwaivedMutedCount, 1);
  console.log('✔ [P3 Test 2/4] polish-and-overflow-lint enforces AST Math.random(), waivers, and exit 1.');

  // 3. mean-art-director: square 1080x1080 is NOT misclassified as 9:16 & smooth gradient cannot spoof >=75%
  const { measureVerticalContentOccupancy, runHeuristicArtDirectorQA } = require('../src/engines/studio/mean-art-director');
  const sqRes = runHeuristicArtDirectorQA({ width: 1080, height: 1080, skipCaptionPropChecks: true }, []);
  assert.strictEqual(sqRes.passed, true, '1080x1080 square without vertical ratio must not trigger 9:16 errors');

  const W = 64;
  const H = 64;
  const gradBuf = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 3;
      const dist = Math.hypot(x - W / 2, y - H / 2) / 48;
      gradBuf[i] = Math.round(20 + dist * 60);
      gradBuf[i + 1] = Math.round(30 + dist * 60);
      gradBuf[i + 2] = Math.round(50 + dist * 70);
    }
  }
  const gradOcc = measureVerticalContentOccupancy({ data: gradBuf, width: W, height: H });
  assert(gradOcc <= 25, `Smooth radial gradient occupancy must stay capped <=25%, got ${gradOcc}%`);
  console.log('✔ [P3 Test 3/4] mean-art-director fixes 1080x1080 aspect detection and rejects smooth gradient spoofing.');

  // 4. rea audio-qa catches -0.1 dBTP clipping + dead tail, and accepts normalized proof audio
  const clipWav = path.join(tmpDir, 'clip.wav');
  const tailWav = path.join(tmpDir, 'tail.wav');
  writeClipWav(clipWav, 220, 0.99, 2.0, 2.0);
  writeClipWav(tailWav, 220, 0.28, 0.5, 2.0);

  const qaClip = spawnSync(process.execPath, [path.join(ROOT, 'bin/rea-audio-qa.js'), clipWav, '--json'], { encoding: 'utf8' });
  assert.strictEqual(qaClip.status, 1, 'rea audio-qa must reject clipping -0.1 dBTP');
  const clipJson = JSON.parse(qaClip.stdout);
  assert(clipJson.findings.some((f) => f.code === 'true_peak_clipping'), 'expected true_peak_clipping finding');

  const qaTail = spawnSync(process.execPath, [path.join(ROOT, 'bin/rea-audio-qa.js'), tailWav, '--shorts', '--json'], { encoding: 'utf8' });
  assert.strictEqual(qaTail.status, 1, 'rea audio-qa must reject >0.25s trailing silence on Shorts');
  const tailJson = JSON.parse(qaTail.stdout);
  assert(tailJson.findings.some((f) => f.code === 'trailing_dead_air'), 'expected trailing_dead_air finding');

  const proofWav = path.join(ROOT, 'public/audio/word_timed_proof/vo_tight.wav');
  if (fs.existsSync(proofWav)) {
    const qaProof = execFileSync(process.execPath, [path.join(ROOT, 'bin/rea-audio-qa.js'), proofWav, '--json'], {
      encoding: 'utf8',
    });
    const proofJson = JSON.parse(qaProof);
    assert.strictEqual(proofJson.passed, true, 'normalized proof WAV must pass EBU R128 Audio QA');
  }
  console.log('✔ [P3 Test 4/4] rea audio-qa verified on clipping (-0.1 dBTP), trailing silence, and EBU R128 pass.\n');
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
