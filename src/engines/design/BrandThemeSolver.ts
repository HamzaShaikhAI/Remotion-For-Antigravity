import {
  BRAND_PRESETS,
  auditThemeContrast,
  defaultBrandConfig,
  ensureContrast,
  getContrastRatio,
  getRelativeLuminance,
  hexToRgba,
  mixHex,
  pickReadableInk,
  solveBrandTheme,
} from './brandThemeCore.js';
import type {
  BrandDesignConfig,
  BrandPresetId,
  ContrastAuditReport,
  ResolvedBrandTheme,
} from './brandThemeCore.js';

export type { BrandDesignConfig, BrandPresetId, ContrastAuditReport, ResolvedBrandTheme };
export {
  BRAND_PRESETS,
  auditThemeContrast,
  defaultBrandConfig,
  ensureContrast,
  getContrastRatio,
  getRelativeLuminance,
  hexToRgba,
  mixHex,
  pickReadableInk,
  solveBrandTheme,
};

/**
 * Resolves a complete theme from either a preset name or explicit BrandDesignConfig.
 */
export function resolveBrandDesign(
  input?: BrandPresetId | BrandDesignConfig
): ResolvedBrandTheme {
  if (!input) {
    return solveBrandTheme(defaultBrandConfig('editorialCream'));
  }
  if (typeof input === 'string') {
    return solveBrandTheme(defaultBrandConfig(input));
  }
  return solveBrandTheme(input);
}
