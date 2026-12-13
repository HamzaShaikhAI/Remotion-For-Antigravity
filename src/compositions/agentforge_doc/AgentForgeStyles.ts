// Non-AI-slop Editorial & Studio Blueprint Design System for AgentForge Documentary
// Deliberate tactile & high-contrast palettes shifting cleanly across all 10 chapters

export interface AFTheme {
  bg: string;
  bgPattern: string;
  card: string;
  cardBorder: string;
  text: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  codeBg: string;
  isLight: boolean;
}

export const AF_THEMES: Record<string, AFTheme> = {
  charcoal_vermilion: {
    bg: '#141519',
    bgPattern: 'rgba(225, 29, 72, 0.06)',
    card: '#1D1F26',
    cardBorder: '#333845',
    text: '#F8FAFC',
    textMuted: '#94A3B8',
    accent: '#E11D48',
    accentSoft: 'rgba(225, 29, 72, 0.16)',
    codeBg: '#0D0E12',
    isLight: false,
  },
  blueprint_navy: {
    bg: '#0C1829',
    bgPattern: 'rgba(56, 189, 248, 0.07)',
    card: '#122238',
    cardBorder: '#233F63',
    text: '#F0F9FF',
    textMuted: '#93C5FD',
    accent: '#38BDF8',
    accentSoft: 'rgba(56, 189, 248, 0.16)',
    codeBg: '#07101C',
    isLight: false,
  },
  obsidian_emerald: {
    bg: '#081310',
    bgPattern: 'rgba(16, 185, 129, 0.07)',
    card: '#0F221C',
    cardBorder: '#1E4639',
    text: '#ECFDF5',
    textMuted: '#6EE7B7',
    accent: '#10B981',
    accentSoft: 'rgba(16, 185, 129, 0.16)',
    codeBg: '#050D0B',
    isLight: false,
  },
  amber_kraft: {
    bg: '#1B1612',
    bgPattern: 'rgba(245, 158, 11, 0.07)',
    card: '#27201A',
    cardBorder: '#4A3B2D',
    text: '#FFFBEB',
    textMuted: '#FCD34D',
    accent: '#F59E0B',
    accentSoft: 'rgba(245, 158, 11, 0.16)',
    codeBg: '#120E0B',
    isLight: false,
  },
  charcoal_slate: {
    bg: '#121318',
    bgPattern: 'rgba(148, 163, 184, 0.06)',
    card: '#1A1C23',
    cardBorder: '#2E323E',
    text: '#F8FAFC',
    textMuted: '#94A3B8',
    accent: '#60A5FA',
    accentSoft: 'rgba(96, 165, 250, 0.16)',
    codeBg: '#0A0B0E',
    isLight: false,
  },
  editorial_parchment: {
    bg: '#F4F1EA',
    bgPattern: 'rgba(15, 23, 42, 0.05)',
    card: '#FFFDF9',
    cardBorder: '#D6D0C4',
    text: '#18181B',
    textMuted: '#52525B',
    accent: '#0F766E',
    accentSoft: 'rgba(15, 118, 110, 0.12)',
    codeBg: '#18181B',
    isLight: true,
  },
};

export const editorialShadow = '0 22px 44px -10px rgba(0, 0, 0, 0.45), 0 4px 12px rgba(0, 0, 0, 0.25)';
export const crispLightShadow = '0 20px 40px -12px rgba(24, 24, 27, 0.18), 0 4px 10px rgba(24, 24, 27, 0.08)';
export const stampShadow = '0 8px 18px rgba(0, 0, 0, 0.35)';
