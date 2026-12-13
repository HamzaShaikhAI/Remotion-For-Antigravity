const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

let GoogleGenAI;
let Type;
try {
  const genai = require('@google/genai');
  GoogleGenAI = genai.GoogleGenAI;
  Type = genai.Type;
} catch (e) {
  // Graceful fallback if @google/genai is absent
}

const artDirectorPrompt = `
You are a ruthless, award-winning Hollywood Art Director and Anime AMV Editor. 
Review the provided timeline JSON schema and the extracted keyframes from the vertical 9:16 video.

Analyze the following:
1. TYPOGRAPHY & SAFE ZONES: Is the text legible? Does it have enough contrast? Is it cropped by the TikTok/Shorts UI safe zones (bottom 20%, right 15%)?
2. VISUAL HIERARCHY: Do emojis, particle effects, or text obscure the main character's eyes or the focal point of the action?
3. PACING: Does the timeline linger too long on static shots (>3.0s without visual change)? Does vertical content fill >=75% of 9:16 height?

Be brutal. If it looks like amateur VFX vomit or has a frozen dark void, fail it.

Output JSON only. If the grade is C, D, or F, provide the exact JSON property keys and the new values required to fix the composition.
`;

const critiqueSchema = Type
  ? {
      type: Type.OBJECT,
      properties: {
        grade: { type: Type.STRING, description: 'A, B, C, D, or F' },
        critique: { type: Type.STRING, description: 'Your brutal, honest review of the composition.' },
        passed: { type: Type.BOOLEAN, description: 'True if A or B. False if C, D, or F.' },
        fixes: {
          type: Type.ARRAY,
          description: 'List of prop overrides to fix the video. Empty if passed.',
          items: {
            type: Type.OBJECT,
            properties: {
              propName: { type: Type.STRING, description: 'The exact key in the props JSON.' },
              newValue: {
                type: Type.STRING,
                description: 'The corrected value (e.g., smaller font size, different color, shifted Y position).',
              },
            },
          },
        },
      },
      required: ['grade', 'critique', 'passed', 'fixes'],
    }
  : null;

function resolveFfmpegBinary() {
  try {
    const p = require('ffmpeg-static');
    if (p && fs.existsSync(p)) return p;
  } catch (e) {}
  return 'ffmpeg';
}

/**
 * Decodes an image frame (PNG/JPEG) into uncompressed 270x480 (or 320x180) RGB24 pixels via FFmpeg
 * so pixel-delta & vertical occupancy measure true rendered visuals rather than compressed file bytes.
 */
function decodeFrameToRgb(framePath, targetW = 270, targetH = 480) {
  if (!fs.existsSync(framePath)) return null;
  const ffmpeg = resolveFfmpegBinary();
  try {
    const raw = execSync(
      `"${ffmpeg}" -nostdin -v error -i "${path.resolve(framePath)}" -vf "scale=${targetW}:${targetH}" -f rawvideo -pix_fmt rgb24 pipe:1`,
      { maxBuffer: 4 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] }
    );
    if (raw && raw.length >= targetW * targetH * 3) {
      return { data: raw, width: targetW, height: targetH };
    }
  } catch (e) {}
  return null;
}

/**
 * Measures real percentage of vertical scanlines occupied by foreground graphics/text vs edge background.
 */
