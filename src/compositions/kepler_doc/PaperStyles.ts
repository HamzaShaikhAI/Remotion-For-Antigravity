import React from 'react';

export interface ThemeColors {
  bg: string;
  card: string;
  border: string;
  text: string;
  textMuted: string;
  accent: string;
  accentBg: string;
}

export const PAPER_THEMES: Record<string, ThemeColors> = {
  charcoal_terracotta: {
    bg: '#1C1917',
    card: '#FAF5EE',
    border: '#E2D9CC',
    text: '#1C1917',
    textMuted: '#57534E',
    accent: '#EF4444',
    accentBg: '#FEE2E2',
  },
  blueprint_blue: {
    bg: '#0F172A',
    card: '#F8FAFC',
    border: '#CBD5E1',
    text: '#0F172A',
    textMuted: '#475569',
    accent: '#0284C7',
    accentBg: '#E0F2FE',
  },
  warm_parchment: {
    bg: '#292524',
    card: '#FFFDF9',
    border: '#E7DFD5',
    text: '#292524',
    textMuted: '#78716C',
    accent: '#D97706',
    accentBg: '#FEF3C7',
  },
  charcoal_slate: {
    bg: '#18181B',
    card: '#F4F4F5',
    border: '#D4D4D8',
    text: '#18181B',
    textMuted: '#52525B',
    accent: '#6366F1',
    accentBg: '#EEF2FF',
  },
  blood_paper: {
    bg: '#20080B',
    card: '#FFF1F2',
    border: '#FECDD3',
    text: '#881337',
    textMuted: '#9F1239',
    accent: '#E11D48',
    accentBg: '#FFE4E6',
  },
  terracotta_craft: {
    bg: '#2D1B13',
    card: '#FFF7ED',
    border: '#FED7AA',
    text: '#7C2D12',
    textMuted: '#9A3412',
    accent: '#EA580C',
    accentBg: '#FFEDD5',
  },
  sage_green: {
    bg: '#142316',
    card: '#F0FDF4',
    border: '#BBF7D0',
    text: '#14532D',
    textMuted: '#166534',
    accent: '#16A34A',
    accentBg: '#DCFCE7',
  },
  dark_kraft: {
    bg: '#261C14',
    card: '#FEFCE8',
    border: '#FEF08A',
    text: '#713F12',
    textMuted: '#854D0E',
    accent: '#CA8A04',
    accentBg: '#FEF9C3',
  },
};

export const paperShadow = '0 20px 35px rgba(0,0,0,0.38), 0 5px 12px rgba(0,0,0,0.22)';
export const smallPaperShadow = '0 8px 16px rgba(0,0,0,0.28), 0 2px 4px rgba(0,0,0,0.18)';
