import * as fs from 'fs';
import * as path from 'path';
import * as http from 'http';
import * as crypto from 'crypto';
import * as zlib from 'zlib';
import { execFileSync } from 'child_process';
import { bundle } from '@remotion/bundler';
import { NoReactInternals } from 'remotion/no-react';
import { resolveChromiumExecutablePath } from '../capture/PlaywrightBeginFrameCapturer';

export type CraftFindingCode =
  | 'first_frame_empty'
  | 'dead_stretch'
  | 'boxitis_overflow'
  | 'word_cap_exceeded'
  | 'wcag_contrast'
  | 'content_overlap'
  | 'escaped_container'
  | 'safe_zone_collision'
  | 'text_below_floor'
  | 'motion_assertion_failed';

export interface CraftFinding {
  code: CraftFindingCode;
  severity: 'error' | 'warning';
  timeSec: number;
  frame: number;
  selector?: string;
  bbox?: { x: number; y: number; w: number; h: number };
  suggestedColor?: string;
  croppedSnapshotPath?: string;
  message: string;
}

export type MotionAssertion =
  | { type: 'appearsBy'; target: string; maxTimeSec: number }
  | { type: 'staysInFrame'; target: string; startSec?: number; endSec?: number }
  | { type: 'keepsMoving'; target: string; startSec?: number; endSec?: number }
  | { type: 'settledAt1x'; target: string; settleTimeSec: number }
  | { type: 'before'; a: string; b: string };

export interface MotionSpecFile {
  assertions?: MotionAssertion[];
}

export interface ReaCheckReport {
  compositionId: string;
  passed: boolean;
  determinismSeekSha256Match: boolean;
  metrics: {
    fps: number;
    width: number;
    height: number;
    durationInFrames: number;
    sampledFrames: number;
    durationWallMs: number;
    sampleRenderFps: number;
    heapUsedMb: number;
    chromiumHeapMb: number;
    maxStaticHoldSec: number;
    wordCapExceededCount: number;
    wcagFailures: number;
    overlapFailures: number;
    safeZoneFailures: number;
  };
  craftFindings: CraftFinding[];
  reviewSheets?: {
    beatsPath: string;
    seamsPath: string;
    phone360Path: string;
  };
}

export interface BrowserDomAuditOptions {
  compositionId: string;
  outDir?: string;
  shotsPath?: string;
  motionSpecPath?: string;
  sampleFps?: number;
  maxSamples?: number;
  opticalStepSec?: number;
  review?: boolean;
  timeoutMs?: number;
  inputProps?: Record<string, unknown>;
  maxStaticHoldSec?: number;
  entryPoint?: string;
  bundleLocation?: string;
}

const MIME_MAP: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};

async function startBundleHttpServer(bundleDir: string): Promise<{ serveUrl: string; port: number; close: () => Promise<void> }> {
  const resolvedRoot = path.resolve(bundleDir);
  const publicFallback = path.resolve(process.cwd(), 'public');

  const srv = http.createServer((req, res) => {
    const rawUrl = (req.url || '/').split('?')[0];
    const relPath = decodeURIComponent(rawUrl === '/' ? '/index.html' : rawUrl).replace(/^\/+/, '');
    let filePath = path.resolve(resolvedRoot, relPath);
    if (!filePath.startsWith(resolvedRoot) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      // Fallback to public/ directory when bundled relative staticFile resolves under public
      const pubRel = relPath.startsWith('public/') ? relPath.slice('public/'.length) : relPath;
      const cand = path.resolve(publicFallback, pubRel);
      if (cand.startsWith(publicFallback) && fs.existsSync(cand) && fs.statSync(cand).isFile()) {
        filePath = cand;
      } else {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_MAP[ext] || 'application/octet-stream';
    const stat = fs.statSync(filePath);
    const range = req.headers.range;

    if (range) {
      const m = range.match(/bytes=(\d*)-(\d*)/);
      const start = m && m[1] ? Number(m[1]) : 0;
      const end = m && m[2] ? Math.min(stat.size - 1, Number(m[2])) : stat.size - 1;
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
        'Content-Type': contentType,
      });
      fs.createReadStream(filePath, { start, end }).pipe(res);
      return;
    }

    res.writeHead(200, {
      'Content-Length': stat.size,
      'Content-Type': contentType,
      'Accept-Ranges': 'bytes',
    });
    fs.createReadStream(filePath).pipe(res);
  });

  await new Promise<void>((resolve, reject) => {
    srv.once('error', reject);
    srv.listen(0, '127.0.0.1', () => resolve());
  });
  const addr = srv.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  return {
    serveUrl: `http://127.0.0.1:${port}`,
    port,
    close: () =>
      new Promise<void>((resolve) => {
        if (typeof (srv as any).closeAllConnections === 'function') {
          (srv as any).closeAllConnections();
        }
        srv.close(() => resolve());
      }),
  };
}

interface DecodedImage {
  width: number;
  height: number;
  rgba: Buffer;
}

