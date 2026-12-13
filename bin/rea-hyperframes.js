const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

function getFlag(args, name, fallback) {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(`--${name}=`.length) : fallback;
}

function handleHybridRenderCli(args) {
  const projectDir = args.find((a) => !a.startsWith('-')) || 'hyperframes-reel';
  const outRel = getFlag(args, 'out', 'renders/uc1-motion-reel.mp4');
  const fps = getFlag(args, 'fps', '60');
  const dryRun = args.includes('--dry-run');

  const resolvedDir = path.resolve(process.cwd(), projectDir);
  if (!fs.existsSync(resolvedDir)) {
    console.error(`✖ HyperFrames project directory not found: ${resolvedDir}`);
    return false;
  }

  const npxBin = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const hfArgs = ['--yes', 'hyperframes@0.9.46', 'render', '-o', outRel, '-f', fps];
  if (dryRun) {
    console.log(`✔ [Dry Run] Would execute: ${npxBin} ${hfArgs.join(' ')} (cwd=${resolvedDir})`);
    return true;
  }

  const ffmpegDir = path.resolve(process.cwd(), 'bin', 'ffmpeg');
  const env = fs.existsSync(ffmpegDir)
    ? { ...process.env, PATH: `${ffmpegDir}${path.delimiter}${process.env.PATH}` }
    : process.env;

  const res = spawnSync(npxBin, hfArgs, { cwd: resolvedDir, env, stdio: 'inherit', shell: process.platform === 'win32' });
  if (res.status !== 0) {
    console.error(`✖ HyperFrames render exited with status ${res.status}`);
    return false;
  }

  const fullOut = path.resolve(resolvedDir, outRel);
  const publicTarget = path.resolve(process.cwd(), 'public', 'clips', 'hybrid', path.basename(outRel));
  if (fs.existsSync(fullOut)) {
    fs.mkdirSync(path.dirname(publicTarget), { recursive: true });
    fs.copyFileSync(fullOut, publicTarget);
    console.log(`✔ HyperFrames output staged for Remotion <HyperFramesClip>: ${path.relative(process.cwd(), publicTarget)}`);
  }
  return true;
}

module.exports = { handleHybridRenderCli };
