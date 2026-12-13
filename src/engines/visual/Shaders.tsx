import React from 'react';
import { WebGlShaderPipeline } from './WebGlShaderPipeline';

export interface PlasmaAuraShaderProps {
  colorA?: string; // Default neon cyan #00F0FF
  colorB?: string; // Default neon purple #9D00FF
  intensity?: number; // 0.0 - 1.0 (default 0.75)
  style?: React.CSSProperties;
}

/**
 * 60fps WebGL Fragment Shader Plasma Aura Engine
 * Evaluates fractal Brownian motion energy fields deterministically via GLSL uniforms.
 */
export const PlasmaAuraShader: React.FC<PlasmaAuraShaderProps> = ({
  colorA = '#00F0FF',
  colorB = '#9D00FF',
  intensity = 0.75,
  style,
}) => {
  return (
    <WebGlShaderPipeline
      shader="plasma"
      colorA={colorA}
      colorB={colorB}
      intensity={intensity}
      mixBlendMode="screen"
      style={style}
    />
  );
};
