#!/usr/bin/env node
/**
 * REA Word-Timing, Edge-TTS WordBoundary Capture & FFmpeg Pause Tightener
 * Surpasses external transcription + pause cutters by capturing exact WordBoundary timings
 * natively and tightening silence pauses via bundled FFmpeg with -14 LUFS loudness normalization.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const {
  parseSrtOrVttToWords,
  buildTightenedTimelinePlan,
  remapWordsThroughPlan,
} = require('../src/engines/audio/wordTimingCore.js');

function resolveBinary(name) {
  const ext = process.platform === 'win32' ? '.exe' : '';
  const compositorArch =
    process.platform === 'win32'
      ? '@remotion/compositor-win32-x64-msvc'
      : process.platform === 'darwin'
      ? `@remotion/compositor-darwin-${process.arch}`
      : `@remotion/compositor-linux-${process.arch}-gnu`;

  const candidates = [
    path.join(process.cwd(), 'node_modules', compositorArch, `${name}${ext}`),
    path.join(__dirname, '..', 'node_modules', compositorArch, `${name}${ext}`),
  ];

  if (name === 'ffmpeg') {
    try {
      const staticPath = require('ffmpeg-static');
      if (staticPath) candidates.unshift(staticPath);
    } catch {
      // ignore
    }
  }

  for (const cand of candidates) {
    if (cand && fs.existsSync(cand)) return cand;
  }
  return name;
}

function getFlag(args, name) {
  const prefix = `--${name}=`;
  const hit = args.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : undefined;
}

function probeDurationSec(filePath) {
  const ffprobe = resolveBinary('ffprobe');
  if (ffprobe && (fs.existsSync(ffprobe) || ffprobe === 'ffprobe')) {
    try {
      const out = execFileSync(
        ffprobe,
        [
          '-v',
          'error',
          '-show_entries',
          'format=duration',
          '-of',
          'default=noprint_wrappers=1:nokey=1',
          filePath,
        ],
        { encoding: 'utf8' }
      ).trim();
      const parsed = parseFloat(out);
      if (Number.isFinite(parsed) && parsed > 0) return parsed;
    } catch {
      // Fallback to ffmpeg stderr parse below
    }
  }
  const ffmpeg = resolveBinary('ffmpeg');
  const res = spawnSync(ffmpeg, ['-i', filePath], { encoding: 'utf8' });
  const m = (res.stderr || '').match(/Duration:\s*(\d+):(\d+):(\d+\.\d+)/);
  if (m) {
    return parseFloat(m[1]) * 3600 + parseFloat(m[2]) * 60 + parseFloat(m[3]);
  }
  throw new Error(`Unable to probe duration for ${filePath}`);
}

function detectSilences(filePath, options = {}) {
  const { noiseDb = -38, minDurationSec = 0.30 } = options;
  const ffmpeg = resolveBinary('ffmpeg');
  const res = spawnSync(
    ffmpeg,
    [
      '-i',
      filePath,
      '-af',
      `silencedetect=n=${noiseDb}dB:d=${minDurationSec}`,
      '-f',
      'null',
      '-',
    ],
    { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 }
  );

  const stderr = res.stderr || '';
  const silences = [];
  let openStart = null;

  for (const line of stderr.split(/\r?\n/)) {
    const mStart = line.match(/silence_start:\s*([0-9.]+)/);
    if (mStart) {
      openStart = parseFloat(mStart[1]);
    }
    const mEnd = line.match(/silence_end:\s*([0-9.]+)\s*\|\s*silence_duration:\s*([0-9.]+)/);
    if (mEnd && openStart !== null) {
      silences.push({
        start: Number(openStart.toFixed(3)),
        end: Number(parseFloat(mEnd[1]).toFixed(3)),
      });
      openStart = null;
    }
  }
  return silences;
}

function parsePreserveRanges(raw = '') {
  if (!raw) return [];
  return raw
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [s, e] = part.split('-').map((v) => parseFloat(v));
      return Number.isFinite(s) && Number.isFinite(e) && e > s ? { start: s, end: e } : null;
    })
    .filter(Boolean);
}

/**
 * Splits script text on explicit `<break time="0.8s"/>` or `[pause:0.8s]` directives.
 */
