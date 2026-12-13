/**
 * Deterministic Word-Timing, Cue-Anchor & Debounced SFX Engine
 * Browser/Remotion + Node safe (zero fs/child_process imports).
 */

const SFX_ROLE_TAKES = {
  reveal: [
    'sfx/library/paper_slide.wav',
    'sfx/library/whoosh_subtle.wav',
    'sfx/library/slide_in_card.wav',
  ],
  slam: [
    'sfx/library/impact_thud.wav',
    'sfx/library/kick_thud.wav',
    'sfx/library/stamp_press.wav',
  ],
  pop: [
    'sfx/library/ui_card_pop.wav',
    'sfx/library/ui_soft_tap.wav',
    'sfx/library/cork_pop.wav',
  ],
  tick: [
    'sfx/library/ui_keystroke_tick.wav',
    'sfx/library/ui_counter_tick.wav',
    'sfx/library/typewriter_keystroke.wav',
  ],
  swipe: [
    'sfx/library/ui_swipe_click.wav',
    'sfx/library/whoosh_fast.wav',
    'sfx/library/paper_slide.wav',
  ],
  stamp: [
    'sfx/library/stamp_press.wav',
    'sfx/library/sticker_place.wav',
    'sfx/library/paper_tear.wav',
  ],
  switch: [
    'sfx/library/ui_toggle_switch.wav',
    'sfx/library/ui_tab_switch.wav',
    'sfx/library/ui_menu_select.wav',
  ],
  success: [
    'sfx/library/ui_modal_open.wav',
    'sfx/library/glass_shimmer_chime.wav',
    'sfx/library/chime_celesta_accent.wav',
  ],
  drop: [
    'sfx/library/sub_bass_drop.wav',
    'sfx/library/impact_bass_drop.wav',
  ],
};

function normalizeToken(token) {
  return String(token || '')
    .toLowerCase()
    .replace(/^[^a-z0-9']+|[^a-z0-9']+$/gi, '')
    .replace(/'/g, '');
}

function parseTimestampToSec(ts) {
  const clean = String(ts || '').trim().replace(',', '.');
  const parts = clean.split(':');
  if (parts.length === 3) {
    return parseFloat(parts[0]) * 3600 + parseFloat(parts[1]) * 60 + parseFloat(parts[2]);
  }
  if (parts.length === 2) {
    return parseFloat(parts[0]) * 60 + parseFloat(parts[1]);
  }
  return parseFloat(clean) || 0;
}

function splitCaptionToWords(text, startSec, endSec) {
  const tokens = String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length === 0) return [];
  const totalDur = Math.max(0.06, endSec - startSec);
  const totalChars = tokens.reduce((acc, t) => acc + Math.max(1, t.length), 0);
  let cursor = startSec;
  return tokens.map((word, idx) => {
    const share = Math.max(1, word.length) / totalChars;
    const dur = totalDur * share;
    const wStart = Number(cursor.toFixed(3));
    const wEnd = idx === tokens.length - 1 ? Number(endSec.toFixed(3)) : Number((cursor + dur).toFixed(3));
    cursor += dur;
    return { word, start: wStart, end: Math.max(wStart + 0.04, wEnd) };
  });
}

function parseSrtOrVttToWords(text) {
  const lines = String(text || '').replace(/\r\n/g, '\n').split('\n');
  const words = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    const match = line.match(
      /(\d{1,2}:?\d{2}:\d{2}[.,]\d{3})\s+-->\s+(\d{1,2}:?\d{2}:\d{2}[.,]\d{3})/
    );
    if (match) {
      const startSec = parseTimestampToSec(match[1]);
      const endSec = parseTimestampToSec(match[2]);
      const body = [];
      i++;
      while (i < lines.length && lines[i].trim() !== '') {
        body.push(lines[i].trim());
        i++;
      }
      const chunk = body.join(' ').trim();
      if (chunk) {
        words.push(...splitCaptionToWords(chunk, startSec, endSec));
      }
    }
    i++;
  }
  return words;
}

/**
 * Finds the start/end timestamp (in seconds) of a spoken phrase inside word timings.
 */