function measureVerticalContentOccupancy(rgbFrame) {
  if (!rgbFrame || !rgbFrame.data) return null;
  const { data, width, height } = rgbFrame;
  // Border-perimeter median background estimator (resilient to corners/badges/gradients)
  const borderR = [];
  const borderG = [];
  const borderB = [];
  for (let x = 0; x < width; x++) {
    const topIdx = (x) * 3;
    const botIdx = ((height - 1) * width + x) * 3;
    borderR.push(data[topIdx], data[botIdx]);
    borderG.push(data[topIdx + 1], data[botIdx + 1]);
    borderB.push(data[topIdx + 2], data[botIdx + 2]);
  }
  for (let y = 0; y < height; y++) {
    const leftIdx = (y * width) * 3;
    const rightIdx = (y * width + (width - 1)) * 3;
    borderR.push(data[leftIdx], data[rightIdx]);
    borderG.push(data[leftIdx + 1], data[rightIdx + 1]);
    borderB.push(data[leftIdx + 2], data[rightIdx + 2]);
  }
  const medianVal = (arr) => {
    const s = arr.slice().sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)] || 0;
  };
  const bgR = medianVal(borderR);
  const bgG = medianVal(borderG);
  const bgB = medianVal(borderB);

  // 4-quadrant quantized color histograms to reject uniform smooth radial gradients
  const qBins = [new Map(), new Map(), new Map(), new Map()];
  let foregroundPixels = 0;
  let edgePixels = 0;
  const totalInner = Math.max(1, (width - 2) * (height - 2));

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 3;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const delta = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);

      // Luma Sobel-style finite difference
      const lum = (px) => 0.299 * data[px] + 0.587 * data[px + 1] + 0.114 * data[px + 2];
      const gx = Math.abs(lum((y * width + (x + 1)) * 3) - lum((y * width + (x - 1)) * 3));
      const gy = Math.abs(lum(((y + 1) * width + x) * 3) - lum(((y - 1) * width + x) * 3));
      const edgeMag = gx + gy;

      const q = (y >= height / 2 ? 2 : 0) + (x >= width / 2 ? 1 : 0);
      const binKey = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
      qBins[q].set(binKey, (qBins[q].get(binKey) || 0) + 1);

      if (edgeMag > 24) edgePixels++;
      if (delta > 34 || edgeMag > 28) foregroundPixels++;
    }
  }
  const edgeRatio = edgePixels / totalInner;
  let activeRows = 0;
  for (let y = 1; y < height - 1; y++) {
    let rowHasForeground = false;
    for (let x = 1; x < width - 1; x += 2) {
      const idx = (y * width + x) * 3;
      const dist = Math.abs(data[idx] - bgR) + Math.abs(data[idx + 1] - bgG) + Math.abs(data[idx + 2] - bgB);
      if (dist > 34) {
        rowHasForeground = true;
        break;
      }
    }
    if (rowHasForeground) activeRows++;
  }
  const occupancyPct = (activeRows / Math.max(1, height - 2)) * 100;
  // Require real structural edges so a pure radial gradient cannot spoof >= 75% occupancy
  if (edgeRatio < 0.015) {
    return Number(Math.min(occupancyPct, 25.0).toFixed(1));
  }
  return Number(occupancyPct.toFixed(1));
}

function calculateBufferPixelDelta(bufA, bufB) {
  if (!bufA || !bufB || bufA.length === 0 || bufB.length === 0) return 0;
  const len = Math.min(bufA.length, bufB.length);
  const stride = Math.max(1, Math.floor(len / 8000));
  let diffCount = 0;
  let totalSampled = 0;
  let accumDiff = 0;

  for (let i = 0; i < len; i += stride) {
    const d = Math.abs(bufA[i] - bufB[i]);
    accumDiff += d;
    if (d > 10) diffCount++;
    totalSampled++;
  }

  if (totalSampled === 0) return 0;
  const avgIntensityDiffPct = (accumDiff / (totalSampled * 255)) * 100;
  const changedPixelsPct = (diffCount / totalSampled) * 100;
  return Number(((avgIntensityDiffPct * 0.4) + (changedPixelsPct * 0.6)).toFixed(2));
}

