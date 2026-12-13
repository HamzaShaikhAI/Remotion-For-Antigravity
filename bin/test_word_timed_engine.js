/**
 * Verification Suite for REA Word-Timing, Brand Contrast Solver,
 * Debounced SFX Scheduler, Shot Compiler & Upstream Audit Scanner.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const {
  getContrastRatio,
  solveBrandTheme,
  auditThemeContrast,
  defaultBrandConfig,
  generateBrandMarkdown,
  generateGrillHtml,
} = require('../src/engines/design/brandThemeCore.js');

const {
  findCueSec,
  parseSrtOrVttToWords,
  buildTightenedTimelinePlan,
  remapWordsThroughPlan,
  scheduleDebouncedSfx,
  resolveShotTimeline,
} = require('../src/engines/audio/wordTimingCore.js');

const { compileShotsFile } = require('../bin/rea-shots.js');
const upstreamModPath = fs.existsSync(path.resolve(__dirname, '../dist-cli/engines/sync/UpstreamSyncEngine.js'))
  ? '../dist-cli/engines/sync/UpstreamSyncEngine.js'
  : '../src/engines/sync/UpstreamSyncEngine.ts';
const { UpstreamSyncEngine } = require(upstreamModPath);

function testBrandSolverAndWcagEnforcement() {
  console.log('1. Testing BrandThemeSolver & WCAG automatic contrast repair...');
  const lightResolved = solveBrandTheme(defaultBrandConfig('editorialCream', '16:9'));
  const lightAudit = auditThemeContrast(lightResolved);
  assert.strictEqual(lightAudit.passed, true, 'Editorial Cream must pass all WCAG checks');

  const darkResolved = solveBrandTheme(defaultBrandConfig('darkObsidian', '9:16'));
  const darkAudit = auditThemeContrast(darkResolved);
  assert.strictEqual(darkAudit.passed, true, 'Dark Obsidian must pass all WCAG checks');

  // Feed deliberately bad low-contrast light yellow ink/accent on warm cream bg
  const badInput = {
    preset: 'editorialCream',
    palette: {
      bg: '#F5F4EE',
      ink: '#DFDCCE',
      inkMuted: '#D6D2C4',
      accent: '#E9DF85',
    },
  };
  const repaired = solveBrandTheme(badInput);
  const repairedAudit = auditThemeContrast(repaired);
  assert.strictEqual(repairedAudit.passed, true, 'Contrast solver should repair low-contrast inputs automatically');
  assert.ok(getContrastRatio(repaired.colors.ink, repaired.colors.bg) >= 7.0);
  assert.ok(getContrastRatio(repaired.colors.accentText, repaired.colors.bg) >= 4.5);

  const md = generateBrandMarkdown(defaultBrandConfig('editorialCream'));
  assert.ok(md.includes('Editorial Cream') || md.includes('WCAG Contrast Audit'));
  const grill = generateGrillHtml(defaultBrandConfig('editorialCream'));
  assert.ok(grill.includes('REA Brand Design Grill') && grill.includes('editorialCream'));
  console.log('   ✔ Passed WCAG contrast enforcement, theme solving, markdown & grill generation.');
}

function testWordTimingAndPauseTightener() {
  console.log('2. Testing Word-Timing cue lookup, pause tightening & timestamp remapping...');
  const sampleWords = [
    { word: 'First,', start: 0.1, end: 0.4 },
    { word: 'guess', start: 0.45, end: 0.7 },
    { word: 'frames.', start: 0.72, end: 1.1 },
    // 1.0s long dead pause 1.1 -> 2.1 (should tighten!)
    { word: 'Now', start: 2.1, end: 2.35 },
    { word: 'align', start: 2.38, end: 2.75 },
    // 0.7s preserved intentional break 2.75 -> 3.45
    { word: 'everything.', start: 3.45, end: 4.1 },
  ];

  assert.strictEqual(findCueSec(sampleWords, 'guess frames'), 0.45);
  assert.strictEqual(findCueSec(sampleWords, 'guess frames', { edge: 'end' }), 1.1);
  assert.throws(() => findCueSec(sampleWords, 'nonexistent phrase'), /not found/);

  const silences = [
    { start: 1.12, end: 2.08 },
    { start: 2.76, end: 3.44 },
  ];
  const plan = buildTightenedTimelinePlan(4.3, silences, {
    maxPauseSec: 0.3,
    targetPauseSec: 0.22,
    preserveRanges: [{ start: 2.7, end: 3.5 }],
  });
  assert.strictEqual(plan.trimmedPauseCount, 1, 'Only non-preserved pause should trim');
  assert.ok(plan.savedSec > 0.65, `Expected >0.65s saved, got ${plan.savedSec}`);

  const remapped = remapWordsThroughPlan(sampleWords, plan.segments);
  const nowWord = remapped.find((w) => w.word === 'Now');
  const everyWord = remapped.find((w) => w.word === 'everything.');
  assert.ok(nowWord.start < 1.5, `Expected "Now" shifted earlier (<1.5s), got ${nowWord.start}`);
  const gapBetweenAlignAndEverything = everyWord.start - remapped.find((w) => w.word === 'align').end;
  assert.ok(gapBetweenAlignAndEverything >= 0.62, `Preserved pause must remain >=0.62s, got ${gapBetweenAlignAndEverything}`);

  const parsedVtt = parseSrtOrVttToWords('WEBVTT\n\n00:00:01.000 --> 00:00:02.000\nHello dark box\n');
  assert.strictEqual(parsedVtt.length, 3);
  assert.strictEqual(parsedVtt[0].word, 'Hello');
  console.log('   ✔ Passed cue phrase resolution, silence plan trimming, break preservation & VTT parsing.');
}

function testDebouncedSfxAndShotCompiler() {
  console.log('3. Testing Debounced SFX scheduler (>=0.35s) & Declarative Shot Compiler...');
  const noisyCues = [
    { sec: 1.0, role: 'pop' },
    { sec: 1.12, role: 'pop' }, // Too close (<0.35s) -> must drop
    { sec: 1.25, role: 'reveal' }, // Still <0.35s from 1.0 -> must drop
    { sec: 1.4, role: 'pop' }, // >=0.35s from 1.0 -> must keep & rotate take!
  ];
  const debounced = scheduleDebouncedSfx(noisyCues, { fps: 30, minGapSec: 0.35 });
  assert.strictEqual(debounced.length, 2, 'Debouncer must drop triggers closer than 0.35s');
  assert.notStrictEqual(debounced[0].asset, debounced[1].asset, 'Consecutive pops must rotate WAV takes');

  const compiled = compileShotsFile(
    path.resolve(process.cwd(), 'src/compositions/word_timed_proof/shots.json'),
    { wordsPath: path.resolve(process.cwd(), 'src/compositions/word_timed_proof/words.json') }
  );
  assert.strictEqual(compiled.shots.length, 7);
  assert.strictEqual(compiled.shots[0].fromFrame, 0);
  assert.ok(compiled.totalFrames > 0);
  console.log('   ✔ Passed SFX debouncing (>=0.35s), take rotation, and shot compiler verification.');
}

function testRealUpstreamAudit() {
  console.log('4. Testing real UpstreamSyncEngine filesystem audit...');
  const audit = UpstreamSyncEngine.audit();
  const detCheck = audit.checks.find((c) => c.name.includes('Deterministic Frame Derivation'));
  assert.ok(detCheck, 'Determinism check present');
  assert.strictEqual(detCheck.status, 'PASSED', `Expected deterministic scan PASSED, got ${detCheck.details}`);
  console.log(`   ✔ Passed UpstreamSyncEngine audit (score=${audit.score}/100).`);
}

testBrandSolverAndWcagEnforcement();
testWordTimingAndPauseTightener();
testDebouncedSfxAndShotCompiler();
testRealUpstreamAudit();
console.log('\nALL WORD-TIMED ENGINE & BRAND TESTS PASSED!\n');