function findCueSec(words, phrase, options = {}) {
  const { afterSec = 0, edge = 'start', fuzzy = true } = options;
  if (!Array.isArray(words) || words.length === 0) {
    throw new Error(`Cannot locate cue "${phrase}": words array is empty.`);
  }
  const needle = String(phrase || '')
    .trim()
    .split(/\s+/)
    .map(normalizeToken)
    .filter(Boolean);

  if (needle.length === 0) {
    throw new Error('Cue phrase cannot be empty.');
  }

  const hay = words.map((w) => ({
    ...w,
    norm: normalizeToken(w.word),
  }));

  const minTime = Math.max(0, afterSec - 0.04);

  for (let i = 0; i <= hay.length - needle.length; i++) {
    if (hay[i].start < minTime) continue;
    let allMatch = true;
    for (let j = 0; j < needle.length; j++) {
      const hw = hay[i + j].norm;
      const nw = needle[j];
      const exact = hw === nw;
      const prefix = fuzzy && (hw.startsWith(nw) || nw.startsWith(hw)) && Math.min(hw.length, nw.length) >= 3;
      if (!exact && !prefix) {
        allMatch = false;
        break;
      }
    }
    if (allMatch) {
      const first = hay[i];
      const last = hay[i + needle.length - 1];
      return edge === 'end' ? Number(last.end.toFixed(3)) : Number(first.start.toFixed(3));
    }
  }

  const nearby = hay
    .filter((w) => w.start >= minTime)
    .slice(0, 12)
    .map((w) => `${w.word}@${w.start.toFixed(2)}s`)
    .join(' ');
  throw new Error(
    `Cue phrase "${phrase}" not found after ${afterSec.toFixed(2)}s. Next tokens: [${nearby}]`
  );
}

/**
 * Compute kept speech segments & compressed silence pauses, then remap all word timestamps.
 */
function buildTightenedTimelinePlan(totalDurationSec, detectedSilences = [], options = {}) {
  const {
    maxPauseSec = 0.30,
    targetPauseSec = 0.22,
    preserveRanges = [],
  } = options;

  const trimmedSilences = detectedSilences
    .filter((s) => {
      const dur = s.end - s.start;
      if (dur <= maxPauseSec) return false;
      // Preserve intentional breaks overlapping preserveRanges
      const overlapsPreserve = preserveRanges.some(
        (p) => Math.max(s.start, p.start) < Math.min(s.end, p.end)
      );
      return !overlapsPreserve && !s.preserve;
    })
    .sort((a, b) => a.start - b.start);

  const speechSegments = [];
  let cursor = 0;
  for (const sil of trimmedSilences) {
    const keepBeforeEnd = Math.min(totalDurationSec, sil.start + targetPauseSec * 0.5);
    if (keepBeforeEnd > cursor + 0.02) {
      speechSegments.push({ srcStart: cursor, srcEnd: keepBeforeEnd, kind: 'speech' });
    }
    const resumeAt = Math.max(keepBeforeEnd, sil.end - targetPauseSec * 0.5);
    cursor = resumeAt;
  }
  if (totalDurationSec > cursor + 0.02) {
    speechSegments.push({ srcStart: cursor, srcEnd: totalDurationSec, kind: 'speech' });
  }

  // Fallback if zero silences trimmed
  if (speechSegments.length === 0) {
    speechSegments.push({ srcStart: 0, srcEnd: totalDurationSec, kind: 'speech' });
  }

  // Assign output start/end
  let outCursor = 0;
  const planSegments = speechSegments.map((seg) => {
    const dur = Math.max(0.02, seg.srcEnd - seg.srcStart);
    const item = {
      srcStart: Number(seg.srcStart.toFixed(4)),
      srcEnd: Number(seg.srcEnd.toFixed(4)),
      outStart: Number(outCursor.toFixed(4)),
      outEnd: Number((outCursor + dur).toFixed(4)),
    };
    outCursor += dur;
    return item;
  });

  return {
    originalDurationSec: Number(totalDurationSec.toFixed(3)),
    tightenedDurationSec: Number(outCursor.toFixed(3)),
    savedSec: Number((totalDurationSec - outCursor).toFixed(3)),
    trimmedPauseCount: trimmedSilences.length,
    segments: planSegments,
  };
}

function mapTimeThroughPlan(srcTimeSec, planSegments) {
  if (!Array.isArray(planSegments) || planSegments.length === 0) return srcTimeSec;
  for (let i = 0; i < planSegments.length; i++) {
    const s = planSegments[i];
    if (srcTimeSec <= s.srcEnd + 0.001 || i === planSegments.length - 1) {
      const clamped = Math.max(s.srcStart, Math.min(s.srcEnd, srcTimeSec));
      return Number((s.outStart + (clamped - s.srcStart)).toFixed(3));
    }
  }
  return srcTimeSec;
}

