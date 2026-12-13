import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { WebGlShaderPipeline } from './WebGlShaderPipeline';

export interface DatamoshShaderProps {
  children: React.ReactNode;
  triggerFrame?: number;
  durationFrames?: number;
  glitchIntensity?: number;
}

/**
 * WebGL Macroblock Compression & Delta-Frame Tear Shader
 */
export const DatamoshShader: React.FC<DatamoshShaderProps> = ({
  children,
  triggerFrame = 0,
  durationFrames = 8,
  glitchIntensity = 12,
}) => {
  const frame = useCurrentFrame();
  const isActive = frame >= triggerFrame && frame < triggerFrame + durationFrames;

  if (!isActive) return <>{children}</>;

  const offset = ((frame % 3) - 1) * (glitchIntensity * 0.6);

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate3d(${offset}px, 0, 0)` }}>
        {children}
      </AbsoluteFill>
      <WebGlShaderPipeline
        shader="datamosh"
        colorA="#22D3EE"
        colorB="#EC4899"
        intensity={Math.min(1, glitchIntensity / 14)}
        mixBlendMode="screen"
      />
    </AbsoluteFill>
  );
};
