const fs = require('fs');
const path = require('path');

function loadManimBridge() {
  const repoRoot = path.resolve(__dirname, '..');
  const compiled = path.join(repoRoot, 'dist-cli', 'engines', 'manim', 'ManimBridge.js');
  if (fs.existsSync(compiled)) return require(compiled);
  return require(path.join(repoRoot, 'src', 'engines', 'manim', 'ManimBridge.ts'));
}

function getFlag(args, name, fallback) {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(`--${name}=`.length) : fallback;
}

function handleManimCli(args) {
  const pos = args.filter((a) => !a.startsWith('-'));
  const sceneFile = pos[0];
  const sceneName = pos[1];
  if (!sceneFile || !sceneName) {
    console.error('Usage: rea manim <scene.py> <SceneName> [--out=public/clips/manim/<SceneName>.mp4] [--quality=ql|qm|qh|qp] [--fps=60] [--dry-run]');
    return false;
  }

  const outPath = getFlag(args, 'out', undefined);
  const quality = getFlag(args, 'quality', 'qm');
  const fps = Number(getFlag(args, 'fps', '60'));
  const transparent = args.includes('--transparent');
  const dryRun = args.includes('--dry-run');

  const { ManimBridge } = loadManimBridge();
  const res = ManimBridge.renderScene({
    sceneFile,
    sceneName,
    outPath,
    quality,
    fps,
    transparent,
    dryRun,
  });

  if (!res.success) {
    console.error(`✖ [Manim Bridge] ${res.error}`);
    console.error(`  Command: ${res.command}`);
    return false;
  }
  console.log(`✔ [Manim Bridge] ${dryRun ? 'Dry-run validated' : 'Rendered'}: ${res.outPath}`);
  console.log(`  Command: ${res.command}`);
  return true;
}

module.exports = { handleManimCli };
