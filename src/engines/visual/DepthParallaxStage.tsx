import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface DepthParallaxStageProps {
  children: React.ReactNode;
  depthIntensity?: number; // 0.0 - 2.0 (default 1.0)
  cameraTiltX?: number; // deg
  cameraTiltY?: number; // deg
  dollyZoom?: number; // 1.0 - 1.4
  foregroundOverlay?: React.ReactNode;
  style?: React.CSSProperties;
}

/**
 * Deterministic Multi-Plane 3D Optical Parallax Stage.
 * Computes camera yaw, pitch, and push-in strictly from frame curves (zero CSS transitions).
 */
export const DepthParallaxStage: React.FC<DepthParallaxStageProps> = ({
  children,
  depthIntensity = 1.0,
  cameraTiltX = 0,
  cameraTiltY = 0,
  dollyZoom = 1.08,
  foregroundOverlay,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const settleIn = spring({
    frame,
    fps,
    config: { damping: 24, stiffness: 140, mass: 0.9 },
  });

  const autoRotateX = (Math.sin((frame * Math.PI) / (fps * 2.5)) * 4.5 * depthIntensity + cameraTiltX) * settleIn;
  const autoRotateY = (Math.cos((frame * Math.PI) / (fps * 3.0)) * 6.0 * depthIntensity + cameraTiltY) * settleIn;
  const autoDolly = interpolate(
    Math.sin((frame * Math.PI) / (fps * 2)),
    [-1, 1],
    [1.0, dollyZoom]
  );

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        perspective: '1200px',
        overflow: 'hidden',
        transformStyle: 'preserve-3d',
        ...style,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          transform: `translate3d(0, 0, 0) rotateX(${autoRotateX.toFixed(2)}deg) rotateY(${autoRotateY.toFixed(2)}deg) scale(${autoDolly.toFixed(4)})`,
          transformOrigin: '50% 50%',
          willChange: 'transform',
        }}
      >
        {children}
      </div>
      {foregroundOverlay && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: 'none',
            pointerEvents: 'none',
          }}
        >
          {foregroundOverlay}
        </div>
      )}
    </div>
  );
};
