import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { WebGlShaderPipeline } from './WebGlShaderPipeline';

export interface GlassRefractionShaderProps {
  children: React.ReactNode;
  shardCount?: number;
  chromaticShiftPx?: number;
}

/**
 * WebGL Prism Chromatic Dispersion & Glass Refraction Stage
 */
export const GlassRefractionShader: React.FC<GlassRefractionShaderProps> = ({
  children,
  chromaticShiftPx = 6,
}) => {
  const frame = useCurrentFrame();
  const shift = Math.sin(frame * 0.25) * chromaticShiftPx;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill>{children}</AbsoluteFill>
      <WebGlShaderPipeline
        shader="refraction"
        colorA="#38BDF8"
        colorB="#F472B6"
        intensity={Math.min(1, Math.abs(shift) / 6 + 0.35)}
        mixBlendMode="screen"
      />
    </AbsoluteFill>
  );
};
