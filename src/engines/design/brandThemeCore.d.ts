export type BrandPresetId = 'editorialCream' | 'darkObsidian' | 'swissBlueprint' | 'cyberNight';

export interface BrandPaletteInput {
  bg: string;
  surface: string;
  ink: string;
  inkMuted: string;
  accent: string;
  accentSecondary: string;
  success: string;
  danger: string;
  warn: string;
  terminalBg: string;
  terminalInk: string;
}

export interface BrandTypographyConfig {
  headingFont: string;
  bodyFont: string;
  monoFont: string;
  headingWeight: number;
  bodyWeight: number;
}

export interface BrandRadiiConfig {
  card: number;
  pill: number;
  window: number;
}

export interface BrandMotionPolicy {
  landedTitlesHoldStill: boolean;
  maxStaticSec: number;
  settleOverlapPct: number;
  sfxDebounceSec: number;
  allowAmbientDrift: boolean;
  ambientDriftScale: number;
}

export interface BrandDesignConfig {
  schemaVersion?: string;
  brandName?: string;
  preset?: BrandPresetId | string;
  aspectRatio?: '16:9' | '9:16' | '1:1' | '4:5' | '21:9';
  palette?: Partial<BrandPaletteInput>;
  typography?: Partial<BrandTypographyConfig>;
  radii?: Partial<BrandRadiiConfig>;
  motionPolicy?: Partial<BrandMotionPolicy>;
  rules?: string[];
}

export interface ResolvedBrandTheme {
  presetId: string;
  isDark: boolean;
  colors: {
    bg: string;
    surface: string;
    bgSoft: string;
    bgElevated: string;
    border: string;
    borderStrong: string;
    ink: string;
    inkMuted: string;
    inkSubtle: string;
    accent: string;
    accentSecondary: string;
    accentText: string;
    accentOnSurface: string;
    accentInk: string;
    accentWash: string;
    accentBorder: string;
    accentGlow: string;
    accentGradient: string;
    highlightMarkBg: string;
    success: string;
    successWash: string;
    danger: string;
    dangerWash: string;
    warn: string;
    warnWash: string;
    gridStroke: string;
    terminalBg: string;
    terminalHeaderBg: string;
    terminalInk: string;
    terminalMuted: string;
    terminalBorder: string;
    shadowCard: string;
    shadowElevated: string;
  };
  typography: BrandTypographyConfig;
  radii: BrandRadiiConfig;
  motionPolicy: BrandMotionPolicy;
}

export interface ContrastAuditItem {
  name: string;
  fg: string;
  bg: string;
  minRequired: number;
  ratio: number;
  passed: boolean;
}

export interface ContrastAuditReport {
  passed: boolean;
  checks: ContrastAuditItem[];
}

export const BRAND_PRESETS: Record<
  BrandPresetId,
  {
    id: BrandPresetId;
    name: string;
    isDark: boolean;
    palette: BrandPaletteInput;
    typography: BrandTypographyConfig;
    radii: BrandRadiiConfig;
  }
>;

export function parseHex(hex: string): { r: number; g: number; b: number };
export function toHex(rgb: { r: number; g: number; b: number }): string;
export function mixHex(hexA: string, hexB: string, weightB?: number): string;
export function hexToRgba(hex: string, alpha: number): string;
export function getRelativeLuminance(hex: string): number;
export function getContrastRatio(fgHex: string, bgHex: string): number;
export function pickReadableInk(bgHex: string, darkInk?: string, lightInk?: string): string;
export function ensureContrast(fgHex: string, bgHex: string, minRatio?: number): string;
export function defaultBrandConfig(presetId?: string, aspectRatio?: string): BrandDesignConfig;
export function solveBrandTheme(config?: BrandDesignConfig): ResolvedBrandTheme;
export function auditThemeContrast(resolved: ResolvedBrandTheme): ContrastAuditReport;
export function generateBrandMarkdown(config: BrandDesignConfig): string;
export function generateGrillHtml(config: BrandDesignConfig): string;