function remapWordsThroughPlan(words, planSegments) {
  return (words || []).map((w) => {
    const newStart = mapTimeThroughPlan(w.start, planSegments);
    const rawDur = Math.max(0.04, w.end - w.start);
    const mappedEnd = mapTimeThroughPlan(w.end, planSegments);
    const newEnd = mappedEnd > newStart + 0.02 ? mappedEnd : Number((newStart + rawDur).toFixed(3));
    return {
      ...w,
      start: newStart,
      end: newEnd,
    };
  });
}

/**
 * Debounces SFX triggers by >= minGapSec and rotates through non-repetitive library takes.
 */
const PERCUSSIVE_SFX_ROLES = new Set(['slam', 'pop', 'stamp', 'drop']);

function scheduleDebouncedSfx(rawCues = [], options = {}) {
  const {
    fps = 30,
    minGapSec = 0.35,
    defaultVolume = 0.32,
    bypassDebounceRoles = ['tick'],
    sfxPeakLagFrames = 1,
  } = options;

  const sorted = [...rawCues]
    .map((c, idx) => ({
      ...c,
      sec: typeof c.sec === 'number' ? c.sec : Number(((c.frame || 0) / fps).toFixed(3)),
      _idx: idx,
    }))
    .sort((a, b) => a.sec - b.sec || a._idx - b._idx);

  const roleCounters = {};
  let lastNonBypassSec = -999;
  const scheduled = [];

  for (const cue of sorted) {
    const role = cue.role || 'reveal';
    const bypass = bypassDebounceRoles.includes(role) && cue.allowRapid === true;
    if (!bypass && cue.sec - lastNonBypassSec < minGapSec) {
      continue;
    }

    const takes = SFX_ROLE_TAKES[role] || SFX_ROLE_TAKES.reveal;
    const count = roleCounters[role] || 0;
    roleCounters[role] = count + 1;
    const asset = cue.asset || takes[count % takes.length];

    if (!bypass) {
      lastNonBypassSec = cue.sec;
    }

    const baseFrame = Math.max(0, Math.round(cue.sec * fps));
    const lagOffset =
      typeof cue.peakLagFrames === 'number'
        ? cue.peakLagFrames
        : PERCUSSIVE_SFX_ROLES.has(role)
        ? sfxPeakLagFrames
        : 0;
    const syncedFrame = Math.max(0, baseFrame + lagOffset);

    scheduled.push({
      id: cue.id || `sfx_${scheduled.length + 1}`,
      role,
      asset,
      sec: Number((syncedFrame / fps).toFixed(3)),
      frame: syncedFrame,
      volume: typeof cue.volume === 'number' ? cue.volume : role === 'tick' ? 0.16 : defaultVolume,
      label: cue.label || role,
    });
  }

  return scheduled;
}

/**
 * Compiles high-level declarative shots anchored to spoken phrases (`at` / `atEnd`) into exact frame slices.
 */
