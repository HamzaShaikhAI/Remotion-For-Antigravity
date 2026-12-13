#!/usr/bin/env node
/**
 * scripts/run-benchmarks.js
 * Canonical Multi-Engine Benchmark Harness (`rea benchmark [--suite=fast|full] [--review] [--save-baseline]`).
 *
 * Reuses a single Remotion webpack bundle across the entire suite, evaluates every
 * composition with Playwright BrowserDomAuditor + FFmpeg EBU R128 Audio QA, and
 * emits a truthful JSON telemetry report (`reports/benchmarks/baseline.json` or `--out=...`).
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { bundle } = require('@remotion/bundler');

function getArg(args, prefix) {
  const hit = args.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : null;
}

async function runBenchmarkSuite(args = process.argv.slice(2)) {
  const manifestPath = path.resolve(process.cwd(), 'benchmarks/suite.manifest.json');
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Missing benchmark manifest: ${manifestPath}`);
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const suiteName = getArg(args, '--suite=') || 'fast';
  const saveBaseline = args.includes('--save-baseline');
  const review = args.includes('--review');
  const jsonMode = args.includes('--json');
  const outOverride = getArg(args, '--out=');

  const selectedIds = manifest.suites[suiteName];
  if (!selectedIds || selectedIds.length === 0) {
    throw new Error(`Unknown suite '${suiteName}'. Expected 'fast' or 'full'.`);
  }

  const auditorDist = path.resolve(process.cwd(), 'dist-cli/engines/qa/BrowserDomAuditor.js');
  if (!fs.existsSync(auditorDist)) {
    throw new Error('Missing dist-cli/engines/qa/BrowserDomAuditor.js. Run `npm run build:cli` first.');
  }
  const { runBrowserDomAudit } = require(auditorDist);
  const { analyzeAudioFile } = require('../bin/rea-audio-qa');
  const { runCode2VideoCriticLoop } = require('../src/engines/studio/mean-art-director');

  if (!jsonMode) {
    console.log(`\n🏁 [REA Benchmark Suite] Running '${suiteName}' tier (${selectedIds.length} compositions)...`);
  }

  const bundleStart = Date.now();
  const bundleLocation = await bundle({
    entryPoint: path.resolve(process.cwd(), 'src/index.ts'),
    enableCaching: true,
    onProgress: () => undefined,
  });
  const bundleMs = Date.now() - bundleStart;
  if (!jsonMode) {
    console.log(`   📦 Single-pass bundle built in ${(bundleMs / 1000).toFixed(1)}s`);
  }

  const results = [];
  let allPassed = true;

  for (const id of selectedIds) {
    const meta = manifest.benchmarks.find((b) => b.id === id);
    if (!meta) throw new Error(`Benchmark '${id}' missing metadata entry.`);

    const qaOutDir = path.resolve(process.cwd(), 'out/benchmarks', id);
    const checkReport = await runBrowserDomAudit({
      compositionId: id,
      bundleLocation,
      outDir: qaOutDir,
      sampleFps: 8,
      maxSamples: 32,
      opticalStepSec: suiteName === 'full' ? 0.75 : 0.5,
      review,
      maxStaticHoldSec: meta.maxStaticHoldSec ?? manifest.thresholds.maxStaticHoldSec,
    });

    const audioPath = path.resolve(process.cwd(), meta.audioAsset);
    const audioReport = fs.existsSync(audioPath)
      ? analyzeAudioFile(audioPath, {
          lufsMin: manifest.thresholds.audioLufsMin,
          lufsMax: manifest.thresholds.audioLufsMax,
          maxTp: manifest.thresholds.audioMaxTruePeakDbtp,
          shorts: Boolean(meta.shorts),
        })
      : {
          passed: false,
          hasAudioStream: false,
          findings: [{ code: 'missing_audio', severity: 'error', message: `Missing ${meta.audioAsset}` }],
        };

    const critic = await runCode2VideoCriticLoop({ checkReport, maxIterations: 1 });

    const thresholds = manifest.thresholds;
    const gateChecks = {
      determinism: checkReport.determinismSeekSha256Match === thresholds.determinismSeekSha256Match,
      noCheckErrors: checkReport.passed,
      wcagClean: checkReport.metrics.wcagFailures <= thresholds.maxWcagFailures,
      overlapClean: checkReport.metrics.overlapFailures <= thresholds.maxOverlapFailures,
      safeZoneClean: checkReport.metrics.safeZoneFailures <= thresholds.maxSafeZoneFailures,
      staticHoldClean: checkReport.metrics.maxStaticHoldSec <= thresholds.maxStaticHoldSec,
      heapBudget: checkReport.metrics.chromiumHeapMb <= thresholds.maxHeapMb,
      audioMastered: Boolean(audioReport.passed),
    };
    const benchPassed = Object.values(gateChecks).every(Boolean);
    if (!benchPassed) allPassed = false;

    const record = {
      id,
      style: meta.style,
      level: meta.level,
      passed: benchPassed,
      gateChecks,
      domMetrics: checkReport.metrics,
      determinismSeekSha256Match: checkReport.determinismSeekSha256Match,
      craftFindingsCount: checkReport.craftFindings.length,
      craftFindings: checkReport.craftFindings,
      audio: {
        passed: audioReport.passed,
        integratedLufs: audioReport.integratedLufs ?? null,
        truePeakDbtp: audioReport.truePeakDbtp ?? null,
        trailingSilenceSec: audioReport.trailingSilenceSec ?? null,
      },
      criticGrade: critic.grade,
    };
    results.push(record);

    if (!jsonMode) {
      const tag = benchPassed ? '✅ PASS' : '❌ FAIL';
      console.log(
        `   ${tag} ${id} | seek=${record.determinismSeekSha256Match} | fps=${checkReport.metrics.sampleRenderFps} | staticMax=${checkReport.metrics.maxStaticHoldSec}s | findings=${record.craftFindingsCount} | LUFS=${audioReport.integratedLufs?.toFixed(1) ?? 'n/a'} dB`
      );
      for (const f of checkReport.craftFindings) {
        console.log(`        -> [${f.severity}] ${f.code} (${f.frame}): ${f.message}`);
      }
    }
  }

  const reportPayload = {
    schemaVersion: '1.0.0',
    suite: suiteName,
    timestamp: new Date().toISOString(),
    nodeVersion: process.version,
    platform: process.platform,
    bundleWallMs: bundleMs,
    passed: allPassed,
    thresholds: manifest.thresholds,
    benchmarks: results,
  };

  const reportPath = path.resolve(
    process.cwd(),
    outOverride || (saveBaseline ? 'reports/benchmarks/baseline.json' : 'reports/benchmarks/latest.json')
  );
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, JSON.stringify(reportPayload, null, 2), 'utf8');

  if (jsonMode) {
    console.log(JSON.stringify(reportPayload, null, 2));
  } else {
    console.log(`\n📄 Report written: ${path.relative(process.cwd(), reportPath)}`);
    console.log(allPassed ? '✅ Benchmark suite PASSED!\n' : '❌ Benchmark suite FAILED!\n');
  }

  return allPassed;
}

if (require.main === module) {
  runBenchmarkSuite(process.argv.slice(2))
    .then((ok) => process.exit(ok ? 0 : 1))
    .catch((err) => {
      console.error(`❌ [rea benchmark] ${err.message}`);
      process.exit(1);
    });
}

module.exports = { runBenchmarkSuite };
