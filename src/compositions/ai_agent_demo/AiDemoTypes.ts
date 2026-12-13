export interface AiDemoShot {
  id: number;
  act: number;
  actId: string;
  actTitle: string;
  title: string;
  visualType: string;
  clip?: string;
  clipStart?: number;
  image?: string;
  codeBadge?: string;
  hudLabel?: string;
  calloutTitle?: string;
  calloutSub?: string;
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

export interface AiDemoActSummary {
  act: number;
  actId: string;
  actTitle: string;
  durationFrames: number;
  durationSec: number;
}

export interface AiDemoTimeline {
  fps: number;
  width: number;
  height: number;
  totalFrames: number;
  totalSeconds: number;
  acts: AiDemoActSummary[];
  shots: AiDemoShot[];
}

export interface ActTheme {
  bg: string;
  gridColor: string;
  cardBg: string;
  cardBorder: string;
  accent: string;
  accentSecondary: string;
  text: string;
  muted: string;
}

export const ACT_THEMES: Record<number, ActTheme> = {
  1: {
    bg: '#060B16',
    gridColor: 'rgba(56, 189, 248, 0.08)',
    cardBg: '#0D1526',
    cardBorder: '#1E3A5F',
    accent: '#38BDF8',
    accentSecondary: '#FACC15',
    text: '#F8FAFC',
    muted: '#94A3B8',
  },
  2: {
    bg: '#061210',
    gridColor: 'rgba(16, 185, 129, 0.08)',
    cardBg: '#0B1D19',
    cardBorder: '#164E3F',
    accent: '#10B981',
    accentSecondary: '#38BDF8',
    text: '#ECFDF5',
    muted: '#94A3B8',
  },
  3: {
    bg: '#0A0D18',
    gridColor: 'rgba(139, 92, 246, 0.08)',
    cardBg: '#12172A',
    cardBorder: '#312E81',
    accent: '#A78BFA',
    accentSecondary: '#34D399',
    text: '#F8FAFC',
    muted: '#A1A1AA',
  },
  4: {
    bg: '#130D09',
    gridColor: 'rgba(245, 158, 11, 0.08)',
    cardBg: '#1C140E',
    cardBorder: '#523415',
    accent: '#F59E0B',
    accentSecondary: '#38BDF8',
    text: '#FFFBEB',
    muted: '#A8A29E',
  },
  5: {
    bg: '#14090D',
    gridColor: 'rgba(239, 68, 68, 0.08)',
    cardBg: '#1D0F14',
    cardBorder: '#5E1B28',
    accent: '#EF4444',
    accentSecondary: '#10B981',
    text: '#FFF1F2',
    muted: '#94A3B8',
  },
  6: {
    bg: '#07111C',
    gridColor: 'rgba(56, 189, 248, 0.09)',
    cardBg: '#0E1C2E',
    cardBorder: '#1E4068',
    accent: '#38BDF8',
    accentSecondary: '#10B981',
    text: '#F8FAFC',
    muted: '#CBD5E1',
  },
};