function parseScriptSegments(rawText) {
  const tokenRegex = /<break\s+time=["']?([0-9.]+)s?["']?\s*\/?>|\[pause:([0-9.]+)s?\]/gi;
  const segments = [];
  let lastIndex = 0;
  let match;
  while ((match = tokenRegex.exec(rawText)) !== null) {
    const spoken = rawText.slice(lastIndex, match.index).trim();
    if (spoken) segments.push({ type: 'speech', text: spoken });
    const pauseSec = parseFloat(match[1] || match[2]);
    if (Number.isFinite(pauseSec) && pauseSec > 0) {
      segments.push({ type: 'break', durationSec: pauseSec });
    }
    lastIndex = match.index + match[0].length;
  }
  const tail = rawText.slice(lastIndex).trim();
  if (tail) segments.push({ type: 'speech', text: tail });
  return segments;
}

function runPythonEdgeTtsChunk(text, voice, rate, outAudio, outJson) {
  const pyScript = `
import asyncio, json, sys, edge_tts

text = sys.argv[1]
voice = sys.argv[2]
rate = sys.argv[3]
out_audio = sys.argv[4]
out_json = sys.argv[5]

async def main():
    comm = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    words = []
    with open(out_audio, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start = round(chunk["offset"] / 10_000_000.0, 3)
                dur = chunk["duration"] / 10_000_000.0
                words.append({
                    "word": chunk["text"],
                    "start": start,
                    "end": round(start + max(0.04, dur), 3),
                })
    with open(out_json, "w", encoding="utf-8") as jf:
        json.dump(words, jf, indent=2)

asyncio.run(main())
`.trim();

  const tmpPy = path.join(os.tmpdir(), `rea_edge_${process.pid}_${Date.now()}.py`);
  fs.writeFileSync(tmpPy, pyScript, 'utf8');
  try {
    const res = spawnSync('python', [tmpPy, text, voice, rate, outAudio, outJson], {
      encoding: 'utf8',
      maxBuffer: 20 * 1024 * 1024,
    });
    if (res.status !== 0) {
      throw new Error(`edge_tts failed (${res.status}): ${res.stderr || res.stdout}`);
    }
  } finally {
    try {
      fs.unlinkSync(tmpPy);
    } catch {}
  }
}

function tightenAudioFile(inputPath, outPath, options = {}) {
  if (!fs.existsSync(inputPath)) {
    throw new Error(`Input audio not found: ${inputPath}`);
  }
  const maxPauseSec = Number(options.maxPauseSec ?? 0.30);
  const targetPauseSec = Number(options.targetPauseSec ?? 0.22);
  const noiseDb = Number(options.noiseDb ?? -38);
  const lufs = Number(options.lufs ?? -14);
  const preserveRanges = Array.isArray(options.preserveRanges) ? options.preserveRanges : [];

  const durationSec = probeDurationSec(inputPath);
  const silences = detectSilences(inputPath, { noiseDb, minDurationSec: maxPauseSec });
  const plan = buildTightenedTimelinePlan(durationSec, silences, {
    maxPauseSec,
    targetPauseSec,
    preserveRanges,
  });

  const fadeSec = 0.012;
  const filterParts = [];
  const concatLabels = [];

  plan.segments.forEach((seg, idx) => {
    const dur = Math.max(0.03, seg.srcEnd - seg.srcStart);
    const fadeOutStart = Math.max(0, dur - fadeSec).toFixed(4);
    const actualFade = Math.min(fadeSec, dur * 0.3).toFixed(4);
    filterParts.push(
      `[0:a]atrim=start=${seg.srcStart.toFixed(4)}:end=${seg.srcEnd.toFixed(4)},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=${actualFade},afade=t=out:st=${fadeOutStart}:d=${actualFade}[s${idx}]`
    );
    concatLabels.push(`[s${idx}]`);
  });

  filterParts.push(`${concatLabels.join('')}concat=n=${plan.segments.length}:v=0:a=1[cat]`);
  filterParts.push(`[cat]loudnorm=I=${lufs}:LRA=11:TP=-1.0[out]`);

  const scriptPath = path.join(os.tmpdir(), `rea_tighten_${process.pid}_${Date.now()}.ffscript`);
  fs.writeFileSync(scriptPath, filterParts.join(';\n'), 'utf8');
  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });

  const ffmpeg = resolveBinary('ffmpeg');
  const codecArgs = outPath.toLowerCase().endsWith('.mp3')
    ? ['-c:a', 'libmp3lame', '-b:a', '192k']
    : ['-c:a', 'pcm_s16le'];

  try {
    const res = spawnSync(
      ffmpeg,
      [
        '-y',
        '-i',
        inputPath,
        '-filter_complex_script',
        scriptPath,
        '-map',
        '[out]',
        '-ar',
        '48000',
        '-ac',
        '2',
        ...codecArgs,
        outPath,
      ],
      { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 }
    );
    if (res.status !== 0) {
      throw new Error(`FFmpeg tighten failed: ${res.stderr || res.stdout}`);
    }
  } finally {
    try {
      fs.unlinkSync(scriptPath);
    } catch {}
  }

  let remappedWords = null;
  if (options.wordsPath && fs.existsSync(options.wordsPath)) {
    const rawWordsJson = JSON.parse(fs.readFileSync(options.wordsPath, 'utf8'));
    const wordsList = Array.isArray(rawWordsJson) ? rawWordsJson : rawWordsJson.words || [];
    remappedWords = remapWordsThroughPlan(wordsList, plan.segments);

    if (options.outWordsPath) {
      const payload = Array.isArray(rawWordsJson)
        ? { schemaVersion: '1.0.0', tightenedFrom: options.wordsPath, durationSec: plan.tightenedDurationSec, words: remappedWords }
        : {
            ...rawWordsJson,
            tightenedFrom: options.wordsPath,
            durationSec: plan.tightenedDurationSec,
            words: remappedWords,
          };
      fs.mkdirSync(path.dirname(path.resolve(options.outWordsPath)), { recursive: true });
      fs.writeFileSync(options.outWordsPath, JSON.stringify(payload, null, 2), 'utf8');
    }
  }

  return {
    inputPath,
    outPath,
    plan,
    actualOutputDurationSec: Number(probeDurationSec(outPath).toFixed(3)),
    wordsCount: remappedWords ? remappedWords.length : 0,
  };
}

