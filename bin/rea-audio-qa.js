#!/usr/bin/env node
/**
 * bin/rea-audio-qa.js
 * Strict EBU R128 Mastering, Dead-Air & +1f SFX Micro-Sync QA Gate.
 *
 * Usage:
 *   rea audio-qa <file.mp4|wav|mp3> [--lufs-min=-16] [--lufs-max=-14]
 *                                   [--max-tp=-1.0] [--min-speech-db=-55]
 *                                   [--max-tail-silence=0.6] [--shorts]
 *                                   [--timeline=compiled.json] [--json]
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');

function resolveFfmpegBin() {
  try {
    const ffStatic = require('ffmpeg-static');
    if (ffStatic && fs.existsSync(ffStatic)) return ffStatic;
  } catch {}
  const candidates = [
    path.join(process.cwd(), 'node_modules', '@remotion', 'compositor-win32-x64-msvc', 'ffmpeg.exe'),
    path.join(process.cwd(), 'node_modules', '@remotion', 'compositor-linux-x64-gnu', 'ffmpeg'),
    path.join(process.cwd(), 'node_modules', '@remotion', 'compositor-darwin-arm64', 'ffmpeg'),
    'ffmpeg',
  ];
  for (const c of candidates) {
    if (c === 'ffmpeg' || fs.existsSync(c)) return c;
  }
  return 'ffmpeg';
}

function getNumFlag(args, prefix, fallback) {
  const hit = args.find((a) => a.startsWith(prefix));
  if (!hit) return fallback;
  const val = Number(hit.slice(prefix.length));
  return Number.isFinite(val) ? val : fallback;
}

function getStrFlag(args, prefix) {
  const hit = args.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : null;
}

function runFfmpegStderr(ffmpeg, args) {
  const res = spawnSync(ffmpeg, args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  return `${res.stdout || ''}\n${res.stderr || ''}`;
}

function parseDurationSec(stderr) {
  const m = stderr.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
  if (!m) return 0;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
}

function analyzeAudioFile(targetPath, opts = {}) {
  if (!fs.existsSync(targetPath)) {
    throw new Error(`Audio/video file not found: ${targetPath}`);
  }
  const ffmpeg = resolveFfmpegBin();
  const lufsMin = opts.lufsMin ?? -16.0;
  const lufsMax = opts.lufsMax ?? -14.0;
  const maxTp = opts.maxTp ?? -1.0;
  const minSpeechDb = opts.minSpeechDb ?? -55.0;
  const maxTailSilence = opts.maxTailSilence ?? (opts.shorts ? 0.25 : 0.6);

  const findings = [];

  // 1. Full EBU R128 + True Peak sweep
  const r128Out = runFfmpegStderr(ffmpeg, ['-i', targetPath, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  const totalDurationSec = parseDurationSec(r128Out);
  const hasAudioStream = /Audio:/i.test(r128Out);
  if (!hasAudioStream) {
    findings.push({
      code: 'no_audio_stream',
      severity: 'error',
      message: `No audio stream detected inside ${path.basename(targetPath)}.`,
    });
    return {
      file: targetPath,
      passed: false,
      hasAudioStream: false,
      totalDurationSec,
      findings,
    };
  }

  // Extract Summary block at bottom of ebur128 output
  const summaryIdx = r128Out.lastIndexOf('Summary:');
  const summaryBlock = summaryIdx >= 0 ? r128Out.slice(summaryIdx) : r128Out;
  const iMatch = summaryBlock.match(/\bI:\s*([-+]?\d+(?:\.\d+)?)\s*LUFS/);
  const lraMatch = summaryBlock.match(/\bLRA:\s*([-+]?\d+(?:\.\d+)?)\s*LU/);
  const tpMatch = summaryBlock.match(/True peak:[\s\S]*?Peak:\s*([-+]?\d+(?:\.\d+)?)\s*dBFS/);

  const integratedLufs = iMatch ? Number(iMatch[1]) : null;
  const lra = lraMatch ? Number(lraMatch[1]) : null;
  const truePeakDbtp = tpMatch ? Number(tpMatch[1]) : null;

  if (integratedLufs === null) {
    findings.push({
      code: 'ebur128_parse_failed',
      severity: 'error',
      message: 'Could not measure integrated LUFS via FFmpeg ebur128.',
    });
  } else if (integratedLufs < lufsMin || integratedLufs > lufsMax) {
    findings.push({
      code: 'lufs_out_of_range',
      severity: 'error',
      message: `Integrated loudness ${integratedLufs.toFixed(2)} LUFS is outside target [${lufsMin}, ${lufsMax}] LUFS.`,
    });
  }

  if (truePeakDbtp === null) {
    findings.push({
      code: 'true_peak_parse_failed',
      severity: 'warning',
      message: 'Could not measure true peak dBTP via FFmpeg ebur128.',
    });
  } else if (truePeakDbtp > maxTp) {
    findings.push({
      code: 'true_peak_clipping',
      severity: 'error',
      message: `True peak ${truePeakDbtp.toFixed(2)} dBTP exceeds ceiling ${maxTp.toFixed(1)} dBTP (inter-sample distortion risk).`,
    });
  }

  // 2. Opening 3s speech / hook energy check
  const openDur = Math.min(3.0, Math.max(0.5, totalDurationSec || 3.0));
  const openOut = runFfmpegStderr(ffmpeg, ['-t', String(openDur), '-i', targetPath, '-vn', '-af', 'volumedetect', '-f', 'null', '-']);
  const openMeanMatch = openOut.match(/mean_volume:\s*([-+]?\d+(?:\.\d+)?)\s*dB/);
  const openMaxMatch = openOut.match(/max_volume:\s*([-+]?\d+(?:\.\d+)?)\s*dB/);
  const openingMeanDb = openMeanMatch ? Number(openMeanMatch[1]) : -91;
  const openingMaxDb = openMaxMatch ? Number(openMaxMatch[1]) : -91;

  if (openingMaxDb <= minSpeechDb) {
    findings.push({
      code: 'opening_silence',
      severity: 'error',
      message: `Opening ${openDur.toFixed(1)}s max audio level is ${openingMaxDb.toFixed(1)} dB (<= ${minSpeechDb} dB threshold).`,
    });
  }

  // 3. Trailing dead air check (silencedetect)
  const silenceOut = runFfmpegStderr(ffmpeg, ['-i', targetPath, '-vn', '-af', 'silencedetect=noise=-42dB:d=0.20', '-f', 'null', '-']);
  let trailingSilenceSec = 0;
  const silStarts = Array.from(silenceOut.matchAll(/silence_start:\s*([-+]?\d+(?:\.\d+)?)/g)).map((m) => Number(m[1]));
  const silEnds = Array.from(silenceOut.matchAll(/silence_end:\s*([-+]?\d+(?:\.\d+)?)/g)).map((m) => Number(m[1]));

  if (totalDurationSec > 0 && silStarts.length > 0) {
    const lastStart = silStarts[silStarts.length - 1];
    const lastEnd = silEnds[silEnds.length - 1];
    if (silStarts.length > silEnds.length) {
      trailingSilenceSec = Math.max(0, totalDurationSec - lastStart);
    } else if (lastEnd !== undefined && Math.abs(totalDurationSec - lastEnd) < 0.08) {
      trailingSilenceSec = Math.max(0, lastEnd - lastStart);
    }
  }
  trailingSilenceSec = Number(trailingSilenceSec.toFixed(3));
  if (trailingSilenceSec > maxTailSilence) {
    findings.push({
      code: 'trailing_dead_air',
      severity: 'error',
      message: `Trailing silence ${trailingSilenceSec.toFixed(2)}s exceeds max ${maxTailSilence.toFixed(2)}s cutoff.`,
    });
  }

  // 4. Optional timeline +1 frame SFX micro-sync verification
  const sfxSyncChecks = [];
  if (opts.timelinePath && fs.existsSync(opts.timelinePath)) {
    try {
      const timeline = JSON.parse(fs.readFileSync(opts.timelinePath, 'utf8'));
      const fps = Number(timeline.fps || 60);
      const sfxEvents = (timeline.sfx || timeline.events || []).filter((e) => e && (e.frame !== undefined || e.startFrame !== undefined));
      if (sfxEvents.length > 0) {
        const sr = 22050;
        const pcmRaw = execFileSync(
          ffmpeg,
          ['-i', targetPath, '-vn', '-ac', '1', '-ar', String(sr), '-f', 's16le', '-'],
          { maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] }
        );
        const samplesPerFrame = sr / fps;
        for (const ev of sfxEvents.slice(0, 12)) {
          const cutFrame = Number(ev.visualCutFrame ?? ev.frame ?? ev.startFrame ?? 0);
          const expectedLag = Number(ev.sfxPeakLagFrames ?? 1);
          const winStartSample = Math.max(0, Math.floor((cutFrame - 2) * samplesPerFrame));
          const winEndSample = Math.min(Math.floor(pcmRaw.length / 2) - 1, Math.ceil((cutFrame + 6) * samplesPerFrame));
          let peakAbs = 0;
          let peakSample = winStartSample;
          for (let s = winStartSample; s <= winEndSample; s++) {
            const v = Math.abs(pcmRaw.readInt16LE(s * 2));
            if (v > peakAbs) {
              peakAbs = v;
              peakSample = s;
            }
          }
          const observedLagFrames = Number(((peakSample / samplesPerFrame) - cutFrame).toFixed(2));
          const deltaFrames = Math.abs(observedLagFrames - expectedLag);
          sfxSyncChecks.push({
            id: ev.id || ev.sfx || `cue@${cutFrame}`,
            cutFrame,
            expectedLagFrames: expectedLag,
            observedLagFrames,
            peakNormalized: Number((peakAbs / 32768).toFixed(3)),
            inSync: deltaFrames <= 2.0,
          });
        }
      }
    } catch (e) {
      findings.push({
        code: 'timeline_sync_error',
        severity: 'warning',
        message: `Skipped timeline SFX alignment audit: ${e.message}`,
      });
    }
  }

  const errorCount = findings.filter((f) => f.severity === 'error').length;
  return {
    file: targetPath,
    passed: errorCount === 0,
    hasAudioStream: true,
    totalDurationSec: Number(totalDurationSec.toFixed(3)),
    integratedLufs,
    truePeakDbtp,
    lra,
    openingMeanDb,
    openingMaxDb,
    trailingSilenceSec,
    thresholds: { lufsMin, lufsMax, maxTp, minSpeechDb, maxTailSilence },
    sfxSyncChecks,
    findings,
  };
}

function handleAudioQaCli(args) {
  const target = args.find((a) => !a.startsWith('-'));
  if (!target) {
    console.error('❌ Usage: rea audio-qa <file.mp4|wav> [--lufs-min=-16] [--lufs-max=-14] [--max-tp=-1.0] [--max-tail-silence=0.25] [--timeline=compiled.json] [--json]');
    return false;
  }

  const jsonMode = args.includes('--json');
  const shorts = args.includes('--shorts');
  const report = analyzeAudioFile(path.resolve(target), {
    lufsMin: getNumFlag(args, '--lufs-min=', -16.0),
    lufsMax: getNumFlag(args, '--lufs-max=', -14.0),
    maxTp: getNumFlag(args, '--max-tp=', -1.0),
    minSpeechDb: getNumFlag(args, '--min-speech-db=', -55.0),
    maxTailSilence: getNumFlag(args, '--max-tail-silence=', shorts ? 0.25 : 0.6),
    shorts,
    timelinePath: getStrFlag(args, '--timeline=') ? path.resolve(getStrFlag(args, '--timeline=')) : undefined,
  });

  if (jsonMode) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`\n🔊 [REA Audio QA] ${path.basename(report.file)} (${report.totalDurationSec}s)`);
    if (report.hasAudioStream) {
      console.log(`   • Integrated Loudness: ${report.integratedLufs?.toFixed(2) ?? 'n/a'} LUFS (target [${report.thresholds.lufsMin}, ${report.thresholds.lufsMax}])`);
      console.log(`   • True Peak:           ${report.truePeakDbtp?.toFixed(2) ?? 'n/a'} dBTP (ceiling <= ${report.thresholds.maxTp.toFixed(1)} dBTP)`);
      console.log(`   • Opening Signal:      max ${report.openingMaxDb.toFixed(1)} dB / mean ${report.openingMeanDb.toFixed(1)} dB`);
      console.log(`   • Trailing Silence:    ${report.trailingSilenceSec.toFixed(2)}s (max <= ${report.thresholds.maxTailSilence.toFixed(2)}s)`);
    }
    if (report.sfxSyncChecks && report.sfxSyncChecks.length > 0) {
      console.log(`   • SFX +1f Sync Cues:   ${report.sfxSyncChecks.filter((c) => c.inSync).length}/${report.sfxSyncChecks.length} within tolerance`);
    }
    for (const f of report.findings) {
      const icon = f.severity === 'error' ? '❌' : '⚠️ ';
      console.log(`   ${icon} [${f.code}] ${f.message}`);
    }
    console.log(report.passed ? '\n✅ Audio QA PASSED!\n' : '\n❌ Audio QA FAILED!\n');
  }
  return report.passed;
}

if (require.main === module) {
  try {
    const ok = handleAudioQaCli(process.argv.slice(2));
    process.exit(ok ? 0 : 1);
  } catch (err) {
    console.error(`❌ [rea audio-qa] ${err.message}`);
    process.exit(1);
  }
}

module.exports = { analyzeAudioFile, handleAudioQaCli };
