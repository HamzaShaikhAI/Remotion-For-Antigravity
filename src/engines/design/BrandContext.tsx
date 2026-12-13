import React, { createContext, useContext, useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  BrandDesignConfig,
  BrandPresetId,
  ResolvedBrandTheme,
  resolveBrandDesign,
} from './BrandThemeSolver';
import { detectAspectRatio, ASPECT_PRESETS, AspectRatioName } from '../multiformat/AspectPresets';

export interface BrandRuntimeContext {
  theme: ResolvedBrandTheme;
  aspect: AspectRatioName;
  isVertical: boolean;
  safePadding: { top: number; bottom: number; left: number; right: number };
  typeScale: number;
}

const DEFAULT_THEME = resolveBrandDesign('editorialCream');

const BrandContext = createContext<BrandRuntimeContext>({
  theme: DEFAULT_THEME,
  aspect: '16:9',
  isVertical: false,
  safePadding: ASPECT_PRESETS['16:9'].safePadding,
  typeScale: 1,
});

export const useBrandTheme = (): BrandRuntimeContext => useContext(BrandContext);

export interface BrandStageProps {
  design?: BrandPresetId | BrandDesignConfig;
  showSubtleGrid?: boolean;
  showCornerGlow?: boolean;
  children: React.ReactNode;
}

/**
 * Top-level BrandStage provides WCAG-verified theme tokens + aspect-aware safe padding
 * and warm ambient radial light (or subtle drafting grid) without noisy distraction.
 */
export const BrandStage: React.FC<BrandStageProps> = ({
  design = 'editorialCream',
  showSubtleGrid = false,
  showCornerGlow = true,
  children,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const theme = useMemo(() => resolveBrandDesign(design), [design]);
  const aspect = detectAspectRatio(width, height);
  const preset = ASPECT_PRESETS[aspect];
  const isVertical = aspect === '9:16' || aspect === '4:5';
  const typeScale = isVertical ? 1.08 : aspect === '1:1' ? 0.94 : 1.0;

  const value = useMemo<BrandRuntimeContext>(
    () => ({
      theme,
      aspect,
      isVertical,
      safePadding: preset.safePadding,
      typeScale,
    }),
    [theme, aspect, isVertical, preset.safePadding, typeScale]
  );

  // Subtle slow positional shift on corner warmth only (never scales text/foreground)
  const glowShiftX = Math.sin((frame / Math.max(1, fps)) * 0.45) * 28;
  const glowShiftY = Math.cos((frame / Math.max(1, fps)) * 0.35) * 18;

  return (
    <BrandContext.Provider value={value}>
      <AbsoluteFill
        style={{
          backgroundColor: theme.colors.bg,
          color: theme.colors.ink,
          fontFamily: theme.typography.bodyFont,
          overflow: 'hidden',
        }}
      >
        {showCornerGlow && (
          <div
            style={{
              position: 'absolute',
              inset: -80,
              pointerEvents: 'none',
              background: `radial-gradient(65% 55% at ${82 + glowShiftX * 0.08}% ${
                16 + glowShiftY * 0.08
              }%, ${theme.colors.accentGlow} 0%, transparent 70%)`,
            }}
          />
        )}

        {showSubtleGrid && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              backgroundImage: `linear-gradient(${theme.colors.gridStroke} 1px, transparent 1px), linear-gradient(90deg, ${theme.colors.gridStroke} 1px, transparent 1px)`,
              backgroundSize: '64px 64px',
            }}
          />
        )}

        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            boxSizing: 'border-box',
          }}
        >
          {children}
        </div>
      </AbsoluteFill>
    </BrandContext.Provider>
  );
};
