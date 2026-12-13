const fs = require('fs');
const path = require('path');

function loadCaptureModule(name) {
  const repoRoot = path.resolve(__dirname, '..');
  const compiled = path.join(repoRoot, 'dist-cli', 'engines', 'capture', `${name}.js`);
  if (fs.existsSync(compiled)) return require(compiled);
  return require(path.join(repoRoot, 'src', 'engines', 'capture', `${name}.ts`));
}

function getFlag(args, name, fallback) {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(`--${name}=`.length) : fallback;
}

async function handleCaptureCli(args) {
  const url = args.find((a) => !a.startsWith('-'));
  if (!url) {
    console.error('Usage: rea capture <url> --out=<out.mp4|framesDir> [--fps=30] [--duration=4] [--width=1280] [--height=720]');
    return false;
  }
  const outPath = getFlag(args, 'out', 'public/clips/capture.mp4');
  const fps = Number(getFlag(args, 'fps', '30'));
  const durationSec = Number(getFlag(args, 'duration', '4'));
  const width = Number(getFlag(args, 'width', '1280'));
  const height = Number(getFlag(args, 'height', '720'));
  const selector = getFlag(args, 'wait-for', undefined);

  const { PlaywrightBeginFrameCapturer } = loadCaptureModule('PlaywrightBeginFrameCapturer');
  const result = await PlaywrightBeginFrameCapturer.capture({
    url,
    outPath,
    fps,
    durationSec,
    width,
    height,
    waitForSelector: selector,
  });
  console.log(`✔ Captured ${result.framesCaptured} deterministic frames (${result.width}x${result.height} @ ${result.fps}fps) -> ${result.outPath}`);
  console.log(`✔ Metadata written to ${result.metaPath}`);
  return result.success;
}

async function handleBakeMapCli(args) {
  const origRaw = getFlag(args, 'origin', '37.7749,-122.4194');
  const destRaw = getFlag(args, 'dest', '35.6762,139.6503');
  const outPath = getFlag(args, 'out', 'public/assets/maps/route_map.png');
  const width = Number(getFlag(args, 'width', '1920'));
  const height = Number(getFlag(args, 'height', '1080'));

  const [oLat, oLng] = origRaw.split(',').map(Number);
  const [dLat, dLng] = destRaw.split(',').map(Number);
  if ([oLat, oLng, dLat, dLng].some((v) => Number.isNaN(v))) {
    console.error('Invalid --origin or --dest coordinates. Use --origin=lat,lng --dest=lat,lng');
    return false;
  }

  const { MapBakeBridge } = loadCaptureModule('MapBakeBridge');
  const result = await MapBakeBridge.bakeRouteMap({
    origin: { lat: oLat, lng: oLng },
    destination: { lat: dLat, lng: dLng },
    outPath,
    width,
    height,
  });
  console.log(`✔ Baked static route map (${result.width}x${result.height}, zoom=${result.zoom}) -> ${result.imagePath}`);
  return result.success;
}

module.exports = { handleCaptureCli, handleBakeMapCli };