function resolveShotTimeline(shotsSpec = [], words = [], options = {}) {
  const {
    fps = 30,
    totalDurationSec,
    sfxDebounceSec = 0.35,
    sfxPeakLagFrames = 1,
  } = options;

  if (!Array.isArray(shotsSpec) || shotsSpec.length === 0) {
    return { fps, totalFrames: 0, totalDurationSec: 0, shots: [], sfx: [] };
  }

  let cursorSec = 0;
  const resolvedStarts = shotsSpec.map((shot, idx) => {
    let startSec = 0;
    if (typeof shot.startSec === 'number') {
      startSec = shot.startSec;
    } else if (idx === 0 && !shot.at && !shot.atEnd) {
      startSec = 0;
    } else if (shot.at) {
      const leadSec = typeof shot.leadSec === 'number' ? shot.leadSec : 0.08;
      const cueSec = findCueSec(words, shot.at, { afterSec: shot.afterSec ?? cursorSec, edge: 'start' });
      startSec = Math.max(idx === 0 ? 0 : cursorSec, cueSec - leadSec);
    } else if (shot.atEnd) {
      const cueSec = findCueSec(words, shot.atEnd, { afterSec: shot.afterSec ?? cursorSec, edge: 'end' });
      startSec = Math.max(idx === 0 ? 0 : cursorSec, cueSec);
    } else {
      startSec = cursorSec;
    }

    if (idx === 0 && !shot.preserveLeadSilence && typeof shot.startSec !== 'number') {
      startSec = 0;
    }

    cursorSec = Math.max(cursorSec + (idx === 0 ? 0 : 0.25), startSec);
    return Number(startSec.toFixed(3));
  });

  const lastWordEnd = words && words.length > 0 ? words[words.length - 1].end + 0.35 : 0;
  const inferredEndSec = Math.max(
    totalDurationSec || 0,
    lastWordEnd,
    resolvedStarts[resolvedStarts.length - 1] + (shotsSpec[shotsSpec.length - 1].durationSec || 3.0)
  );

  const rawSfxCues = [];

  const resolvedShots = shotsSpec.map((shot, idx) => {
    const startSec = resolvedStarts[idx];
    const nextStartSec =
      idx < shotsSpec.length - 1
        ? resolvedStarts[idx + 1]
        : typeof shot.durationSec === 'number'
        ? startSec + shot.durationSec
        : inferredEndSec;
    const endSec = Math.max(startSec + 0.35, nextStartSec);
    const fromFrame = Math.round(startSec * fps);
    const endFrame = Math.round(endSec * fps);
    const durationInFrames = Math.max(Math.round(fps * 0.35), endFrame - fromFrame);

    // Resolve internal cue phrases into local frames relative to this shot
    const resolvedCues = {};
    if (shot.cues && typeof shot.cues === 'object' && words && words.length > 0) {
      for (const [key, phraseOrObj] of Object.entries(shot.cues)) {
        if (typeof phraseOrObj === 'string') {
          try {
            const cueSec = findCueSec(words, phraseOrObj, { afterSec: Math.max(0, startSec - 0.1) });
            const localFrame = Math.max(0, Math.min(durationInFrames - 6, Math.round((cueSec - startSec) * fps)));
            resolvedCues[key] = localFrame;
          } catch {
            resolvedCues[key] = Math.round(durationInFrames * 0.35);
          }
        } else if (typeof phraseOrObj === 'number') {
          resolvedCues[key] = phraseOrObj;
        }
      }
    }

    if (shot.sfxRole !== false) {
      rawSfxCues.push({
        id: `${shot.id || 'shot_' + idx}_entry`,
        sec: startSec,
        role: shot.sfxRole || (idx === 0 ? 'slam' : 'reveal'),
        label: `Shot ${idx + 1} (${shot.kind})`,
      });
    }

    if (Array.isArray(shot.extraSfx)) {
      for (const extra of shot.extraSfx) {
        let extraSec = startSec + (extra.offsetSec || 0);
        if (extra.at && words && words.length > 0) {
          try {
            extraSec = findCueSec(words, extra.at, { afterSec: Math.max(0, startSec - 0.1) });
          } catch {
            // Keep offsetSec fallback if cue phrase absent
          }
        }
        rawSfxCues.push({
          id: `${shot.id || 'shot_' + idx}_${extra.role || 'pop'}_${rawSfxCues.length}`,
          sec: extraSec,
          role: extra.role || 'pop',
          volume: extra.volume,
          allowRapid: extra.allowRapid,
          label: extra.at || extra.role || 'cue',
        });
      }
    }

    return {
      ...shot,
      index: idx,
      startSec,
      endSec: Number(endSec.toFixed(3)),
      fromFrame,
      durationInFrames,
      resolvedCues,
    };
  });

  const lastShot = resolvedShots[resolvedShots.length - 1];
  const totalFrames = lastShot.fromFrame + lastShot.durationInFrames;
  const sfx = scheduleDebouncedSfx(rawSfxCues, {
    fps,
    minGapSec: sfxDebounceSec,
    sfxPeakLagFrames,
  });

  return {
    fps,
    totalFrames,
    totalDurationSec: Number((totalFrames / fps).toFixed(3)),
    shots: resolvedShots,
    sfx,
  };
}

module.exports = {
  SFX_ROLE_TAKES,
  normalizeToken,
  parseTimestampToSec,
  parseSrtOrVttToWords,
  findCueSec,
  buildTightenedTimelinePlan,
  mapTimeThroughPlan,
  remapWordsThroughPlan,
  scheduleDebouncedSfx,
  resolveShotTimeline,
};
