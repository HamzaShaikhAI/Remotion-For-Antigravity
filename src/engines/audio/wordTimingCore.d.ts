export type SfxCueRole =
  | 'reveal'
  | 'slam'
  | 'pop'
  | 'tick'
  | 'swipe'
  | 'stamp'
  | 'switch'
  | 'success'
  | 'drop';

export interface WordTiming {
  word: string;
  start: number;
  end: number;
}

export interface SilenceInterval {
  start: number;
  end: number;
  preserve?: boolean;
}

export interface TimelinePlanSegment {
  srcStart: number;
  srcEnd: number;
  outStart: number;
  outEnd: number;
}

export interface TightenedTimelinePlan {
  originalDurationSec: number;
  tightenedDurationSec: number;
  savedSec: number;
  trimmedPauseCount: number;
  segments: TimelinePlanSegment[];
}

export interface RawSfxCue {
  id?: string;
  sec?: number;
  frame?: number;
  role?: SfxCueRole;
  asset?: string;
  volume?: number;
  allowRapid?: boolean;
  peakLagFrames?: number;
  label?: string;
}

export interface ScheduledSfxCue {
  id: string;
  role: SfxCueRole;
  asset: string;
  sec: number;
  frame: number;
  volume: number;
  label: string;
}

export interface DeclarativeShotSpec {
  id: string;
  kind: string;
  at?: string;
  atEnd?: string;
  afterSec?: number;
  startSec?: number;
  durationSec?: number;
  leadSec?: number;
  preserveLeadSilence?: boolean;
  sfxRole?: SfxCueRole | false;
  cues?: Record<string, string | number>;
  extraSfx?: Array<{
    at?: string;
    offsetSec?: number;
    role?: SfxCueRole;
    volume?: number;
    allowRapid?: boolean;
  }>;
  props: Record<string, unknown>;
}

export interface ResolvedShotSpec extends DeclarativeShotSpec {
  index: number;
  startSec: number;
  endSec: number;
  fromFrame: number;
  durationInFrames: number;
  resolvedCues: Record<string, number>;
}

export interface CompiledShotTimeline {
  fps: number;
  totalFrames: number;
  totalDurationSec: number;
  shots: ResolvedShotSpec[];
  sfx: ScheduledSfxCue[];
}

export const SFX_ROLE_TAKES: Record<SfxCueRole, string[]>;
export function normalizeToken(token: string): string;
export function parseTimestampToSec(ts: string): number;
export function parseSrtOrVttToWords(text: string): WordTiming[];
export function findCueSec(
  words: WordTiming[],
  phrase: string,
  options?: { afterSec?: number; edge?: 'start' | 'end'; fuzzy?: boolean }
): number;
export function buildTightenedTimelinePlan(
  totalDurationSec: number,
  detectedSilences?: SilenceInterval[],
  options?: {
    maxPauseSec?: number;
    targetPauseSec?: number;
    preserveRanges?: Array<{ start: number; end: number }>;
  }
): TightenedTimelinePlan;
export function mapTimeThroughPlan(srcTimeSec: number, planSegments: TimelinePlanSegment[]): number;
export function remapWordsThroughPlan(
  words: WordTiming[],
  planSegments: TimelinePlanSegment[]
): WordTiming[];
export function scheduleDebouncedSfx(
  rawCues: RawSfxCue[],
  options?: {
    fps?: number;
    minGapSec?: number;
    defaultVolume?: number;
    bypassDebounceRoles?: SfxCueRole[];
  }
): ScheduledSfxCue[];
export function resolveShotTimeline(
  shotsSpec: DeclarativeShotSpec[],
  words: WordTiming[],
  options?: { fps?: number; totalDurationSec?: number; sfxDebounceSec?: number }
): CompiledShotTimeline;
