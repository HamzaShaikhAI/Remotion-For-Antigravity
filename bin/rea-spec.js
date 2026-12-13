const fs = require('fs');
const path = require('path');

function loadSpecModule() {
  const repoRoot = path.resolve(__dirname, '..');
  const compiled = path.join(repoRoot, 'dist-cli', 'schemas', 'VideoSpecSchema.js');
  if (fs.existsSync(compiled)) return require(compiled);
  return require(path.join(repoRoot, 'src', 'schemas', 'VideoSpecSchema.ts'));
}

function getFlag(args, name, fallback) {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(`--${name}=`.length) : fallback;
}

function buildStarterSpec(title, ratio) {
  const isVertical = ratio === '9:16';
  const width = isVertical ? 1080 : ratio === '1:1' ? 1080 : 1920;
  const height = isVertical ? 1920 : ratio === '1:1' ? 1080 : ratio === '4:5' ? 1350 : 1080;
  return {
    schemaVersion: '1.0.0',
    title,
    aspectRatio: ratio,
    width,
    height,
    fps: 60,
    durationSec: 12,
    hookBudgetWords: 5,
    maxSimultaneousOverlayWords: 8,
    maxStaticHoldSec: 2.5,
    minSfxGapSec: 0.35,
    targetLufs: -14,
    maxTruePeakDbtp: -1.0,
    bannedTropesPresent: [],
    scenes: [
      {
        id: 'hook_webgl_stage',
        kind: 'webgl-hero-stage',
        startSec: 0,
        durationSec: 3.0,
        maxStaticHoldSec: 2.2,
        headline: 'Deterministic Engine Runtime Proof',
        kicker: '60 FPS R3F',
        visualMetaphor: 'Orbiting R3F shader core inside dark studio stage',
        cameraAction: 'Dolly push-in with +1f impact slam',
        sfxSec: 0.0,
        sfxRole: 'slam',
      },
      {
        id: 'stream_architecture',
        kind: 'data-flow-stream',
        startSec: 3.0,
        durationSec: 4.5,
        maxStaticHoldSec: 2.4,
        headline: 'Live Bezier Token Flow',
        kicker: 'Zero Overflow',
        visualMetaphor: 'Aspect-locked SVG Bezier packets pulsing into node pills',
        cameraAction: 'Camera focus pan across stream stages',
        sfxSec: 3.0,
        sfxRole: 'reveal',
      },
      {
        id: 'shiki_ast_morph',
        kind: 'shiki-code-morph',
        startSec: 7.5,
        durationSec: 4.5,
        maxStaticHoldSec: 2.5,
        headline: 'Verified TypeScript Compile Gate',
        kicker: 'Shiki AST',
        visualMetaphor: 'Settled 24px monospace Shiki token transition',
        cameraAction: 'Subtle optical zoom lock at 1.0x clarity',
        sfxSec: 7.5,
        sfxRole: 'switch',
      },
    ],
  };
}

function buildStorylinesMd(title) {
  return `# Storyline Options — ${title}

## Option A: Capture-First Live Proof (Recommended)
- **Hook (0.0–2.0s):** Cold open straight into WebGL core / real Playwright capture. Zero text wall.
- **Arc:** Live latency/FPS flow diagram -> Shiki code diff morph -> Passing QA gate proof.
- **Anti-Trope Check:** Zero split-column \`calloutTitle + calloutSub\`, max 5 words per overlay.

## Option B: Manim Mathematical Derivation
- **Hook (0.0–2.0s):** Smooth S-curve transform from legacy stutter curve to Remotion spring.
- **Arc:** Bezier tangent visualization -> Flubber shape morph -> EBU R128 loudness meter lock.

## Option C: 9:16 Vertical Shorts Retention Cut
- **Hook (0.0–1.5s):** Full-bleed WebGL + 40%+ upper visual anchor, bottom 320px clear for captions & UI.
- **Arc:** 2.0s visual state shift cadence paired with >=0.35s debounced tactile foley.
`;
}

function buildSpecMd(spec) {
  return `# Quantitative Production Specification — ${spec.title}

- **Format:** ${spec.aspectRatio} (${spec.width}x${spec.height} @ ${spec.fps}fps, ${spec.durationSec}s)
- **Hook Overlay Budget:** <= ${spec.hookBudgetWords} words
- **Simultaneous Non-Caption Words:** <= ${spec.maxSimultaneousOverlayWords}
- **Max Static Hold:** <= ${spec.maxStaticHoldSec}s
- **SFX Minimum Gap:** >= ${spec.minSfxGapSec}s
- **Loudness / True Peak:** ${spec.targetLufs} LUFS / <= ${spec.maxTruePeakDbtp} dBTP

## Shot List
${spec.scenes
  .map(
    (s, i) =>
      `${i + 1}. \`[${s.startSec}s - ${(s.startSec + s.durationSec).toFixed(1)}s]\` **${s.kind}** — "${s.headline}" (${s.visualMetaphor})`
  )
  .join('\n')}
`;
}

function handleSpecCli(args = []) {
  const sub = args[0];
  if (sub === 'init') {
    const targetDir = path.resolve(process.cwd(), getFlag(args, 'dir', args[1] && !args[1].startsWith('-') ? args[1] : 'spec'));
    const title = getFlag(args, 'title', 'REA Flagship Showcase');
    const ratio = getFlag(args, 'ratio', '16:9');
    const spec = buildStarterSpec(title, ratio);
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(path.join(targetDir, 'spec.json'), JSON.stringify(spec, null, 2), 'utf8');
    fs.writeFileSync(path.join(targetDir, 'STORYLINES.md'), buildStorylinesMd(title), 'utf8');
    fs.writeFileSync(path.join(targetDir, 'SPEC.md'), buildSpecMd(spec), 'utf8');
    console.log(`✔ Initialized Spec-First artifacts in ${path.relative(process.cwd(), targetDir)}:`);
    console.log('  - spec.json');
    console.log('  - STORYLINES.md');
    console.log('  - SPEC.md');
    return true;
  }

  if (sub === 'validate') {
    const fileArg = args[1] && !args[1].startsWith('-') ? args[1] : getFlag(args, 'file', 'spec/spec.json');
    const abs = path.resolve(process.cwd(), fileArg);
    if (!fs.existsSync(abs)) {
      console.error(`✖ Spec file not found: ${abs}`);
      return false;
    }
    const raw = JSON.parse(fs.readFileSync(abs, 'utf8'));
    const { validateVideoSpec } = loadSpecModule();
    const res = validateVideoSpec(raw);
    if (!res.valid) {
      console.error(`✖ VideoSpec validation failed (${fileArg}):`);
      res.errors.forEach((e) => console.error(`  - ${e}`));
      return false;
    }
    console.log(`✔ VideoSpec validated (${fileArg}): ${res.data.scenes.length} scenes, ${res.data.durationSec}s @ ${res.data.fps}fps (${res.data.aspectRatio}).`);
    return true;
  }

  console.error('Usage: rea spec <init|validate> [path] [--title="..."] [--ratio=16:9|9:16]');
  return false;
}

module.exports = { handleSpecCli };
