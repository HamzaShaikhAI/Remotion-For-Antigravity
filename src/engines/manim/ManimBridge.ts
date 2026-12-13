import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';

export interface ManimRenderOptions {
  sceneFile: string;
  sceneName: string;
  outPath?: string;
  quality?: 'ql' | 'qm' | 'qh' | 'qp';
  fps?: number;
  transparent?: boolean;
  dryRun?: boolean;
}

export interface ManimRenderResult {
  success: boolean;
  outPath: string;
  command: string;
  error?: string;
}

/**
 * Manim CE sidecar bridge (`rea manim`): invokes Python `manim` to render
 * mathematical proofs/LaTeX animations deterministically into `public/clips/manim/`
 * for compositing inside Remotion `<OffthreadVideo>` / `'manim-proof'` shots.
 */
export class ManimBridge {
  static checkBinary(): { available: boolean; version?: string } {
    const res = spawnSync('manim', ['--version'], { encoding: 'utf8', shell: process.platform === 'win32' });
    if (res.status === 0) {
      return { available: true, version: (res.stdout || res.stderr || '').trim() };
    }
    return { available: false };
  }

  static renderScene(options: ManimRenderOptions): ManimRenderResult {
    const sceneFileAbs = path.resolve(process.cwd(), options.sceneFile);
    if (!fs.existsSync(sceneFileAbs)) {
      throw new Error(`Manim scene file not found: ${sceneFileAbs}`);
    }

    const qualityFlag = `-${options.quality || 'qm'}`;
    const targetOut = options.outPath
      ? path.resolve(process.cwd(), options.outPath)
      : path.resolve(process.cwd(), 'public', 'clips', 'manim', `${options.sceneName}.mp4`);
    fs.mkdirSync(path.dirname(targetOut), { recursive: true });

    const manimArgs = [
      'render',
      qualityFlag,
      '--fps',
      String(options.fps ?? 60),
      ...(options.transparent ? ['-t'] : []),
      '--output_file',
      targetOut,
      sceneFileAbs,
      options.sceneName,
    ];
    const cmdStr = `manim ${manimArgs.join(' ')}`;

    if (options.dryRun) {
      return { success: true, outPath: targetOut, command: cmdStr };
    }

    const probe = this.checkBinary();
    if (!probe.available) {
      return {
        success: false,
        outPath: targetOut,
        command: cmdStr,
        error: 'Python Manim CE binary not found on PATH. Install via `pip install manim` or stage rendered clip in `public/clips/manim/`.',
      };
    }

    const res = spawnSync('manim', manimArgs, { stdio: 'inherit', shell: process.platform === 'win32' });
    if (res.status !== 0) {
      return {
        success: false,
        outPath: targetOut,
        command: cmdStr,
        error: `Manim exited with code ${res.status}`,
      };
    }

    return { success: true, outPath: targetOut, command: cmdStr };
  }
}
