#!/usr/bin/env node
/**
 * REA Declarative Shot Compiler & Pre-Render Contact-Sheet Storyboard Generator
 * 1) `rea compile-shots <shots.json> [--words=words.json] [--fps=30] [--out=timeline.json]`
 * 2) `rea storyboard <compId> [--shots=timeline.json] [--frames=0,60,...] [--out=storyboard.jpg] [--cols=4]`
 *    Bundles once via @remotion/bundler and reuses one headless Chrome instance via @remotion/renderer.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { resolveShotTimeline } = require('../src/engines/audio/wordTimingCore.js');
const { validateVideoSpec } = (() => {
  const compiled = path.resolve(__dirname, '../dist-cli/schemas/VideoSpecSchema.js');
  if (fs.existsSync(compiled)) return require(compiled);
  try {
    return require('../src/schemas/VideoSpecSchema.ts');
  } catch {
    return {};
  }
})();

const SUPPORTED_KINDS = new Set([
  'word-slam',
  'strike-flip',
  'pick-list',
  'compare',
  'bars',
  'gauge',
  'meter',
  'roadmap',
  'receipt',
  'tracks',
  'terminal',
  'chat',
  'spotlight',
  'cinematic-focus',
  'hero-3d-ui',
  'data-flow-stream',
  'kinetic-metric-orb',
  'webgl-hero-stage',
  'svg-morph',
  'shiki-code-morph',
  'hyperframes-clip',
  'manim-proof',
  'lottie-actor',
  'rive-actor',
]);

function getFlag(args, name) {
  const prefix = `--${name}=`;
  const hit = args.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : undefined;
}

function compileShotsFile(shotsPath, options = {}) {
  if (!fs.existsSync(shotsPath)) {
    throw new Error(`Shots definition file not found: ${shotsPath}`);
  }
  if (options.specPath) {
    const absSpec = path.resolve(process.cwd(), options.specPath);
    if (!fs.existsSync(absSpec)) throw new Error(`Spec file not found: ${absSpec}`);
    if (typeof validateVideoSpec === 'function') {
      const check = validateVideoSpec(JSON.parse(fs.readFileSync(absSpec, 'utf8')));
      if (!check.valid) {
        throw new Error(`Spec validation failed (${options.specPath}): ${check.errors.join('; ')}`);
      }
    }
  }
  const spec = JSON.parse(fs.readFileSync(shotsPath, 'utf8'));
  const shots = Array.isArray(spec) ? spec : spec.shots || [];
  if (shots.length === 0) {
    throw new Error(`Shots array is empty in ${shotsPath}`);
  }

  for (const s of shots) {
    if (!s.id || !s.kind) {
      throw new Error(`Every shot requires "id" and "kind". Found: ${JSON.stringify(s)}`);
    }
    if (!SUPPORTED_KINDS.has(s.kind)) {
      throw new Error(`Unsupported shot kind "${s.kind}". Valid: ${[...SUPPORTED_KINDS].join(', ')}`);
    }
  }

  let words = [];
  let durationSec = options.totalDurationSec ?? spec.durationSec;
  if (options.wordsPath && fs.existsSync(options.wordsPath)) {
    const wordsRaw = JSON.parse(fs.readFileSync(options.wordsPath, 'utf8'));
    words = Array.isArray(wordsRaw) ? wordsRaw : wordsRaw.words || [];
    if (!durationSec && typeof wordsRaw.durationSec === 'number') {
      durationSec = wordsRaw.durationSec;
    }
  }

  let sfxDebounceSec = 0.35;
  const brandJsonPath = options.brandPath || path.join(process.cwd(), 'brand', 'design.json');
  if (fs.existsSync(brandJsonPath)) {
    try {
      const b = JSON.parse(fs.readFileSync(brandJsonPath, 'utf8'));
      if (b.motionPolicy && typeof b.motionPolicy.sfxDebounceSec === 'number') {
        sfxDebounceSec = b.motionPolicy.sfxDebounceSec;
      }
    } catch {}
  }

  const fps = Number(options.fps ?? spec.fps ?? 30);
  const compiled = resolveShotTimeline(shots, words, {
    fps,
    totalDurationSec: durationSec,
    sfxDebounceSec,
  });

  const payload = {
    schemaVersion: '1.0.0',
    sourceShots: shotsPath,
    sourceWords: options.wordsPath || null,
    ...compiled,
  };

  if (options.outPath) {
    fs.mkdirSync(path.dirname(path.resolve(options.outPath)), { recursive: true });
    fs.writeFileSync(options.outPath, JSON.stringify(payload, null, 2), 'utf8');
  }

  return payload;
}

function stitchContactSheet(tiles, outPath, cols = 4) {
  const pyScript = `
import json, math, sys
from PIL import Image, ImageDraw, ImageFont

tiles = json.loads(sys.argv[1])
out_path = sys.argv[2]
cols = max(1, int(sys.argv[3]))

loaded = []
for t in tiles:
    im = Image.open(t["path"]).convert("RGB")
    loaded.append((im, t["label"]))

tw = 480
th = max(220, int(round(tw * loaded[0][0].height / loaded[0][0].width)))
header_h = 34
pad = 14
rows = math.ceil(len(loaded) / cols)
canvas_w = cols * tw + (cols + 1) * pad
canvas_h = rows * (th + header_h) + (rows + 1) * pad

sheet = Image.new("RGB", (canvas_w, canvas_h), (24, 23, 21))
draw = ImageDraw.Draw(sheet)
font = ImageFont.load_default()

for idx, (im, label) in enumerate(loaded):
    r = idx // cols
    c = idx % cols
    x = pad + c * (tw + pad)
    y = pad + r * (th + header_h + pad)
    draw.rectangle([x, y, x + tw, y + header_h], fill=(38, 36, 32))
    draw.text((x + 10, y + 10), label[:64], fill=(245, 244, 238), font=font)
    resized = im.resize((tw, th), Image.Resampling.LANCZOS)
    sheet.paste(resized, (x, y + header_h))

sheet.save(out_path, quality=92)
print(f"Saved storyboard contact sheet: {out_path} ({canvas_w}x{canvas_h}, {len(loaded)} frames)")
`.trim();

  const res = spawnSync('python', ['-c', pyScript, JSON.stringify(tiles), outPath, String(cols)], {
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
  });
  if (res.status !== 0) {
    throw new Error(`Storyboard stitch failed: ${res.stderr || res.stdout}`);
  }
  if (res.stdout) process.stdout.write(res.stdout);
}

function handleCompileShotsCli(args = []) {
  const shotsPath = args[0] && !args[0].startsWith('--') ? args[0] : getFlag(args, 'shots');
  if (!shotsPath) {
    console.error('Usage: rea compile-shots <shots.json> [--words=words.json] [--fps=30] [--out=compiled_timeline.json]');
    return false;
  }
  const wordsPath = getFlag(args, 'words');
  const specPath = getFlag(args, 'spec');
  const fps = parseInt(getFlag(args, 'fps') || '30', 10);
  const outPath = getFlag(args, 'out') || shotsPath.replace(/\.json$/i, '.compiled.json');
  const compiled = compileShotsFile(shotsPath, { wordsPath, specPath, fps, outPath });

  console.log(`\nShot Timeline Compiled:`);
  console.log(`  Duration: ${compiled.totalDurationSec}s (${compiled.totalFrames} frames @ ${compiled.fps}fps)`);
  console.log(`  Shots:    ${compiled.shots.length} word-anchored scenes`);
  compiled.shots.forEach((s) => {
    console.log(
      `    #${s.index + 1} [${s.kind}] ${s.id}: ${s.startSec.toFixed(2)}s..${s.endSec.toFixed(2)}s (f${s.fromFrame}..f${s.fromFrame + s.durationInFrames})`
    );
  });
  console.log(`  SFX Cues: ${compiled.sfx.length} debounced takes (>=0.35s gap)`);
  console.log(`  Saved:    ${outPath}`);
  return true;
}

async function handleStoryboardCli(args = []) {
  const compId = args[0] && !args[0].startsWith('--') ? args[0] : undefined;
  if (!compId) {
    console.error('Usage: rea storyboard <composition-id> [--shots=compiled.json] [--frames=0,45,90] [--out=storyboard.jpg] [--cols=4] [--props=props.json]');
    return false;
  }

  const shotsJson = getFlag(args, 'shots');
  const framesArg = getFlag(args, 'frames');
  const propsArg = getFlag(args, 'props');
  const outPath = path.resolve(getFlag(args, 'out') || `${compId}_storyboard.jpg`);
  const cols = parseInt(getFlag(args, 'cols') || '4', 10);

  let sampleTargets = [];
  if (framesArg) {
    sampleTargets = framesArg
      .split(',')
      .map((s) => parseInt(s.trim(), 10))
      .filter(Number.isFinite)
      .map((f, i) => ({ frame: f, label: `#${i + 1} frame ${f}` }));
  } else if (shotsJson && fs.existsSync(shotsJson)) {
    const tl = JSON.parse(fs.readFileSync(shotsJson, 'utf8'));
    sampleTargets = (tl.shots || []).map((s, idx) => {
      const midOffset = Math.min(s.durationInFrames - 2, Math.max(12, Math.round(s.durationInFrames * 0.65)));
      const sampleFrame = s.fromFrame + midOffset;
      return {
        frame: sampleFrame,
        label: `#${idx + 1} ${s.kind} (${s.startSec.toFixed(1)}s-${s.endSec.toFixed(1)}s @f${sampleFrame})`,
      };
    });
  } else {
    sampleTargets = [15, 75, 135, 195, 255, 315].map((f, i) => ({
      frame: f,
      label: `#${i + 1} frame ${f}`,
    }));
  }

  const { bundle } = require('@remotion/bundler');
  const { openBrowser, selectComposition, renderStill } = require('@remotion/renderer');

  const inputProps = propsArg && fs.existsSync(propsArg) ? JSON.parse(fs.readFileSync(propsArg, 'utf8')) : {};
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rea-storyboard-'));
  const bundleOutDir = path.join(tmpDir, 'bundle');
  let browser = null;

  console.log(`\nBundling once & rendering ${sampleTargets.length} storyboard stills for "${compId}"...`);
  try {
    const serveUrl = await bundle({
      entryPoint: path.resolve(process.cwd(), 'src/index.ts'),
      outDir: bundleOutDir,
    });

    browser = await openBrowser('chrome');
    const composition = await selectComposition({
      serveUrl,
      id: compId,
      inputProps,
      puppeteerInstance: browser,
    });

    const renderedTiles = [];
    for (let idx = 0; idx < sampleTargets.length; idx++) {
      const target = sampleTargets[idx];
      const tilePath = path.join(tmpDir, `tile_${String(idx).padStart(3, '0')}.png`);
      await renderStill({
        composition,
        serveUrl,
        frame: target.frame,
        output: tilePath,
        imageFormat: 'png',
        inputProps,
        puppeteerInstance: browser,
      });
      renderedTiles.push({ path: tilePath, label: target.label });
      console.log(`  [+] Rendered ${target.label}`);
    }

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    stitchContactSheet(renderedTiles, outPath, cols);
  } finally {
    if (browser) {
      try { await browser.close({ silent: false }); } catch {}
    }
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
  }

  return true;
}

if (require.main === module) {
  const cmd = process.argv[2];
  const rest = process.argv.slice(3);
  (async () => {
    try {
      if (cmd === 'compile-shots') {
        process.exit(handleCompileShotsCli(rest) ? 0 : 1);
      } else if (cmd === 'storyboard') {
        const ok = await handleStoryboardCli(rest);
        process.exit(ok ? 0 : 1);
      } else {
        console.error('Usage: node bin/rea-shots.js <compile-shots|storyboard> ...');
        process.exit(1);
      }
    } catch (err) {
      console.error(`Error: ${err.message}`);
      process.exit(1);
    }
  })();
}

module.exports = {
  SUPPORTED_KINDS,
  compileShotsFile,
  stitchContactSheet,
  handleCompileShotsCli,
  handleStoryboardCli,
};
