export interface SprintDocShot {
  id: number;
  act: number;
  actId: string;
  actTitle: string;
  title: string;
  visualType: 'video-hero' | 'split-proof' | 'metric-board' | 'architecture-flow' | 'outro-cta';
  clip?: string;
  image?: string;
  codeBadge?: string;
  hudLabel: string;
  calloutTitle: string;
  calloutSub: string;
  metrics?: Array<{ label: string; value: string; delta?: string; color?: string }>;
  steps?: string[];
  narration: string;
  audioFile: string;
  audioDurationSec: number;
  voiceFrames: number;
  preRollFrames: number;
  postRollFrames: number;
  durationFrames: number;
  globalStartFrame: number;
  globalEndFrame: number;
  actStartFrame: number;
  actEndFrame: number;
}

export interface SprintDocActSummary {
  act: number;
  actId: string;
  actTitle: string;
  durationFrames: number;
  durationSec: number;
}

export interface SprintDocTimeline {
  videoId: string;
  brandTag: string;
  repoSlug: string;
  siteUrl: string;
  fps: number;
  width: number;
  height: number;
  totalFrames: number;
  totalSeconds: number;
  musicTrack: string;
  themes: Record<number, {
    bg: string;
    grid: string;
    cardBg: string;
    cardBorder: string;
    accent: string;
    accentAlt: string;
  }>;
  acts: SprintDocActSummary[];
  shots: SprintDocShot[];
}