function paethPredictor(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

/**
 * Pure-Node lossless 8-bit PNG decoder (RGB/RGBA) to read pixel buffers directly
 * from Playwright PNG screenshots with zero native addon dependencies.
 */
export function decodePngRgba(pngBuf: Buffer): DecodedImage | null {
  if (pngBuf.length < 24 || pngBuf.readUInt32BE(0) !== 0x89504e47) return null;
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 8;
  let colorType = 6;
  const idatChunks: Buffer[] = [];

  while (offset + 8 <= pngBuf.length) {
    const len = pngBuf.readUInt32BE(offset);
    const type = pngBuf.toString('ascii', offset + 4, offset + 8);
    const dataStart = offset + 8;
    const dataEnd = dataStart + len;
    if (dataEnd > pngBuf.length) break;

    if (type === 'IHDR') {
      width = pngBuf.readUInt32BE(dataStart);
      height = pngBuf.readUInt32BE(dataStart + 4);
      bitDepth = pngBuf[dataStart + 8];
      colorType = pngBuf[dataStart + 9];
    } else if (type === 'IDAT') {
      idatChunks.push(pngBuf.subarray(dataStart, dataEnd));
    } else if (type === 'IEND') {
      break;
    }
    offset = dataEnd + 4;
  }

  if (!width || !height || bitDepth !== 8 || (colorType !== 6 && colorType !== 2)) {
    return null;
  }

  const channels = colorType === 6 ? 4 : 3;
  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const stride = width * channels;
  const rgba = Buffer.alloc(width * height * 4);
  const prevRow = Buffer.alloc(stride);

  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    const filter = raw[rowStart];
    const row = Buffer.from(raw.subarray(rowStart + 1, rowStart + 1 + stride));

    if (filter === 1) {
      for (let i = channels; i < stride; i++) row[i] = (row[i] + row[i - channels]) & 0xff;
    } else if (filter === 2) {
      for (let i = 0; i < stride; i++) row[i] = (row[i] + prevRow[i]) & 0xff;
    } else if (filter === 3) {
      for (let i = 0; i < stride; i++) {
        const a = i >= channels ? row[i - channels] : 0;
        const b = prevRow[i];
        row[i] = (row[i] + ((a + b) >> 1)) & 0xff;
      }
    } else if (filter === 4) {
      for (let i = 0; i < stride; i++) {
        const a = i >= channels ? row[i - channels] : 0;
        const b = prevRow[i];
        const c = i >= channels ? prevRow[i - channels] : 0;
        row[i] = (row[i] + paethPredictor(a, b, c)) & 0xff;
      }
    }

    row.copy(prevRow);
    for (let x = 0; x < width; x++) {
      const si = x * channels;
      const di = (y * width + x) * 4;
      rgba[di] = row[si];
      rgba[di + 1] = row[si + 1];
      rgba[di + 2] = row[si + 2];
      rgba[di + 3] = channels === 4 ? row[si + 3] : 255;
    }
  }

  return { width, height, rgba };
}

function computeFrameBorderOccupiedRatio(img: DecodedImage): number {
  const { width, height, rgba } = img;
  const borderSamples: Array<[number, number, number]> = [];
  const stepX = Math.max(1, Math.floor(width / 32));
  const stepY = Math.max(1, Math.floor(height / 32));

  for (let x = 0; x < width; x += stepX) {
    const topIdx = (2 * width + x) * 4;
    const botIdx = ((height - 3) * width + x) * 4;
    borderSamples.push([rgba[topIdx], rgba[topIdx + 1], rgba[topIdx + 2]]);
    borderSamples.push([rgba[botIdx], rgba[botIdx + 1], rgba[botIdx + 2]]);
  }
  borderSamples.sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]));
  const median = borderSamples[Math.floor(borderSamples.length / 2)] ?? [0, 0, 0];

  let total = 0;
  let occupied = 0;
  for (let y = 0; y < height; y += stepY) {
    for (let x = 0; x < width; x += stepX) {
      const i = (y * width + x) * 4;
      const dist =
        Math.abs(rgba[i] - median[0]) +
        Math.abs(rgba[i + 1] - median[1]) +
        Math.abs(rgba[i + 2] - median[2]);
      if (dist > 28) occupied++;
      total++;
    }
  }
  return total > 0 ? occupied / total : 0;
}

function computeNormalizedPixelDelta(a: DecodedImage, b: DecodedImage): number {
  if (a.width !== b.width || a.height !== b.height) return 1;
  const step = Math.max(1, Math.floor((a.width * a.height) / 16000));
  let diffSum = 0;
  let changedPixels = 0;
  let count = 0;
  for (let px = 0; px < a.width * a.height; px += step) {
    const i = px * 4;
    const d =
      Math.abs(a.rgba[i] - b.rgba[i]) +
      Math.abs(a.rgba[i + 1] - b.rgba[i + 1]) +
      Math.abs(a.rgba[i + 2] - b.rgba[i + 2]);
    diffSum += d;
    if (d > 15) changedPixels++;
    count++;
  }
  if (count === 0) return 0;
  const meanIntensity = diffSum / (count * 3 * 255);
  const changedRatio = changedPixels / count;
  return Math.max(meanIntensity, changedRatio * 0.45);
}

function resolveFfmpegBin(): string {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const ffStatic = require('ffmpeg-static');
    if (ffStatic && fs.existsSync(ffStatic)) return ffStatic;
  } catch {
    // fallback below
  }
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

function stitchReviewContactSheet(imagePaths: string[], outPath: string, cols: number, cellWidth: number): boolean {
  if (imagePaths.length === 0) return false;
  const ffmpeg = resolveFfmpegBin();
  const rows = Math.max(1, Math.ceil(imagePaths.length / cols));
  try {
    const args: string[] = ['-y'];
    for (const imgPath of imagePaths) {
      args.push('-i', imgPath);
    }
    const scaled = imagePaths.map((_, idx) => `[${idx}:v]scale=${cellWidth}:-2:flags=lanczos[s${idx}]`);
    const stackInputs = imagePaths.map((_, idx) => `[s${idx}]`).join('');
    const filter = `${scaled.join(';')};${stackInputs}xstack=inputs=${imagePaths.length}:layout=${imagePaths
      .map((_, idx) => {
        const c = idx % cols;
        const r = Math.floor(idx / cols);
        return `${c}*w0_${r}*h0`;
      })
      .join('|')}:fill=0x0b101b`;
    args.push('-filter_complex', filter, '-frames:v', '1', '-q:v', '3', outPath);
    void rows;
    execFileSync(ffmpeg, args, { stdio: 'pipe', timeout: 30000 });
    return fs.existsSync(outPath);
  } catch {
    return false;
  }
}

