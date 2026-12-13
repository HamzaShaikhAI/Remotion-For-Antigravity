import React from 'react';
import { WebGlShaderPipeline } from './WebGlShaderPipeline';

export interface VolumetricGodRaysShaderProps {
  rayColor?: string;
  angleDeg?: number;
  density?: number;
  intensity?: number;
}

/**
 * WebGL Volumetric Light Shafts & God-Rays Fragment Shader
 */
export const VolumetricGodRaysShader: React.FC<VolumetricGodRaysShaderProps> = ({
  rayColor = '#FDE68A',
  angleDeg = 42,
  density = 6,
  intensity = 0.6,
}) => {
  return (
    <WebGlShaderPipeline
      shader="god-rays"
      colorA={rayColor}
      colorB={rayColor}
      paramA={angleDeg}
      paramB={density}
      intensity={intensity}
      mixBlendMode="screen"
    />
  );
};
