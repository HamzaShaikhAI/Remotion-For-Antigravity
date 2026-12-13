import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { R3fHeroModelKind, R3fShaderStage } from './R3fShaderStage';

export interface Deterministic3dCanvasProps {
  children?: React.ReactNode;
  orbitSpeed?: number;
  perspective?: number;
  tiltAngle?: number;
  mode?: 'three' | 'css3d';
  threeModel?: R3fHeroModelKind;
  colorA?: string;
  colorB?: string;
  showBackdropThree?: boolean;
}

/**
 * Deterministic3dCanvas
 * Renders an interactive Three.js (@remotion/three) WebGL stage backed by frame-clocked
 * uniforms, while supporting backwards-compatible HTML DOM 3D cube overlays when DOM children are passed.
 */
export const Deterministic3dCanvas: React.FC<Deterministic3dCanvasProps> = ({
  children,
  orbitSpeed = 0.6,
  perspective = 1200,
  tiltAngle = 25,
  mode = 'three',
  threeModel = 'icosa-core',
  colorA = '#38BDF8',
  colorB = '#818CF8',
  showBackdropThree = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 80 },
  });

  const rotY = (frame * orbitSpeed) % 360;
  const rotX = tiltAngle + Math.sin(frame * 0.04) * 5;
  const scale = Math.max(0, entrance);
  const hasChildren = React.Children.count(children) > 0;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        perspective: `${perspective}px`,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {mode === 'three' && showBackdropThree && (
        <div style={{ position: 'absolute', inset: 0, opacity: hasChildren ? 0.45 : 1, pointerEvents: 'none' }}>
          <R3fShaderStage
            shader="holo-grid"
            model={hasChildren ? 'quad-only' : threeModel}
            colorA={colorA}
            colorB={colorB}
            orbitSpeed={orbitSpeed}
          />
        </div>
      )}

      {hasChildren && (
        <div
          style={{
            transformStyle: 'preserve-3d',
            transform: `scale(${scale}) rotateX(${rotX}deg) rotateY(${rotY}deg)`,
            position: 'relative',
            zIndex: 2,
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
};
