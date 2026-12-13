import React from 'react';
import { AbsoluteFill } from 'remotion';
import { WebGlShaderPipeline } from './WebGlShaderPipeline';

export interface ScreenSpaceReflectionsProps {
  children: React.ReactNode;
  reflectionOpacity?: number;
  groundOffsetPercent?: number;
}

/**
 * Screen Space Reflections (SSR) with WebGL surface ripple pass
 */
export const ScreenSpaceReflections: React.FC<ScreenSpaceReflectionsProps> = ({
  children,
  reflectionOpacity = 0.35,
  groundOffsetPercent = 65,
}) => {
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill>{children}</AbsoluteFill>
      <AbsoluteFill
        style={{
          top: `${groundOffsetPercent}%`,
          transform: 'scaleY(-1)',
          opacity: reflectionOpacity,
          filter: 'blur(2.5px)',
          maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.8), transparent)',
          WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.8), transparent)',
          pointerEvents: 'none',
        }}
      >
        {children}
      </AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: `${groundOffsetPercent}%`,
          bottom: 0,
          pointerEvents: 'none',
        }}
      >
        <WebGlShaderPipeline
          shader="water-ripples"
          colorA="#38BDF8"
          colorB="#0EA5E9"
          intensity={reflectionOpacity * 0.8}
          mixBlendMode="screen"
        />
      </div>
    </AbsoluteFill>
  );
};
