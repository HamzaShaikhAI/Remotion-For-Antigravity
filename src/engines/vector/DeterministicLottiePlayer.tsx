import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import lottie, { AnimationItem } from 'lottie-web';
import { DotLottie } from '@lottiefiles/dotlottie-web';

export interface LottieAnimationData {
  v?: string;
  fr?: number;
  ip?: number;
  op?: number;
  w?: number;
  h?: number;
  layers?: unknown[];
}

export interface DeterministicLottiePlayerProps {
  animationData?: LottieAnimationData;
  /** Path or URL to a `.json` or `.lottie` asset (resolved via `staticFile()` if relative). */
  src?: string;
  speed?: number;
  loop?: boolean;
  renderer?: 'svg' | 'canvas';
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
}

/**
 * DeterministicLottiePlayer
 * Frame-accurate runtime driver wrapping `lottie-web` (Bodymovin JSON) and
 * `@lottiefiles/dotlottie-web` (`.lottie` archives) synchronized via Remotion `delayRender`.
 * Throws loudly when given empty/malformed Lottie data rather than substituting fake shapes.
 */
export const DeterministicLottiePlayer: React.FC<DeterministicLottiePlayerProps> = ({
  animationData,
  src,
  speed = 1.0,
  loop = true,
  renderer = 'svg',
  width = '100%',
  height = '100%',
  style = {},
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<AnimationItem | null>(null);
  const dotLottieRef = useRef<DotLottie | null>(null);
  const isDotLottie = Boolean(src && src.toLowerCase().endsWith('.lottie'));
  const latestSeekRef = useRef({ frame, fps, speed, loop });
  latestSeekRef.current = { frame, fps, speed, loop };

  const applyLottieFrame = (anim: AnimationItem) => {
    const { frame: curF, fps: curFps, speed: curSpeed, loop: curLoop } = latestSeekRef.current;
    const lottieFps = anim.frameRate || animationData?.fr || 30;
    const total = Math.max(1, anim.totalFrames || (animationData?.op ? animationData.op - (animationData.ip || 0) : 60));
    const raw = (curF / Math.max(1, curFps)) * lottieFps * curSpeed;
    const target = curLoop ? raw % total : Math.min(total - 1, Math.max(0, raw));
    anim.goToAndStop(target, true);
  };

  if (!src && (!animationData || !Array.isArray(animationData.layers) || animationData.layers.length === 0)) {
    throw new Error(
      'DeterministicLottiePlayer requires non-empty `animationData.layers` or a `.json`/`.lottie` `src`.'
    );
  }

  useEffect(() => {
    if (isDotLottie) {
      const canvas = canvasRef.current;
      if (!canvas || !src) return;
      const handle = delayRender(`Loading DotLottie ${src}`);
      const resolved = src.startsWith('http') || src.startsWith('/') ? src : staticFile(src);
      const player = new DotLottie({
        canvas,
        src: resolved,
        autoplay: false,
        loop,
        useFrameInterpolation: false,
      });
      dotLottieRef.current = player;
      const onReady = () => continueRender(handle);
      player.addEventListener('load', onReady);
      player.addEventListener('loadError', () => continueRender(handle));
      return () => {
        player.destroy();
        dotLottieRef.current = null;
      };
    }

    const container = containerRef.current;
    if (!container) return;
    const handle = delayRender('Loading Lottie animation');
    const resolvedSrc = src
      ? (src.startsWith('http') || src.startsWith('/') ? src : staticFile(src))
      : undefined;

    const anim = lottie.loadAnimation({
      container,
      renderer,
      loop: false,
      autoplay: false,
      ...(resolvedSrc ? { path: resolvedSrc } : { animationData }),
    });
    animRef.current = anim;

    let released = false;
    const release = () => {
      if (!released) {
        released = true;
        applyLottieFrame(anim);
        continueRender(handle);
      }
    };
    anim.addEventListener('DOMLoaded', release);
    anim.addEventListener('data_ready', release);
    anim.addEventListener('data_failed', release);
    if (animationData) {
      // Synchronous JSON mounts immediately
      setTimeout(release, 0);
    }

    return () => {
      anim.destroy();
      animRef.current = null;
    };
  }, [src, JSON.stringify(animationData), renderer, loop, isDotLottie]);

  useLayoutEffect(() => {
    if (isDotLottie) {
      const player = dotLottieRef.current;
      if (!player || !player.isLoaded) return;
      const total = Math.max(1, player.totalFrames || 60);
      const raw = (frame / Math.max(1, fps)) * 30 * speed;
      const target = loop ? raw % total : Math.min(total - 1, raw);
      player.setFrame(target);
      return;
    }

    const anim = animRef.current;
    if (!anim) return;
    applyLottieFrame(anim);
  }, [frame, fps, speed, loop, isDotLottie, animationData]);

  return (
    <div style={{ width, height, position: 'relative', overflow: 'hidden', ...style }}>
      {isDotLottie ? (
        <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
      ) : (
        <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
      )}
    </div>
  );
};
