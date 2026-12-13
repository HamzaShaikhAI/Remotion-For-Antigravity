import React from 'react';
import { AbsoluteFill, OffthreadVideo, staticFile } from 'remotion';

export interface HyperFramesClipProps {
  src: string;
  alphaMaskSrc?: string;
  playbackRate?: number;
  startFrom?: number;
  endAt?: number;
  volume?: number;
  muted?: boolean;
  captionSlot?: React.ReactNode;
  hudSlot?: React.ReactNode;
  style?: React.CSSProperties;
}

function resolveMedia(src: string): string {
  return src.startsWith('http') || src.startsWith('data:') || src.startsWith('/') ? src : staticFile(src);
}

/**
 * Hybrids a pre-rendered HyperFrames HTML/GSAP/Canvas MP4 render inside Remotion
 * via `<OffthreadVideo>`, adding deterministic caption & HUD overlay composition slots.
 */
export const HyperFramesClip: React.FC<HyperFramesClipProps> = ({
  src,
  alphaMaskSrc,
  playbackRate = 1,
  startFrom = 0,
  endAt,
  volume = 1,
  muted = false,
  captionSlot,
  hudSlot,
  style,
}) => {
  const resolvedVideo = resolveMedia(src);
  const resolvedMask = alphaMaskSrc ? resolveMedia(alphaMaskSrc) : undefined;

  return (
    <AbsoluteFill
      style={{
        overflow: 'hidden',
        backgroundColor: '#050811',
        ...style,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          WebkitMaskImage: resolvedMask ? `url(${resolvedMask})` : undefined,
          maskImage: resolvedMask ? `url(${resolvedMask})` : undefined,
          WebkitMaskSize: resolvedMask ? '100% 100%' : undefined,
          maskSize: resolvedMask ? '100% 100%' : undefined,
        }}
      >
        <OffthreadVideo
          src={resolvedVideo}
          playbackRate={playbackRate}
          startFrom={startFrom}
          endAt={endAt}
          volume={muted ? 0 : volume}
          muted={muted}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>

      {hudSlot && (
        <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 10 }}>{hudSlot}</AbsoluteFill>
      )}
      {captionSlot && (
        <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 20 }}>{captionSlot}</AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