export async function runBrowserDomAudit(options: BrowserDomAuditOptions): Promise<ReaCheckReport> {
  const startWall = performance.now();
  const compId = options.compositionId;
  const sampleFps = options.sampleFps ?? 8;
  const maxStaticHoldSec = options.maxStaticHoldSec ?? 3.0;
  const timeoutMs = options.timeoutMs ?? 60000;
  const outDir = path.resolve(options.outDir ?? path.join(process.cwd(), 'out', 'qa', compId));
  fs.mkdirSync(outDir, { recursive: true });

  const entryPoint = path.resolve(options.entryPoint ?? path.join(process.cwd(), 'src', 'index.ts'));
  const bundleLocation =
    options.bundleLocation ??
    (await bundle({
      entryPoint,
      enableCaching: true,
      onProgress: () => undefined,
    }));

  const server = await startBundleHttpServer(bundleLocation);

  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { chromium } = require('playwright');
  const executablePath = resolveChromiumExecutablePath();
  const browser = await chromium.launch({
    ...(executablePath ? { executablePath } : {}),
    headless: true,
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--no-sandbox',
    ],
  });

  const findings: CraftFinding[] = [];
  let determinismMatch = false;
  let sampledFrames = 0;
  let maxStaticObserved = 0;
  let metaWidth = 1920;
  let metaHeight = 1080;
  let metaFps = 60;
  let metaDuration = 150;
  let chromiumHeapMb = 0;
  let reviewSheets: ReaCheckReport['reviewSheets'] | undefined;

  const tempShotDir = path.join(outDir, '_tmp_sheets');
  if (options.review) {
    fs.mkdirSync(tempShotDir, { recursive: true });
  }

  try {
    const serializedInput = NoReactInternals.serializeJSONWithSpecialTypes({
      data: options.inputProps ?? {},
      indent: undefined,
      staticBase: null,
    }).serializedString;

    const evalContext = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    await evalContext.addInitScript(
      (cfg: { inputProps: string; proxyPort: number; timeout: number }) => {
        const w = window as any;
        w.remotion_puppeteerTimeout = cfg.timeout;
        w.remotion_isMainTab = true;
        w.remotion_mediaCacheSizeInBytes = 64 * 1024 * 1024;
        w.remotion_preferredEffectBackend = 'auto';
        w.remotion_disableWebGpuEffects = true;
        w.remotion_initialMemoryAvailable = 1024 * 1024 * 1024;
        w.remotion_sampleRate = 48000;
        w.remotion_broadcastChannel = new BroadcastChannel('remotion-video-frame-extraction');
        w.remotion_inputProps = cfg.inputProps;
        w.remotion_initialFrame = 0;
        w.remotion_attempt = 1;
        w.remotion_proxyPort = cfg.proxyPort;
        w.remotion_audioEnabled = false;
        w.remotion_videoEnabled = false;
        w.remotion_logLevel = 'error';
        if (typeof w.process === 'undefined') w.process = {};
        if (typeof w.process.env === 'undefined') w.process.env = {};
        w.process.env.NODE_ENV = 'production';
      },
      { inputProps: serializedInput, proxyPort: server.port, timeout: timeoutMs }
    );

    const evalPage = await evalContext.newPage();
    await evalPage.goto(server.serveUrl, { waitUntil: 'domcontentloaded', timeout: timeoutMs });
    await evalPage.waitForFunction(() => typeof (window as any).remotion_setBundleMode === 'function', null, {
      timeout: timeoutMs,
    });
    await evalPage.evaluate(() => {
      (window as any).remotion_setBundleMode({ type: 'evaluation' });
    });
    await evalPage.waitForFunction(
      () => {
        if ((window as any).remotion_cancelledError !== undefined) return true;
        try {
          return (
            typeof (window as any).remotion_getCompositionNames === 'function' &&
            (window as any).remotion_getCompositionNames().length > 0 &&
            (window as any).remotion_renderReady === true
          );
        } catch {
          return false;
        }
      },
      null,
      { timeout: timeoutMs }
    );
    const cancelledEval = await evalPage.evaluate(() => (window as any).remotion_cancelledError);
    if (cancelledEval) {
      throw new Error(`Remotion evaluation error: ${cancelledEval}`);
    }
    const calcMeta = await evalPage.evaluate((id: string) => (window as any).remotion_calculateComposition(id), compId);
    if (!calcMeta) {
      throw new Error(`Composition '${compId}' was not found in Remotion Root.`);
    }

    metaWidth = calcMeta.width;
    metaHeight = calcMeta.height;
    metaFps = calcMeta.fps;
    metaDuration = calcMeta.durationInFrames;
    await evalContext.close();

    const midFrame = Math.floor(metaDuration / 2);

    // Launch main composition audit page in same Playwright Chromium browser
    const pageContext = await browser.newContext({
      viewport: { width: metaWidth, height: metaHeight },
      deviceScaleFactor: 1,
    });
    await pageContext.addInitScript(
      (cfg: { inputProps: string; proxyPort: number; timeout: number; initialFrame: number }) => {
        const w = window as any;
        w.remotion_puppeteerTimeout = cfg.timeout;
        w.remotion_isMainTab = true;
        w.remotion_mediaCacheSizeInBytes = 128 * 1024 * 1024;
        w.remotion_preferredEffectBackend = 'auto';
        w.remotion_disableWebGpuEffects = true;
        w.remotion_initialMemoryAvailable = 1024 * 1024 * 1024;
        w.remotion_sampleRate = 48000;
        w.remotion_broadcastChannel = new BroadcastChannel('remotion-video-frame-extraction');
        w.remotion_inputProps = cfg.inputProps;
        w.remotion_initialFrame = cfg.initialFrame;
        w.remotion_attempt = 1;
        w.remotion_proxyPort = cfg.proxyPort;
        w.remotion_audioEnabled = false;
        w.remotion_videoEnabled = true;
        w.remotion_logLevel = 'error';
        if (typeof w.process === 'undefined') w.process = {};
        if (typeof w.process.env === 'undefined') w.process.env = {};
        w.process.env.NODE_ENV = 'production';
      },
      { inputProps: serializedInput, proxyPort: server.port, timeout: timeoutMs, initialFrame: 0 }
    );

    const page = await pageContext.newPage();
    const pageErrors = new Set<string>();
    page.on('pageerror', (err: Error) => {
      if (pageErrors.size < 3 && !pageErrors.has(err.message)) {
        pageErrors.add(err.message);
        findings.push({
          code: 'motion_assertion_failed',
          severity: 'error',
          timeSec: 0,
          frame: 0,
          message: `Chromium pageerror: ${err.message.slice(0, 180)}`,
        });
      }
    });
    await page.goto(server.serveUrl, { waitUntil: 'domcontentloaded', timeout: timeoutMs });
    await page.waitForFunction(() => typeof (window as any).remotion_setBundleMode === 'function', null, {
      timeout: timeoutMs,
    });
    await page.evaluate(
      (c: any) => {
        (window as any).remotion_setBundleMode({
          type: 'composition',
          compositionName: c.id,
          serializedResolvedPropsWithSchema: c.props,
          compositionDurationInFrames: c.durationInFrames,
          compositionFps: c.fps,
          compositionHeight: c.height,
          compositionWidth: c.width,
          compositionDefaultCodec: c.defaultCodec,
          compositionDefaultOutName: c.defaultOutName,
          compositionDefaultVideoImageFormat: c.defaultVideoImageFormat,
          compositionDefaultPixelFormat: c.defaultPixelFormat,
          compositionDefaultProResProfile: c.defaultProResProfile,
          compositionDefaultSampleRate: c.defaultSampleRate,
        });
      },
      {
        id: compId,
        props: calcMeta.serializedResolvedPropsWithCustomSchema,
        durationInFrames: calcMeta.durationInFrames,
        fps: calcMeta.fps,
        height: calcMeta.height,
        width: calcMeta.width,
        defaultCodec: calcMeta.defaultCodec,
        defaultOutName: calcMeta.defaultOutName,
        defaultVideoImageFormat: calcMeta.defaultVideoImageFormat,
        defaultPixelFormat: calcMeta.defaultPixelFormat,
        defaultProResProfile: calcMeta.defaultProResProfile,
        defaultSampleRate: calcMeta.defaultSampleRate,
      }
    );

    await page.waitForFunction(
      () =>
        ((window as any).remotion_renderReady === true || (window as any).remotion_cancelledError !== undefined) &&
        document.querySelector('#video-container > *') !== null,
      null,
      { timeout: timeoutMs }
    );

    const seekTo = async (frameNum: number) => {
      await page.waitForFunction(
        () => (window as any).remotion_renderReady === true || (window as any).remotion_cancelledError !== undefined,
        null,
        { timeout: timeoutMs }
      );
      await page.evaluate(
        ([f, c]: [number, string]) => {
          (window as any).remotion_setMediaEnabled(true, false);
          (window as any).remotion_setFrame(f, c, 0);
        },
        [frameNum, compId]
      );
      await page.waitForFunction(
        () => (window as any).remotion_renderReady === true || (window as any).remotion_cancelledError !== undefined,
        null,
        { timeout: timeoutMs }
      );
      await page.evaluate(
        () =>
          new Promise<void>((resolve) => {
            const finish = () => requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
            if (document.fonts && document.fonts.ready) {
              document.fonts.ready.then(finish, finish);
            } else {
              finish();
            }
          })
      );
    };

    // 1. Out-of-order determinism seek probe [F_mid, 0, F_mid]
    await seekTo(midFrame);
    const midBufA: Buffer = await page.screenshot({ type: 'png' });
    const hashMidA = crypto.createHash('sha256').update(midBufA).digest('hex');

    await seekTo(0);
    const frame0Buf: Buffer = await page.screenshot({ type: 'png' });
    const decodedFrame0 = decodePngRgba(frame0Buf);
    if (decodedFrame0) {
      const occ = computeFrameBorderOccupiedRatio(decodedFrame0);
      if (occ < 0.02) {
        findings.push({
          code: 'first_frame_empty',
          severity: 'error',
          timeSec: 0,
          frame: 0,
          message: `Frame 0 visual occupancy is ${(occ * 100).toFixed(1)}% (<2%); fails the 2-second muted hook rule.`,
        });
      }
    }

    await seekTo(midFrame);
    const midBufB: Buffer = await page.screenshot({ type: 'png' });
    const hashMidB = crypto.createHash('sha256').update(midBufB).digest('hex');
    determinismMatch = hashMidA === hashMidB;
    if (!determinismMatch) {
      let diffCount = 0;
      let totalPx = 0;
      let minX = metaWidth;
      let minY = metaHeight;
      let maxX = 0;
      let maxY = 0;
      const decA = decodePngRgba(midBufA);
      const decB = decodePngRgba(midBufB);
      if (decA && decB && decA.width === decB.width && decA.height === decB.height) {
        totalPx = decA.width * decA.height;
        for (let y = 0; y < decA.height; y++) {
          for (let x = 0; x < decA.width; x++) {
            const i = (y * decA.width + x) * 4;
            if (
              decA.rgba[i] !== decB.rgba[i] ||
              decA.rgba[i + 1] !== decB.rgba[i + 1] ||
              decA.rgba[i + 2] !== decB.rgba[i + 2]
            ) {
              diffCount++;
              if (x < minX) minX = x;
              if (y < minY) minY = y;
              if (x > maxX) maxX = x;
              if (y > maxY) maxY = y;
            }
          }
        }
      }
      fs.writeFileSync(path.join(outDir, 'seek-diff-A.png'), midBufA);
      fs.writeFileSync(path.join(outDir, 'seek-diff-B.png'), midBufB);
      findings.push({
        code: 'motion_assertion_failed',
        severity: 'error',
        timeSec: Number((midFrame / metaFps).toFixed(3)),
        frame: midFrame,
        message: `Non-deterministic out-of-order seek detected on frame ${midFrame} ([F_mid, 0, F_mid] SHA-256 mismatch; diffPixels=${diffCount}/${totalPx}, bbox=[${minX},${minY}..${maxX},${maxY}]).`,
      });
    }

    // 2. Build 8 FPS sweep frame indices + 0.5s optical delta frames
    const maxSamples = options.maxSamples ?? 64;
    let step = Math.max(1, Math.round(metaFps / sampleFps));
    if (Math.ceil(metaDuration / step) > maxSamples) {
      step = Math.max(step, Math.ceil(metaDuration / maxSamples));
    }
    const sweepSet = new Set<number>([0, midFrame, Math.max(0, metaDuration - 1)]);
    for (let f = 0; f < metaDuration; f += step) sweepSet.add(f);
    const opticalStep = Math.max(1, Math.round(metaFps * (options.opticalStepSec ?? 0.5)));
    const opticalFrameSet = new Set<number>();
    for (let f = 0; f < metaDuration; f += opticalStep) {
      sweepSet.add(f);
      opticalFrameSet.add(f);
    }
    const sweepFrames = Array.from(sweepSet).sort((a, b) => a - b);

    // Optional motion spec assertions
    let motionAssertions: MotionAssertion[] = [];
    if (options.motionSpecPath && fs.existsSync(options.motionSpecPath)) {
      const parsedSpec: MotionSpecFile = JSON.parse(fs.readFileSync(options.motionSpecPath, 'utf8'));
      motionAssertions = parsedSpec.assertions ?? [];
    }

    const motionTelemetry = new Map<
      string,
      {
        firstSeenSec: number | null;
        boxes: Array<{ timeSec: number; x: number; y: number; w: number; h: number; transform: string; inFrame: boolean }>;
      }
    >();
    const assertionTargets = Array.from(
      new Set(
        motionAssertions.flatMap((a) => (a.type === 'before' ? [a.a, a.b] : [a.target]))
      )
    );

    const seenFindingKeys = new Set<string>();
    let cropIdx = 0;
    let prevOpticalImg: DecodedImage | null = null;
    let prevOpticalSec = 0;
    let staticStreakSec = 0;

    for (const f of sweepFrames) {
      sampledFrames++;
      const timeSec = Number((f / metaFps).toFixed(3));
      await seekTo(f);

      if (opticalFrameSet.has(f)) {
        const buf: Buffer = f === 0 ? frame0Buf : await page.screenshot({ type: 'png' });
        const img = decodePngRgba(buf);
        if (img && prevOpticalImg) {
          const delta = computeNormalizedPixelDelta(prevOpticalImg, img);
          const dt = Math.max(0.01, timeSec - prevOpticalSec);
          if (delta < 0.0035) {
            staticStreakSec += dt;
            if (staticStreakSec > maxStaticObserved) maxStaticObserved = staticStreakSec;
            if (staticStreakSec > maxStaticHoldSec && !seenFindingKeys.has(`dead_stretch:${Math.floor(timeSec / 3)}`)) {
              seenFindingKeys.add(`dead_stretch:${Math.floor(timeSec / 3)}`);
              findings.push({
                code: 'dead_stretch',
                severity: 'error',
                timeSec,
                frame: f,
                message: `Static hold of ${staticStreakSec.toFixed(2)}s detected (<0.35% pixel change), exceeding ${maxStaticHoldSec.toFixed(1)}s cadence limit.`,
              });
            }
          } else {
            staticStreakSec = 0;
          }
        }
        if (img) {
          prevOpticalImg = img;
          prevOpticalSec = timeSec;
        }
      }

      const domResult = await page.evaluate(
        (cfg: { width: number; height: number; targets: string[] }) => {
          const parseRgb = (css: string): [number, number, number, number] | null => {
            const m = css.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
            if (!m) return null;
            return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] !== undefined ? Number(m[4]) : 1];
          };

          const relLum = (r: number, g: number, b: number): number => {
            const lin = [r, g, b].map((c) => {
              const s = c / 255;
              return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
            });
            return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
          };

          const contrast = (fg: [number, number, number], bg: [number, number, number]): number => {
            const l1 = relLum(fg[0], fg[1], fg[2]);
            const l2 = relLum(bg[0], bg[1], bg[2]);
            return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
          };

          const suggestHex = (bg: [number, number, number], minRatio: number): string => {
            const cWhite = contrast([248, 250, 252], bg);
            const cDark = contrast([15, 23, 42], bg);
            if (cWhite >= minRatio || cWhite >= cDark) return '#f8fafc';
            return '#0f172a';
          };

          const resolveBg = (el: Element): [number, number, number] => {
            const chain: Array<[number, number, number, number]> = [];
            let cur: Element | null = el;
            while (cur) {
              const cs = window.getComputedStyle(cur);
              if (cs.backgroundImage && cs.backgroundImage !== 'none' && cs.backgroundImage.includes('gradient')) {
                const stops: Array<[number, number, number, number]> = [];
                const re = /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/gi;
                let m: RegExpExecArray | null;
                while ((m = re.exec(cs.backgroundImage)) !== null) {
                  const a = m[4] !== undefined ? Number(m[4]) : 1;
                  if (a > 0.05) stops.push([Number(m[1]), Number(m[2]), Number(m[3]), a]);
                }
                if (stops.length > 0) {
                  const mid = stops[Math.floor(stops.length / 2)];
                  chain.push(mid);
                }
              }
              const bg = parseRgb(cs.backgroundColor);
              if (bg && bg[3] > 0.01) chain.push(bg);
              cur = cur.parentElement;
            }
            let r = 10;
            let g = 13;
            let b = 20;
            for (let i = chain.length - 1; i >= 0; i--) {
              const [cr, cg, cb, ca] = chain[i];
              r = Math.round(cr * ca + r * (1 - ca));
              g = Math.round(cg * ca + g * (1 - ca));
              b = Math.round(cb * ca + b * (1 - ca));
            }
            return [r, g, b];
          };

          const isVisible = (el: Element): boolean => {
            const cs = window.getComputedStyle(el);
            if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.08) return false;
            const rect = el.getBoundingClientRect();
            return rect.width > 1 && rect.height > 1;
          };

          const localIssues: Array<{
            code: string;
            severity: 'error' | 'warning';
            selector: string;
            bbox?: { x: number; y: number; w: number; h: number };
            suggestedColor?: string;
            message: string;
          }> = [];

          const isPortrait = cfg.height > cfg.width;
          const leafTextNodes: Array<{
            el: HTMLElement;
            selector: string;
            text: string;
            rect: DOMRect;
            fontSize: number;
            isCaption: boolean;
            isCode: boolean;
          }> = [];

          let overlayWordCount = 0;
          let boxCardArea = 0;

          const all = Array.from(document.querySelectorAll('*')) as HTMLElement[];
          for (const el of all) {
            if (!isVisible(el)) continue;
            const cs = window.getComputedStyle(el);
            const rect = el.getBoundingClientRect();
            const tag = el.tagName.toLowerCase();

            // Check bordered card / boxitis area (exclude full-bleed canvases & SVGs)
            const hasBg = parseRgb(cs.backgroundColor);
            const hasBorder = parseFloat(cs.borderTopWidth || '0') > 0 && cs.borderTopStyle !== 'none';
            if (
              rect.width < cfg.width * 0.94 &&
              rect.height < cfg.height * 0.94 &&
              rect.width > 80 &&
              rect.height > 60 &&
              (hasBorder || (hasBg && hasBg[3] > 0.6)) &&
              el.innerText &&
              el.innerText.trim().length > 0 &&
              el.children.length > 0 &&
              !el.closest('svg') &&
              tag !== 'pre' &&
              tag !== 'code'
            ) {
              // Only top-level card-like wrappers inside non-card parents
              const pCs = el.parentElement ? window.getComputedStyle(el.parentElement) : null;
              const pBg = pCs ? parseRgb(pCs.backgroundColor) : null;
              if (!pBg || pBg[3] < 0.5) {
                boxCardArea += Math.min(rect.width * rect.height, cfg.width * cfg.height);
              }
            }

            // Detect direct leaf text containers
            const hasDirectText = Array.from(el.childNodes).some(
              (n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? '').trim().length > 0
            );
            if (!hasDirectText) continue;
            if (tag === 'script' || tag === 'style' || el.closest('svg')) continue;

            const text = (el.textContent ?? '').trim();
            if (!text) continue;

            const selector = el.id
              ? `#${el.id}`
              : el.getAttribute('data-testid')
              ? `[data-testid="${el.getAttribute('data-testid')}"]`
              : `${tag}.${String(el.className || 'el').split(' ')[0] || 'node'}`;
            const bbox = {
              x: Math.round(rect.left),
              y: Math.round(rect.top),
              w: Math.round(rect.width),
              h: Math.round(rect.height),
            };
            const fontSize = parseFloat(cs.fontSize || '16');
            const isCaption =
              Boolean(el.closest('[data-rea-caption="true"]')) ||
              /caption/i.test(selector);
            const isCode = tag === 'code' || tag === 'pre' || Boolean(el.closest('pre, code'));

            leafTextNodes.push({ el, selector, text, rect, fontSize, isCaption, isCode });

            // 1. Viewport escape / clipped overflow
            if (
              rect.left < -4 ||
              rect.top < -4 ||
              rect.right > cfg.width + 4 ||
              rect.bottom > cfg.height + 4
            ) {
              localIssues.push({
                code: 'escaped_container',
                severity: 'error',
                selector,
                bbox,
                message: `Text '${text.slice(0, 32)}' escaped viewport (${bbox.x},${bbox.y},${bbox.w}x${bbox.h}).`,
              });
            }
            if (
              (cs.overflowX === 'hidden' && el.scrollWidth > el.clientWidth + 4) ||
              (cs.overflowY === 'hidden' && el.scrollHeight > el.clientHeight + 4)
            ) {
              localIssues.push({
                code: 'escaped_container',
                severity: 'error',
                selector,
                bbox,
                message: `Text '${text.slice(0, 32)}' overflows clipped box (${el.scrollWidth}x${el.scrollHeight} > ${el.clientWidth}x${el.clientHeight}).`,
              });
            }

            // 2. Font size floors
            if (!isPortrait && cfg.width >= 1280 && isCode && fontSize < 22) {
              localIssues.push({
                code: 'text_below_floor',
                severity: 'warning',
                selector,
                bbox,
                message: `Desktop code font ${fontSize.toFixed(1)}px is below 23px readability floor.`,
              });
            } else if (isPortrait && isCaption && fontSize < 28) {
              localIssues.push({
                code: 'text_below_floor',
                severity: 'error',
                selector,
                bbox,
                message: `9:16 caption font ${fontSize.toFixed(1)}px is below 28px floor.`,
              });
            }

            // 3. Universal 9:16 Safe Zone (860x1280 safe box: top >= 140 hard / bottom >= 320 hard / right >= 140)
            if (isPortrait && !el.closest('[data-rea-hud-edge="true"]')) {
              const hardTop = Math.round(cfg.height * 0.072); // ~138px
              const hardBot = Math.round(cfg.height * 0.166); // ~318px
              const hardRight = Math.round(cfg.width * 0.129); // ~139px
              if (
                rect.top < hardTop ||
                rect.bottom > cfg.height - hardBot ||
                rect.right > cfg.width - hardRight
              ) {
                localIssues.push({
                  code: 'safe_zone_collision',
                  severity: 'error',
                  selector,
                  bbox,
                  message: `9:16 element '${text.slice(0, 28)}' enters Shorts/Reels UI bumper zone (${bbox.x},${bbox.y},${bbox.w}x${bbox.h}).`,
                });
              }
            }

            // 4. Live WCAG AA contrast + suggestedColor
            const fg = parseRgb(cs.color);
            if (fg && !cs.webkitTextFillColor?.includes('0, 0, 0, 0')) {
              const bg = resolveBg(el);
              const isBold = parseInt(cs.fontWeight || '400', 10) >= 700;
              const minRatio = fontSize >= 24 || (isBold && fontSize >= 18.66) ? 3.0 : 4.5;
              const ratio = contrast([fg[0], fg[1], fg[2]], bg);
              if (ratio < minRatio) {
                localIssues.push({
                  code: 'wcag_contrast',
                  severity: 'error',
                  selector,
                  bbox,
                  suggestedColor: suggestHex(bg, minRatio),
                  message: `Contrast ${ratio.toFixed(2)}:1 below WCAG AA ${minRatio}:1 for '${text.slice(0, 28)}' (${cs.color} on rgb(${bg.join(',')})).`,
                });
              }
            }

            // 5. Word count cap
            const words = text.split(/\s+/).filter(Boolean);
            if (!isCaption && !isCode) {
              overlayWordCount += words.length;
              if ((tag === 'h1' || tag === 'h2' || fontSize >= 42) && words.length > 7) {
                localIssues.push({
                  code: 'word_cap_exceeded',
                  severity: 'error',
                  selector,
                  bbox,
                  message: `Headline '${text}' has ${words.length} words (>5-word visual-first cap).`,
                });
              }
            }
          }

          if (overlayWordCount > 24) {
            localIssues.push({
              code: 'word_cap_exceeded',
              severity: 'warning',
              selector: 'body',
              message: `${overlayWordCount} simultaneous non-caption overlay words visible on frame.`,
            });
          }

          const cardFillRatio = boxCardArea / (cfg.width * cfg.height);
          if (cardFillRatio > 0.52) {
            localIssues.push({
              code: 'boxitis_overflow',
              severity: 'warning',
              selector: 'body',
              message: `Static bordered/filled card area covers ${(cardFillRatio * 100).toFixed(0)}% of canvas (>50% boxitis).`,
            });
          }

          // 6. Pairwise visible text overlaps
          for (let i = 0; i < leafTextNodes.length; i++) {
            for (let j = i + 1; j < leafTextNodes.length; j++) {
              const a = leafTextNodes[i];
              const b = leafTextNodes[j];
              if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
              const xOverlap = Math.max(0, Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left));
              const yOverlap = Math.max(0, Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top));
              const interArea = xOverlap * yOverlap;
              const minArea = Math.min(a.rect.width * a.rect.height, b.rect.width * b.rect.height);
              if (minArea > 0 && interArea / minArea > 0.18) {
                localIssues.push({
                  code: 'content_overlap',
                  severity: 'error',
                  selector: `${a.selector} <> ${b.selector}`,
                  bbox: {
                    x: Math.round(Math.max(a.rect.left, b.rect.left)),
                    y: Math.round(Math.max(a.rect.top, b.rect.top)),
                    w: Math.round(Math.max(12, xOverlap)),
                    h: Math.round(Math.max(12, yOverlap)),
                  },
                  message: `DOM text overlap (${((interArea / minArea) * 100).toFixed(0)}%) between '${a.text.slice(0, 20)}' and '${b.text.slice(0, 20)}'.`,
                });
              }
            }
          }

          // Track target selectors for sidecar *.motion.json assertions
          const targetStates: Record<
            string,
            { visible: boolean; x: number; y: number; w: number; h: number; transform: string; inFrame: boolean }
          > = {};
          for (const sel of cfg.targets) {
            const el = document.querySelector(sel);
            if (!el || !isVisible(el)) {
              targetStates[sel] = { visible: false, x: 0, y: 0, w: 0, h: 0, transform: 'none', inFrame: false };
            } else {
              const r = el.getBoundingClientRect();
              const cs = window.getComputedStyle(el);
              targetStates[sel] = {
                visible: true,
                x: r.left,
                y: r.top,
                w: r.width,
                h: r.height,
                transform: cs.transform || 'none',
                inFrame: r.left >= -2 && r.top >= -2 && r.right <= cfg.width + 2 && r.bottom <= cfg.height + 2,
              };
            }
          }

          const heapBytes = (performance as any)?.memory?.usedJSHeapSize ?? 0;
          return { localIssues, targetStates, heapBytes };
        },
        { width: metaWidth, height: metaHeight, targets: assertionTargets }
      );

      if (domResult.heapBytes > 0) {
        chromiumHeapMb = Math.max(chromiumHeapMb, Number((domResult.heapBytes / (1024 * 1024)).toFixed(1)));
      }

      for (const issue of domResult.localIssues) {
        const key = `${issue.code}:${issue.selector}`;
        if (seenFindingKeys.has(key)) continue;
        seenFindingKeys.add(key);

        let cropPath: string | undefined;
        if (issue.bbox && cropIdx < 8) {
          cropIdx++;
          const pad = 40;
          const cx = Math.max(0, issue.bbox.x - pad);
          const cy = Math.max(0, issue.bbox.y - pad);
          const cw = Math.min(metaWidth - cx, Math.max(48, issue.bbox.w + pad * 2));
          const ch = Math.min(metaHeight - cy, Math.max(48, issue.bbox.h + pad * 2));
          if (cw >= 8 && ch >= 8) {
            cropPath = path.join(outDir, `finding-${String(cropIdx).padStart(2, '0')}-${issue.code}.png`);
            await page.screenshot({ path: cropPath, clip: { x: cx, y: cy, width: cw, height: ch } });
          }
        }

        findings.push({
          code: issue.code as CraftFindingCode,
          severity: issue.severity,
          timeSec,
          frame: f,
          selector: issue.selector,
          bbox: issue.bbox,
          suggestedColor: issue.suggestedColor,
          croppedSnapshotPath: cropPath,
          message: issue.message,
        });
      }

      for (const [sel, state] of Object.entries(domResult.targetStates) as Array<[string, any]>) {
        let rec = motionTelemetry.get(sel);
        if (!rec) {
          rec = { firstSeenSec: null, boxes: [] };
          motionTelemetry.set(sel, rec);
        }
        if (state.visible && rec.firstSeenSec === null) rec.firstSeenSec = timeSec;
        if (state.visible) {
          rec.boxes.push({
            timeSec,
            x: state.x,
            y: state.y,
            w: state.w,
            h: state.h,
            transform: state.transform,
            inFrame: state.inFrame,
          });
        }
      }
    }

    // 3. Evaluate sidecar *.motion.json assertions
    for (const a of motionAssertions) {
      if (a.type === 'appearsBy') {
        const rec = motionTelemetry.get(a.target);
        if (!rec || rec.firstSeenSec === null || rec.firstSeenSec > a.maxTimeSec) {
          findings.push({
            code: 'motion_assertion_failed',
            severity: 'error',
            timeSec: a.maxTimeSec,
            frame: Math.round(a.maxTimeSec * metaFps),
            selector: a.target,
            message: `Motion assertion 'appearsBy(${a.maxTimeSec}s)' failed for '${a.target}' (first seen: ${rec?.firstSeenSec ?? 'never'}).`,
          });
        }
      } else if (a.type === 'staysInFrame') {
        const rec = motionTelemetry.get(a.target);
        const start = a.startSec ?? 0;
        const end = a.endSec ?? metaDuration / metaFps;
        const escaped = rec?.boxes.find((b) => b.timeSec >= start && b.timeSec <= end && !b.inFrame);
        if (escaped) {
          findings.push({
            code: 'motion_assertion_failed',
            severity: 'error',
            timeSec: escaped.timeSec,
            frame: Math.round(escaped.timeSec * metaFps),
            selector: a.target,
            message: `Motion assertion 'staysInFrame' failed for '${a.target}' at ${escaped.timeSec}s.`,
          });
        }
      } else if (a.type === 'keepsMoving') {
        const rec = motionTelemetry.get(a.target);
        const start = a.startSec ?? 0;
        const end = a.endSec ?? metaDuration / metaFps;
        const windowBoxes = (rec?.boxes ?? []).filter((b) => b.timeSec >= start && b.timeSec <= end);
        const moved = windowBoxes.some(
          (b, idx) =>
            idx > 0 &&
            (Math.abs(b.x - windowBoxes[idx - 1].x) > 0.5 ||
              Math.abs(b.y - windowBoxes[idx - 1].y) > 0.5 ||
              b.transform !== windowBoxes[idx - 1].transform)
        );
        if (windowBoxes.length >= 2 && !moved) {
          findings.push({
            code: 'motion_assertion_failed',
            severity: 'error',
            timeSec: start,
            frame: Math.round(start * metaFps),
            selector: a.target,
            message: `Motion assertion 'keepsMoving' failed for '${a.target}' across [${start}s, ${end}s].`,
          });
        }
      } else if (a.type === 'settledAt1x') {
        const rec = motionTelemetry.get(a.target);
        const bad = (rec?.boxes ?? []).find(
          (b) => b.timeSec >= a.settleTimeSec && b.transform !== 'none' && !/^matrix\(1,\s*0,\s*0,\s*1,/.test(b.transform)
        );
        if (bad) {
          findings.push({
            code: 'motion_assertion_failed',
            severity: 'error',
            timeSec: bad.timeSec,
            frame: Math.round(bad.timeSec * metaFps),
            selector: a.target,
            message: `Motion assertion 'settledAt1x' failed for '${a.target}' at ${bad.timeSec}s (transform=${bad.transform}).`,
          });
        }
      } else if (a.type === 'before') {
        const recA = motionTelemetry.get(a.a);
        const recB = motionTelemetry.get(a.b);
        if (
          !recA ||
          recA.firstSeenSec === null ||
          (recB && recB.firstSeenSec !== null && recA.firstSeenSec > recB.firstSeenSec)
        ) {
          findings.push({
            code: 'motion_assertion_failed',
            severity: 'error',
            timeSec: recA?.firstSeenSec ?? 0,
            frame: 0,
            selector: `${a.a} before ${a.b}`,
            message: `Motion assertion '${a.a} before ${a.b}' failed (${recA?.firstSeenSec ?? 'never'}s > ${recB?.firstSeenSec ?? 'never'}s).`,
          });
        }
      }
    }

    // 4. Optional visual review contact sheets (--review)
    if (options.review) {
      const beatPaths: string[] = [];
      for (let i = 0; i < 8; i++) {
        const bf = Math.min(metaDuration - 1, Math.round((i / 7) * (metaDuration - 1)));
        await seekTo(bf);
        const p = path.join(tempShotDir, `beat-${i}.png`);
        await page.screenshot({ path: p });
        beatPaths.push(p);
      }

      const seamPaths: string[] = [];
      let seamFrames: number[] = [];
      if (options.shotsPath && fs.existsSync(options.shotsPath)) {
        const shotsJson = JSON.parse(fs.readFileSync(options.shotsPath, 'utf8'));
        const cuts = (shotsJson.shots ?? []).slice(1).map((s: any) => s.startFrame ?? 0);
        for (const c of cuts.slice(0, 4)) {
          seamFrames.push(Math.max(0, c - Math.round(metaFps * 0.2)));
          seamFrames.push(Math.min(metaDuration - 1, c + Math.round(metaFps * 0.2)));
        }
      }
      if (seamFrames.length === 0) {
        for (const frac of [0.25, 0.5, 0.75]) {
          const cf = Math.round(metaDuration * frac);
          seamFrames.push(Math.max(0, cf - Math.round(metaFps * 0.2)));
          seamFrames.push(Math.min(metaDuration - 1, cf + Math.round(metaFps * 0.2)));
        }
      }
      for (let i = 0; i < seamFrames.length; i++) {
        await seekTo(seamFrames[i]);
        const p = path.join(tempShotDir, `seam-${i}.png`);
        await page.screenshot({ path: p });
        seamPaths.push(p);
      }

      await seekTo(midFrame);
      const midSheetRaw = path.join(tempShotDir, 'phone-mid.png');
      await page.screenshot({ path: midSheetRaw });

      const beatsPath = path.join(outDir, 'review-beats.jpg');
      const seamsPath = path.join(outDir, 'review-seams.jpg');
      const phone360Path = path.join(outDir, 'review-phone.jpg');

      stitchReviewContactSheet(beatPaths, beatsPath, 4, 480);
      stitchReviewContactSheet(seamPaths, seamsPath, 2, 480);
      try {
        execFileSync(
          resolveFfmpegBin(),
          ['-y', '-i', midSheetRaw, '-vf', 'scale=360:-2:flags=lanczos', '-q:v', '3', phone360Path],
          { stdio: 'pipe', timeout: 20000 }
        );
      } catch {
        // Ignore if ffmpeg fails
      }

      reviewSheets = { beatsPath, seamsPath, phone360Path };
      fs.rmSync(tempShotDir, { recursive: true, force: true });
    }

    await pageContext.close();
  } finally {
    await browser.close();
    await server.close();
  }

  const durationWallMs = Math.max(1, Math.round(performance.now() - startWall));
  const errorCount = findings.filter((f) => f.severity === 'error').length;
  const heapUsedMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(1));

  return {
    compositionId: compId,
    passed: determinismMatch && errorCount === 0,
    determinismSeekSha256Match: determinismMatch,
    metrics: {
      fps: metaFps,
      width: metaWidth,
      height: metaHeight,
      durationInFrames: metaDuration,
      sampledFrames,
      durationWallMs,
      sampleRenderFps: Number(((sampledFrames / Math.max(1, durationWallMs)) * 1000).toFixed(2)),
      heapUsedMb,
      chromiumHeapMb,
      maxStaticHoldSec: Number(maxStaticObserved.toFixed(2)),
      wordCapExceededCount: findings.filter((f) => f.code === 'word_cap_exceeded').length,
      wcagFailures: findings.filter((f) => f.code === 'wcag_contrast').length,
      overlapFailures: findings.filter((f) => f.code === 'content_overlap').length,
      safeZoneFailures: findings.filter((f) => f.code === 'safe_zone_collision').length,
    },
    craftFindings: findings,
    ...(reviewSheets ? { reviewSheets } : {}),
  };
}
