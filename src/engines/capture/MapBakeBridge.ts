import fs from 'fs';
import path from 'path';
import { PlaywrightBeginFrameCapturer } from './PlaywrightBeginFrameCapturer';

export interface LatLngPoint {
  lat: number;
  lng: number;
  name?: string;
}

export interface MapBakeOptions {
  origin: LatLngPoint;
  destination: LatLngPoint;
  outPath: string;
  width?: number;
  height?: number;
  tileUrlTemplate?: string;
}

export interface MapBakeResult {
  success: boolean;
  imagePath: string;
  metaPath: string;
  width: number;
  height: number;
  center: LatLngPoint;
  zoom: number;
}

/**
 * Generates an interactive vector+graticule canvas map HTML page and bakes a high-resolution
 * Mercator map PNG (`rea bake-map`) via Chromium Playwright for offline Remotion compositions.
 */
export class MapBakeBridge {
  static async bakeRouteMap(options: MapBakeOptions): Promise<MapBakeResult> {
    const width = options.width ?? 1920;
    const height = options.height ?? 1080;
    const centerLat = (options.origin.lat + options.destination.lat) / 2;
    const centerLng = (options.origin.lng + options.destination.lng) / 2;
    const dLon = Math.abs(options.destination.lng - options.origin.lng);
    const dLat = Math.abs(options.destination.lat - options.origin.lat);
    const maxSpan = Math.max(dLon, dLat, 1);
    const zoom = Math.max(2, Math.min(12, Math.round(Math.log2(360 / maxSpan))));

    const outAbs = path.resolve(process.cwd(), options.outPath);
    fs.mkdirSync(path.dirname(outAbs), { recursive: true });

    const html = `<!doctype html>
<html>
<head><meta charset="utf-8"><style>
  html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: #070d19; font-family: system-ui, sans-serif; }
  canvas { display: block; width: 100%; height: 100%; }
</style></head>
<body>
<canvas id="m" width="${width}" height="${height}"></canvas>
<script>
  const c = document.getElementById('m');
  const ctx = c.getContext('2d');
  const w = ${width}, h = ${height};
  const proj = (lat, lng) => {
    const x = ((lng + 180) / 360) * w;
    const latRad = (lat * Math.PI) / 180;
    const mercN = Math.log(Math.tan(Math.PI / 4 + latRad / 2));
    const y = h / 2 - (w * mercN) / (2 * Math.PI);
    return { x, y };
  };
  ctx.fillStyle = '#060c18';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.lineWidth = 1;
  for (let lng = -180; lng <= 180; lng += 15) {
    const p1 = proj(80, lng), p2 = proj(-75, lng);
    ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
  }
  for (let lat = -60; lat <= 75; lat += 15) {
    const p1 = proj(lat, -180), p2 = proj(lat, 180);
    ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
  }
  const a = proj(${options.origin.lat}, ${options.origin.lng});
  const b = proj(${options.destination.lat}, ${options.destination.lng});
  const midX = (a.x + b.x) / 2;
  const midY = Math.min(a.y, b.y) - Math.hypot(b.x - a.x, b.y - a.y) * 0.25;
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(midX, midY, b.x, b.y); ctx.stroke();
  for (const [pt, col] of [[a, '#22d3ee'], [b, '#f472b6']]) {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, 10, 0, Math.PI * 2); ctx.fill();
  }
</script>
</body>
</html>`;

    const tmpHtml = path.join(path.dirname(outAbs), `.tmp_map_${Date.now()}.html`);
    const framesDir = path.join(path.dirname(outAbs), `.tmp_map_frames_${Date.now()}`);
    fs.writeFileSync(tmpHtml, html, 'utf8');

    try {
      await PlaywrightBeginFrameCapturer.capture({
        url: `file://${tmpHtml.replace(/\\/g, '/')}`,
        outPath: path.relative(process.cwd(), framesDir),
        fps: 1,
        durationSec: 1,
        width,
        height,
      });
      const capturedPng = path.join(framesDir, 'frame_00000.png');
      if (fs.existsSync(capturedPng)) {
        fs.copyFileSync(capturedPng, outAbs);
      }
    } finally {
      if (fs.existsSync(tmpHtml)) fs.unlinkSync(tmpHtml);
      if (fs.existsSync(framesDir)) fs.rmSync(framesDir, { recursive: true, force: true });
    }

    const metaPath = `${outAbs}.meta.json`;
    fs.writeFileSync(
      metaPath,
      JSON.stringify(
        {
          origin: options.origin,
          destination: options.destination,
          center: { lat: centerLat, lng: centerLng },
          zoom,
          width,
          height,
          bakedAt: new Date().toISOString(),
        },
        null,
        2
      ),
      'utf8'
    );

    return {
      success: fs.existsSync(outAbs),
      imagePath: outAbs,
      metaPath,
      width,
      height,
      center: { lat: centerLat, lng: centerLng },
      zoom,
    };
  }
}