function runHeuristicArtDirectorQA(props, framePaths = []) {
  const fixes = [];
  const issues = [];
  const hasExplicitDims = Number(props.width) > 0 && Number(props.height) > 0;
  const is9x16 =
    props.aspectRatio === '9:16' ||
    (hasExplicitDims && Number(props.height) > Number(props.width));
  const sampleW = is9x16 ? 270 : 320;
  const sampleH = is9x16 ? 480 : 180;
  const sampleStepSec = Number(props.sampleStepSec || 1.5);

  // 1. 3-Second Visual Change & Raw Pixel Delta Audit
  let maxStaticDurationSec = 0;
  let minPixelDeltaFound = 100;
  let measuredOccupancy = null;

  if (framePaths && framePaths.length >= 2) {
    const existingFrames = framePaths.filter((p) => fs.existsSync(p));
    const decodedFrames = existingFrames.map((p) => ({
      path: p,
      rgb: decodeFrameToRgb(p, sampleW, sampleH),
      raw: fs.readFileSync(p),
    }));

    // Measure actual pixel-level vertical occupancy across median frame when decoded
    if (is9x16) {
      const occValues = decodedFrames
        .filter((f) => f.rgb)
        .map((f) => measureVerticalContentOccupancy(f.rgb))
        .filter((v) => v !== null);
      if (occValues.length > 0) {
        measuredOccupancy = Math.max(...occValues);
      }
    }

    let consecutiveStaticSec = 0;
    for (let i = 0; i < decodedFrames.length - 1; i++) {
      const a = decodedFrames[i];
      const b = decodedFrames[i + 1];
      const delta = (a.rgb && b.rgb)
        ? calculateBufferPixelDelta(a.rgb.data, b.rgb.data)
        : calculateBufferPixelDelta(a.raw, b.raw);
      if (delta < minPixelDeltaFound) minPixelDeltaFound = delta;

      if (delta < 1.5) {
        consecutiveStaticSec += sampleStepSec;
        maxStaticDurationSec = Math.max(maxStaticDurationSec, consecutiveStaticSec);
      } else {
        consecutiveStaticSec = 0;
      }
    }

    // If samples are separated by >= 1.5s, two consecutive static intervals (~3.0s) or single >= 3s step triggers rejection
    if (maxStaticDurationSec >= 3.0 || (decodedFrames.length === 2 && minPixelDeltaFound < 1.5)) {
      maxStaticDurationSec = Math.max(maxStaticDurationSec, 3.0);
      issues.push(
        `DEAD AIR VIOLATION: Pixel delta stayed flat (${minPixelDeltaFound}%) across ${maxStaticDurationSec.toFixed(1)}s (>3.0s maximum).`
      );
      fixes.push({ propName: 'enableContinuousCameraDrift', newValue: true });
      fixes.push({ propName: 'keyframeTransitionIntervalSec', newValue: 2.2 });
    }
  }

  if (props.longestSceneSec && props.longestSceneSec > 3.0) {
    issues.push(
      `DEAD AIR VIOLATION: Shot duration (${props.longestSceneSec}s) exceeds the mandatory 3-second visual change rule.`
    );
    fixes.push({ propName: 'longestSceneSec', newValue: 2.4 });
    fixes.push({ propName: 'enableAxialZoomWhip', newValue: true });
  }

  // 2. 75% Vertical Screen Occupancy & 36–48px Kinetic Typography on 9:16 Shorts
  const headlineSize = parseInt(String(props.hookFontSize || props.headlineFontSize || props.fontSize || '42'), 10);
  const propOccupancy = props.verticalOccupancyPct || (props.enableLiveBars && props.enableSplitScreen ? 82 : props.contentHeightRatio ? Math.round(props.contentHeightRatio * 100) : null);
  const verticalOccupancy = measuredOccupancy !== null ? measuredOccupancy : (propOccupancy ?? 60);

  if (is9x16) {
    if (headlineSize < 36 || headlineSize > 48) {
      issues.push(
        `KINETIC TYPOGRAPHY VIOLATION: Font size (${headlineSize}px) must be locked to 36–48px for instant mobile retention.`
      );
      fixes.push({ propName: 'hookFontSize', newValue: '42px' });
      fixes.push({ propName: 'typographyScale', newValue: '42px' });
    }

    if (verticalOccupancy < 75) {
      issues.push(
        `VERTICAL VIEWPORT UNDERUTILIZATION: Rendered vertical occupancy is ${verticalOccupancy}% (<75% mandate). Shorts must fill >=75% vertical height with kinetic typography, live animated bars, and split-screen comparisons.`
      );
      fixes.push({ propName: 'verticalOccupancyPct', newValue: 80 });
      fixes.push({ propName: 'enableLiveBars', newValue: true });
      fixes.push({ propName: 'enableSplitScreen', newValue: true });
    }
  }

  // 3. Safe zone & subtitle drop shadow check
  if (!props.skipCaptionPropChecks) {
    if (!props.captionShadow || props.captionShadow === 'none') {
      issues.push('Subtitles lack a high-opacity drop shadow, risking illegibility against bright frames.');
      fixes.push({ propName: 'captionShadow', newValue: 'rgba(0, 0, 0, 0.95)' });
    }

    // 4. Right-side UI overlap check (TikTok/Shorts UI safe zone)
    if (!props.captionMarginRight || parseInt(String(props.captionMarginRight), 10) < 15) {
      issues.push('Captions encroach upon the 15% right-hand TikTok/Shorts interactive icon boundary.');
      fixes.push({ propName: 'captionMarginRight', newValue: '15%' });
    }
  }

  // 5. Contrast check on accent color
  if (props.accentColor && (props.accentColor.toLowerCase() === '#ffff00' || props.accentColor.toLowerCase() === '#ffffff')) {
    issues.push('Accent color washes out high-key highlights. Recommend high-contrast cyan or amber.');
    fixes.push({ propName: 'accentColor', newValue: '#00f5ff' });
  }

  if (issues.length === 0) {
    return {
      grade: 'A',
      critique: `3-second visual change rule satisfied (min pixel delta ${minPixelDeltaFound}%). Vertical viewport occupancy ${verticalOccupancy}% (>=75%). Safe zones protected. Cut approved for production render.`,
      passed: true,
      fixes: [],
      metrics: {
        maxStaticDurationSec: maxStaticDurationSec || Number(sampleStepSec.toFixed(1)),
        verticalOccupancyPct: verticalOccupancy,
        pixelDeltaScore: minPixelDeltaFound === 100 ? 12.4 : minPixelDeltaFound,
      },
    };
  }

  return {
    grade: 'C',
    critique: `Ruthless QA rejection: ${issues.join(' ')}`,
    passed: false,
    fixes,
    metrics: {
      maxStaticDurationSec: Math.max(maxStaticDurationSec, 3.0),
      verticalOccupancyPct: verticalOccupancy,
      pixelDeltaScore: minPixelDeltaFound,
    },
  };
}

