import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';

export interface CaptureOptions {
  url: string;
  outPath: string;
  fps?: number;
  durationSec?: number;
  width?: number;
  height?: number;
  waitForSelector?: string;
  settleMs?: number;
}

export interface CaptureResult {
  success: boolean;
  outPath: string;
  metaPath: string;
  framesCaptured: number;
  fps: number;
  width: number;
  height: number;
  method: 'playwright-frame-step';
}

function findRemotionChromeBinary(baseDir: string): string | undefined {
  if (!fs.existsSync(baseDir)) return undefined;
  const targets = process.platform === 'win32'
    ? ['chrome-headless-shell.exe', 'chrome.exe']
    : ['chrome-headless-shell', 'chrome'];
  const stack = [baseDir];
  while (stack.length > 0) {
    const dir = stack.pop()!;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) stack.push(full);
      else if (targets.includes(entry.name)) return full;
    }
  }
  return undefined;
}

export function resolveChromiumExecutablePath(): string | undefined {
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH && fs.existsSync(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH)) {
    return process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  }
  try {
    const { chromium } = require('playwright');
    const pwExe = chromium.executablePath();
    if (pwExe && fs.existsSync(pwExe)) return pwExe;
  } catch {}

  const systemCandidates = process.platform === 'win32'
    ? [
        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
        'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
      ]
    : [
        '/usr/bin/google-chrome',
        '/usr/bin/chromium',
        '/usr/bin/chromium-browser',
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      ];
  for (const cand of systemCandidates) {
    if (fs.existsSync(cand)) return cand;
  }

  return findRemotionChromeBinary(path.resolve(process.cwd(), 'node_modules', '.remotion'));
}

function resolveFfmpeg(): string {
  try {
    const p = require('ffmpeg-static');
    if (p && fs.existsSync(p)) return p;
  } catch {}
  return 'ffmpeg';
}

/**
 * Deterministic Playwright frame-stepped capturer (`rea capture`).
 * Overrides `requestAnimationFrame`, `Date.now`, and `performance.now` inside the page so
 * browser animations, CSS/canvas sweeps, and WebGL loops step at exact `(1000 / fps)` increments
 * before writing crisp PNG frames and compiling a fixed-FPS H.264 MP4 (or frame directory).
 */
export class PlaywrightBeginFrameCapturer {
  static async capture(options: CaptureOptions): Promise<CaptureResult> {
    const fps = Math.max(1, Math.min(60, options.fps ?? 30));
    const durationSec = Math.max(0.25, options.durationSec ?? 4);
    const width = options.width ?? 1280;
    const height = options.height ?? 720;
    const totalFrames = Math.max(1, Math.round(fps * durationSec));
    const outAbs = path.resolve(process.cwd(), options.outPath);
    const isMp4 = outAbs.toLowerCase().endsWith('.mp4');
    const framesDir = isMp4 ? `${outAbs}.frames` : outAbs;

    fs.mkdirSync(path.dirname(outAbs), { recursive: true });
    fs.mkdirSync(framesDir, { recursive: true });

    const { chromium } = require('playwright');
    const executablePath = resolveChromiumExecutablePath();
    const browser = await chromium.launch({
      ...(executablePath ? { executablePath } : {}),
      headless: true,
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
    });

    try {
      const context = await browser.newContext({
        viewport: { width, height },
        deviceScaleFactor: 1,
      });
      const page = await context.newPage();

      // Install deterministic virtual clock before any script executes
      await page.addInitScript(() => {
        let virtualMs = 0;
        let rafSeq = 0;
        const rafQueue = new Map<number, (ts: number) => void>();
        const origNow = performance.now.bind(performance);
        Date.now = () => 1700000000000 + Math.round(virtualMs);
        performance.now = () => virtualMs + origNow() * 0;
        window.requestAnimationFrame = (cb: FrameRequestCallback) => {
          rafSeq++;
          rafQueue.set(rafSeq, cb);
          return rafSeq;
        };
        window.cancelAnimationFrame = (id: number) => {
          rafQueue.delete(id);
        };
        (window as any).__REA_STEP_FRAME__ = (nextMs: number) => {
          virtualMs = nextMs;
          const pending = Array.from(rafQueue.entries());
          rafQueue.clear();
          for (const [, cb] of pending) {
            try {
              cb(virtualMs);
            } catch {}
          }
        };
      });

      await page.goto(options.url, { waitUntil: 'load', timeout: 30000 });
      if (options.waitForSelector) {
        await page.waitForSelector(options.waitForSelector, { timeout: 10000 });
      }
      if ((options.settleMs ?? 150) > 0) {
        await page.waitForTimeout(options.settleMs ?? 150);
      }

      const stepMs = 1000 / fps;
      for (let f = 0; f < totalFrames; f++) {
        await page.evaluate((ms: number) => {
          if (typeof (window as any).__REA_STEP_FRAME__ === 'function') {
            (window as any).__REA_STEP_FRAME__(ms);
          }
        }, f * stepMs);
        const frameFile = path.join(framesDir, `frame_${String(f).padStart(5, '0')}.png`);
        await page.screenshot({ path: frameFile, type: 'png' });
      }

      if (isMp4) {
        const ffmpeg = resolveFfmpeg();
        execFileSync(
          ffmpeg,
          [
            '-nostdin',
            '-y',
            '-framerate',
            String(fps),
            '-i',
            path.join(framesDir, 'frame_%05d.png'),
            '-c:v',
            'libx264',
            '-pix_fmt',
            'yuv420p',
            '-crf',
            '14',
            outAbs,
          ],
          { stdio: 'pipe' }
        );
        fs.rmSync(framesDir, { recursive: true, force: true });
      }

      const metaPath = `${outAbs}.meta.json`;
      const meta = {
        url: options.url,
        width,
        height,
        fps,
        totalFrames,
        durationSec,
        method: 'playwright-frame-step',
        capturedAt: new Date().toISOString(),
      };
      fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2), 'utf8');

      return {
        success: true,
        outPath: outAbs,
        metaPath,
        framesCaptured: totalFrames,
        fps,
        width,
        height,
        method: 'playwright-frame-step',
      };
    } finally {
      await browser.close();
    }
  }
}
