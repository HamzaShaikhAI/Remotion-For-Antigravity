import React, { useEffect, useRef } from 'react';
import { Alignment, Fit, Layout, Rive } from '@rive-app/canvas';
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

export interface DeterministicRivePlayerProps {
  /** Relative path in `public/` or URL to a `.riv` binary asset. */
  src: string;
  artboard?: string;
  animationName?: string;
  stateMachine?: string;
  speed?: number;
  loop?: boolean;
  durationSec?: number;
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
}

/**
 * DeterministicRivePlayer
 * Scrubs `@rive-app/canvas` timelines directly per Remotion frame using `delayRender` + `scrub()`,
 * providing frame-accurate vector character & state-machine motion with zero wall-clock drift.
 */
export const DeterministicRivePlayer: React.FC<DeterministicRivePlayerProps> = ({
  src,
  artboard,
  animationName,
  stateMachine,
  speed = 1.0,
  loop = true,
  durationSec = 2,
  width = '100%',
  height = '100%',
  style = {},
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const riveRef = useRef<Rive | null>(null);

  if (!src) {
    throw new Error('DeterministicRivePlayer requires a valid `.riv` `src` path.');
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const handle = delayRender(`Loading Rive asset ${src}`);
    const resolvedSrc = src.startsWith('http') || src.startsWith('/') ? src : staticFile(src);

    const instance = new Rive({
      src: resolvedSrc,
      canvas,
      artboard,
      animations: animationName,
      stateMachines: stateMachine,
      autoplay: false,
      layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
      onLoad: () => {
        instance.resizeDrawingSurfaceToCanvas();
        continueRender(handle);
      },
      onLoadError: () => {
        continueRender(handle);
      },
    });
    riveRef.current = instance;

    return () => {
      instance.cleanup();
      riveRef.current = null;
    };
  }, [src, artboard, animationName, stateMachine]);

  useEffect(() => {
    const instance = riveRef.current;
    if (!instance) return;
    const elapsedSec = (frame / Math.max(1, fps)) * speed;
    const targetSec = loop && durationSec > 0 ? elapsedSec % durationSec : elapsedSec;
    const targetAnims = animationName || undefined;
    try {
      instance.scrub(targetAnims, targetSec);
      instance.drawFrame();
    } catch {}
  }, [frame, fps, speed, loop, durationSec, animationName]);

  return (
    <div style={{ width, height, position: 'relative', overflow: 'hidden', ...style }}>
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  );
};