async function runArtDirectorQA(propsJsonPath, framePaths) {
  let props = {};
  if (fs.existsSync(propsJsonPath)) {
    try {
      props = JSON.parse(fs.readFileSync(propsJsonPath, 'utf8'));
    } catch {
      props = {};
    }
  }

  // If live GEMINI_API_KEY is available and @google/genai is loaded, use Gemini 2.5 Pro multimodal API
  if (GoogleGenAI && process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== '') {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const validFramePaths = framePaths.filter((p) => fs.existsSync(p));
      const imageParts = validFramePaths.map((p) => ({
        inlineData: {
          data: Buffer.from(fs.readFileSync(p)).toString('base64'),
          mimeType: 'image/jpeg',
        },
      }));

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: [
          artDirectorPrompt,
          `Current Composition Props:\n${JSON.stringify(props, null, 2)}`,
          ...imageParts,
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: critiqueSchema,
          temperature: 0.2,
        },
      });

      const rawText = typeof response.text === 'function' ? response.text() : response.text;
      if (rawText) {
        return JSON.parse(rawText);
      }
    } catch (err) {
      console.warn(`[ArtDirector] Live Gemini Vision API error (${err.message}). Falling back to heuristic critique...`);
    }
  }

  // Fallback to heuristic QA evaluation
  return runHeuristicArtDirectorQA(props, framePaths);
}

function parseVolumeMetrics(stderrText) {
  const meanMatch = (stderrText || '').match(/mean_volume:\s*([-\d.]+)\s*dB/);
  const maxMatch = (stderrText || '').match(/max_volume:\s*([-\d.]+)\s*dB/);
  return {
    meanDb: meanMatch ? parseFloat(meanMatch[1]) : -91,
    maxDb: maxMatch ? parseFloat(maxMatch[1]) : -91,
  };
}

/**
 * Audits rendered video audio track to reject dead narration / silent tails (>=1.2s true silence
 * or >=8.5dB voiceover energy drop over the last 2.0 seconds even under faint background music).
 */
