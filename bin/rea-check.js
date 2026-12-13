#!/usr/bin/env node
/**
 * bin/rea-check.js
 * Single-Browser Playwright Remotion Craft & Determinism Auditor.
 *
 * Usage:
 *   rea check <CompId> [--shots=timeline.json] [--motion-spec=comp.motion.json]
 *                      [--out-dir=out/qa/<CompId>] [--fps=8] [--review] [--json]
 */

'use strict';

const fs = require('fs');
const path = require('path');

function getFlagValue(args, prefix) {
  const match = args.find((a) => a.startsWith(prefix));
  return match ? match.slice(prefix.length) : null;
}

async function handleCheckCli(args) {
  const compId = args.find((a) => !a.startsWith('-'));
  if (!compId) {
    console.error('❌ Usage: rea check <CompId> [--shots=timeline.json] [--motion-spec=comp.motion.json] [--out-dir=...] [--review] [--json]');
    return false;
  }

  const distPath = path.resolve(__dirname, '../dist-cli/engines/qa/BrowserDomAuditor.js');
  if (!fs.existsSync(distPath)) {
    console.error('❌ Missing compiled dist-cli/engines/qa/BrowserDomAuditor.js. Run `npm run build:cli` first.');
    return false;
  }

  const { runBrowserDomAudit } = require(distPath);
  const shotsPath = getFlagValue(args, '--shots=');
  const motionSpecPath = getFlagValue(args, '--motion-spec=');
  const outDir = getFlagValue(args, '--out-dir=');
  const fpsStr = getFlagValue(args, '--fps=');
  const staticHoldStr = getFlagValue(args, '--max-static-hold=');
  const entryPoint = getFlagValue(args, '--entry=');
  const jsonMode = args.includes('--json');
  const review = args.includes('--review');

  const report = await runBrowserDomAudit({
    compositionId: compId,
    ...(shotsPath ? { shotsPath: path.resolve(shotsPath) } : {}),
    ...(motionSpecPath ? { motionSpecPath: path.resolve(motionSpecPath) } : {}),
    ...(outDir ? { outDir: path.resolve(outDir) } : {}),
    ...(fpsStr ? { sampleFps: Number(fpsStr) } : {}),
    ...(staticHoldStr ? { maxStaticHoldSec: Number(staticHoldStr) } : {}),
    ...(entryPoint ? { entryPoint: path.resolve(entryPoint) } : {}),
    review,
  });

  if (jsonMode) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`\n🔎 [REA Check] Single-Browser Audit for '${report.compositionId}'`);
    console.log(
      `   Resolution: ${report.metrics.width}x${report.metrics.height} @ ${report.metrics.fps}fps (${report.metrics.durationInFrames} frames)`
    );
    console.log(
      `   Seek Determinism [F_mid,0,F_mid]: ${report.determinismSeekSha256Match ? 'PASS (0-byte delta)' : 'FAIL'}`
    );
    console.log(
      `   Sweep: ${report.metrics.sampledFrames} frames in ${report.metrics.durationWallMs}ms (${report.metrics.sampleRenderFps} FPS) | Max static hold: ${report.metrics.maxStaticHoldSec}s | RAM: ${report.metrics.heapUsedMb} MB`
    );

    if (report.craftFindings.length === 0) {
      console.log('   Findings: 0 errors, 0 warnings.');
    } else {
      console.log(`   Findings (${report.craftFindings.length}):`);
      for (const f of report.craftFindings) {
        const icon = f.severity === 'error' ? '❌' : '⚠️ ';
        const colorHint = f.suggestedColor ? ` -> suggestedColor: ${f.suggestedColor}` : '';
        const snap = f.croppedSnapshotPath ? ` [crop: ${path.relative(process.cwd(), f.croppedSnapshotPath)}]` : '';
        console.log(`     ${icon} [f=${f.frame} @ ${f.timeSec}s] ${f.code}: ${f.message}${colorHint}${snap}`);
      }
    }

    if (report.reviewSheets) {
      console.log('   Review Contact Sheets:');
      console.log(`     • Beats:      ${report.reviewSheets.beatsPath}`);
      console.log(`     • Seams:      ${report.reviewSheets.seamsPath}`);
      console.log(`     • Phone 360px:${report.reviewSheets.phone360Path}`);
    }
    console.log(report.passed ? '\n✅ REA Check PASSED!\n' : '\n❌ REA Check FAILED!\n');
  }

  return report.passed;
}

if (require.main === module) {
  handleCheckCli(process.argv.slice(2))
    .then((ok) => process.exit(ok ? 0 : 1))
    .catch((err) => {
      console.error(`❌ [rea check] Fatal error: ${err.message}`);
      process.exit(1);
    });
}

module.exports = { handleCheckCli };