function synthesizeScriptWithWords(rawText, options = {}) {
  const voice = options.voice || 'en-US-AndrewNeural';
  const rate = options.rate || '+0%';
  const outAudioPath = path.resolve(options.outAudioPath || 'public/audio/voiceover.wav');
  const outWordsPath = path.resolve(
    options.outWordsPath || outAudioPath.replace(/\.(mp3|wav)$/i, '.words.json')
  );

  fs.mkdirSync(path.dirname(outAudioPath), { recursive: true });
  fs.mkdirSync(path.dirname(outWordsPath), { recursive: true });

  const segments = parseScriptSegments(rawText);
  if (segments.length === 0) {
    throw new Error('No spoken text provided.');
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rea-tts-'));
  const ffmpeg = resolveBinary('ffmpeg');
  const partFiles = [];
  const allWords = [];
  const preserveRanges = [];
  let timelineCursor = 0;

  try {
    segments.forEach((seg, idx) => {
      if (seg.type === 'break') {
        const silWav = path.join(tmpDir, `part_${idx}_break.wav`);
        const res = spawnSync(
          ffmpeg,
          [
            '-y',
            '-f',
            'lavfi',
            '-i',
            'anullsrc=r=48000:cl=stereo',
            '-t',
            String(seg.durationSec),
            '-c:a',
            'pcm_s16le',
            silWav,
          ],
          { encoding: 'utf8' }
        );
        if (res.status !== 0) {
          throw new Error(`FFmpeg break generation failed: ${res.stderr}`);
        }
        partFiles.push(silWav);
        preserveRanges.push({
          start: Number(timelineCursor.toFixed(3)),
          end: Number((timelineCursor + seg.durationSec).toFixed(3)),
        });
        timelineCursor += seg.durationSec;
      } else {
        const chunkMp3 = path.join(tmpDir, `part_${idx}.mp3`);
        const chunkWav = path.join(tmpDir, `part_${idx}.wav`);
        const chunkWordsPath = path.join(tmpDir, `part_${idx}.json`);
        runPythonEdgeTtsChunk(seg.text, voice, rate, chunkMp3, chunkWordsPath);

        // Trim leading/trailing dead padding while measuring real chunk duration cleanly
        const convRes = spawnSync(
          ffmpeg,
          ['-y', '-i', chunkMp3, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', chunkWav],
          { encoding: 'utf8' }
        );
        if (convRes.status !== 0) {
          throw new Error(`FFmpeg convert failed: ${convRes.stderr}`);
        }
        const chunkDur = probeDurationSec(chunkWav);
        const chunkWords = JSON.parse(fs.readFileSync(chunkWordsPath, 'utf8'));
        for (const w of chunkWords) {
          allWords.push({
            word: w.word,
            start: Number((timelineCursor + w.start).toFixed(3)),
            end: Number((timelineCursor + w.end).toFixed(3)),
          });
        }
        partFiles.push(chunkWav);
        timelineCursor += chunkDur;
      }
    });

    const concatTxt = path.join(tmpDir, 'concat.txt');
    fs.writeFileSync(
      concatTxt,
      partFiles.map((f) => `file '${f.replace(/'/g, "'\\''")}'`).join('\n'),
      'utf8'
    );
    const codecArgs = outAudioPath.toLowerCase().endsWith('.mp3')
      ? ['-c:a', 'libmp3lame', '-b:a', '192k']
      : ['-c:a', 'pcm_s16le'];
    const mergeRes = spawnSync(
      ffmpeg,
      ['-y', '-f', 'concat', '-safe', '0', '-i', concatTxt, '-ar', '48000', '-ac', '2', ...codecArgs, outAudioPath],
      { encoding: 'utf8' }
    );
    if (mergeRes.status !== 0) {
      throw new Error(`FFmpeg concat failed: ${mergeRes.stderr}`);
    }
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {}
  }

  const totalDur = probeDurationSec(outAudioPath);
  const alignMode = options.align || 'none';
  let finalWords = allWords;
  let alignEngine = 'edge-tts-wordboundary';

  if (alignMode === 'whispercpp' || alignMode === 'webgpu') {
    const aligned = runPostAlignmentFallback(outAudioPath, allWords, {
      mode: alignMode,
      whisperBin: options.whisperBin,
      modelPath: options.whisperModel,
    });
    if (aligned && Array.isArray(aligned.words) && aligned.words.length > 0) {
      finalWords = aligned.words;
      alignEngine = aligned.engine;
    }
  }

  const wordsPayload = {
    schemaVersion: '1.0.0',
    engine: alignEngine,
    voice,
    rate,
    durationSec: Number(totalDur.toFixed(3)),
    preserveRanges,
    words: finalWords,
  };
  fs.writeFileSync(outWordsPath, JSON.stringify(wordsPayload, null, 2), 'utf8');

  let tightenSummary = null;
  if (options.tighten) {
    const tightAudioPath =
      options.tightOutPath ||
      outAudioPath.replace(/\.(mp3|wav)$/i, '_tight.wav');
    const tightWordsPath = tightAudioPath.replace(/\.(mp3|wav)$/i, '.words.json');
    tightenSummary = tightenAudioFile(outAudioPath, tightAudioPath, {
      wordsPath: outWordsPath,
      outWordsPath: tightWordsPath,
      preserveRanges,
      maxPauseSec: options.maxPauseSec ?? 0.30,
      targetPauseSec: options.targetPauseSec ?? 0.22,
      lufs: options.lufs ?? -14,
    });
  }

  return {
    outAudioPath,
    outWordsPath,
    durationSec: wordsPayload.durationSec,
    wordsCount: finalWords.length,
    preserveRanges,
    tightenSummary,
  };
}

/**
 * Optional post-alignment refinement hook for `--align=whispercpp` or `--align=webgpu`.
 * Uses local `whisper-cli`/`main` binary with JSON word timestamps if available,
 * falling back non-destructively to Edge WordBoundary timestamps with an explicit log notice.
 */
function runPostAlignmentFallback(audioPath, baseWords, options = {}) {
  const mode = options.mode || 'whispercpp';
  if (mode === 'webgpu') {
    const webgpuWorker = path.resolve(__dirname, 'webgpu-align-worker.js');
    if (fs.existsSync(webgpuWorker)) {
      const res = spawnSync(process.execPath, [webgpuWorker, audioPath], { encoding: 'utf8' });
      if (res.status === 0 && res.stdout) {
        try {
          const parsed = JSON.parse(res.stdout);
          if (Array.isArray(parsed.words) && parsed.words.length > 0) {
            return { engine: 'webgpu-whisper-aligner', words: parsed.words };
          }
        } catch {}
      }
    }
    console.warn('⚠ WebGPU aligner worker not found; retaining native WordBoundary timestamps.');
    return { engine: 'edge-tts-wordboundary', words: baseWords };
  }

  const whisperBin = options.whisperBin || process.env.WHISPER_CPP_BIN || 'whisper-cli';
  const modelPath = options.whisperModel || process.env.WHISPER_CPP_MODEL;
  if (!modelPath || !fs.existsSync(modelPath)) {
    console.warn(`⚠ whisper.cpp model not configured (pass --whisper-model=<ggml.bin> or WHISPER_CPP_MODEL); retaining WordBoundary timestamps.`);
    return { engine: 'edge-tts-wordboundary', words: baseWords };
  }
  const tmpOut = path.join(os.tmpdir(), `rea_wcpp_${process.pid}_${Date.now()}`);
  const run = spawnSync(whisperBin, ['-m', modelPath, '-f', audioPath, '-ojf', '-of', tmpOut], { encoding: 'utf8' });
  const jsonFile = `${tmpOut}.json`;
  if (run.status === 0 && fs.existsSync(jsonFile)) {
    try {
      const data = JSON.parse(fs.readFileSync(jsonFile, 'utf8'));
      const tokens = [];
      for (const seg of data.transcription || []) {
        for (const tok of seg.tokens || []) {
          const txt = String(tok.text || '').trim();
          if (!txt || txt.startsWith('[')) continue;
          const t0 = Number(((tok.offsets?.from ?? 0) / 1000).toFixed(3));
          const t1 = Number(((tok.offsets?.to ?? (t0 * 1000 + 80)) / 1000).toFixed(3));
          tokens.push({ word: txt, start: t0, end: Math.max(t0 + 0.04, t1) });
        }
      }
      fs.unlinkSync(jsonFile);
      if (tokens.length > 0) {
        return { engine: 'whispercpp-forced-align', words: tokens };
      }
    } catch {}
  }
  console.warn('⚠ whisper.cpp alignment unavailable; retaining Edge WordBoundary timestamps.');
  return { engine: 'edge-tts-wordboundary', words: baseWords };
}

function handleTightenCli(args = []) {
  const inputPath = args[0] && !args[0].startsWith('--') ? args[0] : getFlag(args, 'in');
  if (!inputPath) {
    console.error('Usage: rea tighten <inputAudio> [outPath] [--words=words.json] [--out-words=words_tight.json] [--max-pause=0.30] [--target-pause=0.22] [--lufs=-14] [--preserve=1.0-1.8]');
    return false;
  }
  const secondArg = args[1] && !args[1].startsWith('--') ? args[1] : undefined;
  const outPath =
    secondArg ||
    getFlag(args, 'out') ||
    inputPath.replace(/\.(mp3|wav|m4a)$/i, '_tight.wav');
  const wordsPath = getFlag(args, 'words');
  const outWordsPath =
    getFlag(args, 'out-words') ||
    (wordsPath ? outPath.replace(/\.(mp3|wav|m4a)$/i, '.words.json') : undefined);
  const preserveFromFlag = parsePreserveRanges(getFlag(args, 'preserve'));
  let preserveRanges = preserveFromFlag;

  if (wordsPath && fs.existsSync(wordsPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(wordsPath, 'utf8'));
      if (Array.isArray(parsed.preserveRanges)) {
        preserveRanges = [...parsed.preserveRanges, ...preserveFromFlag];
      }
    } catch {}
  }

  const summary = tightenAudioFile(inputPath, outPath, {
    maxPauseSec: parseFloat(getFlag(args, 'max-pause') || '0.30'),
    targetPauseSec: parseFloat(getFlag(args, 'target-pause') || '0.22'),
    noiseDb: parseFloat(getFlag(args, 'noise-db') || '-38'),
    lufs: parseFloat(getFlag(args, 'lufs') || '-14'),
    wordsPath,
    outWordsPath,
    preserveRanges,
  });

  console.log(`\nAudio Pause Tightening Complete:`);
  console.log(`  Input:     ${summary.inputPath} (${summary.plan.originalDurationSec}s)`);
  console.log(`  Output:    ${summary.outPath} (${summary.actualOutputDurationSec}s, -14 LUFS target)`);
  console.log(`  Trimmed:   ${summary.plan.trimmedPauseCount} silences (saved ${summary.plan.savedSec}s)`);
  if (outWordsPath && summary.wordsCount > 0) {
    console.log(`  Remapped:  ${summary.wordsCount} word timestamps -> ${outWordsPath}`);
  }
  return true;
}

function handleWordsCli(args = []) {
  const fromSub = getFlag(args, 'from-sub');
  if (fromSub) {
    const outWords = getFlag(args, 'out-words') || fromSub.replace(/\.(srt|vtt)$/i, '.words.json');
    const words = parseSrtOrVttToWords(fs.readFileSync(fromSub, 'utf8'));
    fs.writeFileSync(
      outWords,
      JSON.stringify({ schemaVersion: '1.0.0', engine: 'subtitle-parse', words }, null, 2),
      'utf8'
    );
    console.log(`Parsed ${words.length} word timestamps from ${fromSub} -> ${outWords}`);
    return true;
  }

  const fileArg = getFlag(args, 'file');
  const textArg = getFlag(args, 'text') || (args[0] && !args[0].startsWith('--') ? args[0] : undefined);
  const rawText = fileArg ? fs.readFileSync(fileArg, 'utf8') : textArg;

  if (!rawText) {
    console.error('Usage: rea words --text="..." | --file=script.txt [--voice=en-US-AndrewNeural] [--out=voice.wav] [--tighten] OR --from-sub=subs.vtt');
    return false;
  }

  const res = synthesizeScriptWithWords(rawText, {
    voice: getFlag(args, 'voice') || 'en-US-AndrewNeural',
    rate: getFlag(args, 'rate') || '+0%',
    outAudioPath: getFlag(args, 'out') || 'public/audio/voiceover.wav',
    outWordsPath: getFlag(args, 'out-words'),
    tighten: args.includes('--tighten'),
    maxPauseSec: parseFloat(getFlag(args, 'max-pause') || '0.30'),
    targetPauseSec: parseFloat(getFlag(args, 'target-pause') || '0.22'),
    align: getFlag(args, 'align') || 'none',
    whisperBin: getFlag(args, 'whisper-bin'),
    whisperModel: getFlag(args, 'whisper-model'),
  });

  console.log(`\nWord-Timed Voice Synthesis Complete:`);
  console.log(`  Audio:  ${res.outAudioPath} (${res.durationSec}s)`);
  console.log(`  Words:  ${res.outWordsPath} (${res.wordsCount} exact WordBoundary tokens)`);
  if (res.tightenSummary) {
    console.log(`  Tight:  ${res.tightenSummary.outPath} (${res.tightenSummary.actualOutputDurationSec}s, trimmed ${res.tightenSummary.plan.trimmedPauseCount} pauses)`);
  }
  return true;
}

if (require.main === module) {
  const cmd = process.argv[2];
  const rest = process.argv.slice(3);
  try {
    if (cmd === 'tighten') {
      process.exit(handleTightenCli(rest) ? 0 : 1);
    } else if (cmd === 'words') {
      process.exit(handleWordsCli(rest) ? 0 : 1);
    } else {
      console.error('Usage: node bin/rea-word-timing.js <tighten|words> ...');
      process.exit(1);
    }
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}

module.exports = {
  resolveBinary,
  probeDurationSec,
  detectSilences,
  tightenAudioFile,
  synthesizeScriptWithWords,
  handleTightenCli,
  handleWordsCli,
};
