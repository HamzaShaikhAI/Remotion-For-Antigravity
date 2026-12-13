// Master Developer Design Tokens for REA Master Documentary
// Authentic engineering aesthetics — Zero muddy AI gradients, 100% precision typography

export interface ThemeColors {
  bg: string;
  cardBg: string;
  borderColor: string;
  accent: string;
  accentSoft: string;
  titleColor: string;
  textColor: string;
  badgeBg: string;
  badgeText: string;
  codeBg: string;
  gridLine: string;
}

export const MASTER_THEMES: Record<string, ThemeColors> = {
  obsidian_cyan: {
    bg: '#080C15',
    cardBg: 'rgba(15, 23, 42, 0.88)',
    borderColor: 'rgba(56, 189, 248, 0.35)',
    accent: '#38BDF8',
    accentSoft: 'rgba(56, 189, 248, 0.15)',
    titleColor: '#F8FAFC',
    textColor: '#94A3B8',
    badgeBg: 'rgba(56, 189, 248, 0.18)',
    badgeText: '#38BDF8',
    codeBg: '#050811',
    gridLine: 'rgba(56, 189, 248, 0.06)',
  },
  crimson_hazard: {
    bg: '#0F090B',
    cardBg: 'rgba(28, 15, 19, 0.90)',
    borderColor: 'rgba(239, 68, 68, 0.40)',
    accent: '#EF4444',
    accentSoft: 'rgba(239, 68, 68, 0.15)',
    titleColor: '#FEE2E2',
    textColor: '#FCA5A5',
    badgeBg: 'rgba(239, 68, 68, 0.20)',
    badgeText: '#F87171',
    codeBg: '#16090D',
    gridLine: 'rgba(239, 68, 68, 0.08)',
  },
  amber_warning: {
    bg: '#0D0B07',
    cardBg: 'rgba(28, 22, 12, 0.90)',
    borderColor: 'rgba(245, 158, 11, 0.40)',
    accent: '#F59E0B',
    accentSoft: 'rgba(245, 158, 11, 0.15)',
    titleColor: '#FEF3C7',
    textColor: '#FCD34D',
    badgeBg: 'rgba(245, 158, 11, 0.20)',
    badgeText: '#FBBF24',
    codeBg: '#171108',
    gridLine: 'rgba(245, 158, 11, 0.08)',
  },
  terminal_emerald: {
    bg: '#060E0B',
    cardBg: 'rgba(6, 28, 20, 0.90)',
    borderColor: 'rgba(16, 185, 129, 0.40)',
    accent: '#10B981',
    accentSoft: 'rgba(16, 185, 129, 0.15)',
    titleColor: '#D1FAE5',
    textColor: '#6EE7B7',
    badgeBg: 'rgba(16, 185, 129, 0.20)',
    badgeText: '#34D399',
    codeBg: '#04130C',
    gridLine: 'rgba(16, 185, 129, 0.08)',
  },
  blueprint_blue: {
    bg: '#061021',
    cardBg: 'rgba(11, 27, 54, 0.90)',
    borderColor: 'rgba(96, 165, 250, 0.38)',
    accent: '#60A5FA',
    accentSoft: 'rgba(96, 165, 250, 0.15)',
    titleColor: '#EFF6FF',
    textColor: '#BFDBFE',
    badgeBg: 'rgba(96, 165, 250, 0.20)',
    badgeText: '#93C5FD',
    codeBg: '#050D1C',
    gridLine: 'rgba(96, 165, 250, 0.07)',
  },
  meta_purple: {
    bg: '#0D091A',
    cardBg: 'rgba(25, 16, 45, 0.90)',
    borderColor: 'rgba(168, 85, 247, 0.40)',
    accent: '#A855F7',
    accentSoft: 'rgba(168, 85, 247, 0.15)',
    titleColor: '#FAF5FF',
    textColor: '#D8B4FE',
    badgeBg: 'rgba(168, 85, 247, 0.20)',
    badgeText: '#C084FC',
    codeBg: '#120924',
    gridLine: 'rgba(168, 85, 247, 0.08)',
  },
};

export const masterCardShadow = '0 20px 45px -10px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.06)';
export const masterGlowShadow = (color: string) => `0 0 40px ${color}33, 0 16px 36px -8px rgba(0, 0, 0, 0.8)`;