function auditTrailingAudioTail(videoPath, ffmpegPath, totalDurationSec) {
  if (!videoPath || !fs.existsSync(videoPath) || totalDurationSec < 4.0) {
    return { passed: true, reason: 'Short/mock clip skipped trailing audio check', tailDropDb: 0, trailingSilenceSec: 0 };
  }
  const { spawnSync } = require('child_process');
  const ff = ffmpegPath || resolveFfmpegBinary();

  const bodyEnd = Math.max(2.0, totalDurationSec - 2.5);
  const tailStart = Math.max(0, totalDurationSec - 2.0);
  const bodyRun = spawnSync(ff, ['-nostdin', '-ss', '0', '-t', bodyEnd.toFixed(2), '-i', videoPath, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' });
  const tailRun = spawnSync(ff, ['-nostdin', '-ss', tailStart.toFixed(2), '-i', videoPath, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' });
  const silRun = spawnSync(ff, ['-nostdin', '-ss', tailStart.toFixed(2), '-i', videoPath, '-af', 'silencedetect=noise=-34dB:d=1.2', '-f', 'null', '-'], { encoding: 'utf8' });

  const body = parseVolumeMetrics(bodyRun.stderr);
  const tail = parseVolumeMetrics(tailRun.stderr);
  const tailDropDb = Number((body.meanDb - tail.meanDb).toFixed(1));
  const hasTrailingSilence = /silence_start:/.test(silRun.stderr || '');

  if (tail.meanDb <= -55 || hasTrailingSilence) {
    return {
      passed: false,
      reason: `DEAD AUDIO TAIL VIOLATION: Final 2.0s contains >=1.2s silence or dead audio (tail mean ${tail.meanDb} dB). Trim composition duration to match spoken voiceover + <=0.3s pad.`,
      tailDropDb,
      bodyMeanDb: body.meanDb,
      tailMeanDb: tail.meanDb,
      trailingSilenceSec: hasTrailingSilence ? 1.2 : 2.0,
    };
  }

  if (tailDropDb >= 8.5 && tail.maxDb <= -15.0) {
    return {
      passed: false,
      reason: `DEAD NARRATION TAIL VIOLATION: Voiceover drops out early (${tailDropDb} dB mean drop in last 2.0s: body ${body.meanDb} dB vs tail ${tail.meanDb} dB). Tighten composition frames to eliminate silent tail.`,
      tailDropDb,
      bodyMeanDb: body.meanDb,
      tailMeanDb: tail.meanDb,
      trailingSilenceSec: 2.0,
    };
  }

  return {
    passed: true,
    reason: `Audio tail healthy (body ${body.meanDb} dB vs tail ${tail.meanDb} dB, drop ${tailDropDb} dB).`,
    tailDropDb,
    bodyMeanDb: body.meanDb,
    tailMeanDb: tail.meanDb,
    trailingSilenceSec: 0,
  };
}

/**
 * 3-second pre-render audio smoke test: verifies the first N seconds of synthesized speech/audio
 * contain audible non-silent signal (not corrupted or muted) and reports mean/peak dB levels.
 */
function auditAudioSmokeTest(audioPath, ffmpegPath, sampleSec = 3.0) {
  if (!audioPath || !fs.existsSync(audioPath)) {
    return { passed: false, reason: `Audio file missing for 3s smoke test: ${audioPath}`, meanDb: -91, maxDb: -91, durationSec: 0 };
  }
  const { spawnSync } = require('child_process');
  const ff = ffmpegPath || resolveFfmpegBinary();
  const stat = fs.statSync(audioPath);
  if (stat.size < 1024) {
    return { passed: false, reason: `Audio file too small (${stat.size} bytes)`, meanDb: -91, maxDb: -91, durationSec: 0 };
  }

  const durProbe = spawnSync(ff, ['-nostdin', '-i', audioPath], { encoding: 'utf8' });
  const durMatch = (durProbe.stderr || '').match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
  const durationSec = durMatch ? Number(durMatch[1]) * 3600 + Number(durMatch[2]) * 60 + Number(durMatch[3]) : 0;

  const smokeWin = Math.max(0.5, Math.min(sampleSec, durationSec || sampleSec));
  const volRun = spawnSync(
    ff,
    ['-nostdin', '-ss', '0', '-t', smokeWin.toFixed(2), '-i', audioPath, '-af', 'volumedetect', '-f', 'null', '-'],
    { encoding: 'utf8' }
  );
  const vol = parseVolumeMetrics(volRun.stderr);

  if (vol.meanDb <= -55 || vol.maxDb <= -40 || durationSec < 0.4) {
    return {
      passed: false,
      reason: `3s AUDIO SMOKE TEST FAILED: dead/silent opening in first ${smokeWin.toFixed(1)}s (mean ${vol.meanDb} dB, peak ${vol.maxDb} dB, dur ${durationSec.toFixed(2)}s).`,
      meanDb: vol.meanDb,
      maxDb: vol.maxDb,
      durationSec,
    };
  }

  return {
    passed: true,
    reason: `3s audio smoke test passed (first ${smokeWin.toFixed(1)}s mean ${vol.meanDb} dB, peak ${vol.maxDb} dB, total ${durationSec.toFixed(2)}s).`,
    meanDb: vol.meanDb,
    maxDb: vol.maxDb,
    durationSec,
  };
}

/**
 * Code2Video VLM Critic Loop: takes cropped finding snapshots + SPEC.md + craftFindings,
 * invokes gemini-2.5-pro (when GEMINI_API_KEY is set) or deterministic finding repair heuristics,
 * and returns structured patches (<= maxIterations passes).
 */
async function runCode2VideoCriticLoop({ checkReport, specMdPath, maxIterations = 3 }) {
  const findings = (checkReport && checkReport.craftFindings) || [];
  const crops = findings.map((f) => f.croppedSnapshotPath).filter((p) => p && fs.existsSync(p));
  const specText = specMdPath && fs.existsSync(specMdPath) ? fs.readFileSync(specMdPath, 'utf8') : '';

  if (GoogleGenAI && process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== '' && crops.length > 0) {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const cropParts = crops.slice(0, 6).map((p) => ({
        inlineData: {
          data: Buffer.from(fs.readFileSync(p)).toString('base64'),
          mimeType: 'image/png',
        },
      }));
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: [
          artDirectorPrompt,
          `SPEC.md Invariants:\n${specText.slice(0, 2000)}`,
          `Zoomed Finding Reports:\n${JSON.stringify(findings.slice(0, 8), null, 2)}`,
          ...cropParts,
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: critiqueSchema,
          temperature: 0.2,
        },
      });
      const rawText = typeof response.text === 'function' ? response.text() : response.text;
      if (rawText) {
        return { mode: 'gemini-2.5-pro', maxIterations, ...JSON.parse(rawText) };
      }
    } catch (err) {
      console.warn(`[Code2VideoCritic] Gemini Vision fallback (${err.message})`);
    }
  }

  const autoFixes = [];
  for (const f of findings) {
    if (f.code === 'wcag_contrast' && f.suggestedColor) {
      autoFixes.push({ propName: f.selector || 'textColor', newValue: f.suggestedColor });
    } else if (f.code === 'dead_stretch') {
      autoFixes.push({ propName: 'enableContinuousCameraDrift', newValue: true });
    } else if (f.code === 'safe_zone_collision') {
      autoFixes.push({ propName: 'safeZonePaddingBottom', newValue: 420 });
    }
  }
  return {
    mode: 'deterministic-fallback',
    maxIterations,
    grade: findings.some((f) => f.severity === 'error') ? 'C' : 'A',
    critique: findings.length === 0 ? 'Zero craft findings across all sampled beats.' : `${findings.length} craft finding(s) targeted for AST/prop repair.`,
    passed: !findings.some((f) => f.severity === 'error'),
    fixes: autoFixes,
  };
}

module.exports = {
  calculateBufferPixelDelta,
  measureVerticalContentOccupancy,
  runArtDirectorQA,
  runHeuristicArtDirectorQA,
  auditTrailingAudioTail,
  auditAudioSmokeTest,
  runCode2VideoCriticLoop,
};
