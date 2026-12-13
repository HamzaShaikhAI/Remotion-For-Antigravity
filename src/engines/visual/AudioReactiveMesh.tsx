import React from 'react';
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { useAudioData, visualizeAudio } from '@remotion/media-utils';
import { WebGlShaderPipeline } from './WebGlShaderPipeline';

export interface AudioReactiveMeshProps {
  gridSize?: number;
  wireframeColor?: string;
  reactivitySpeed?: number;
  audioSrc?: string;
  colorA?: string;
  numberOfSamples?: number;
}

const AudioDrivenGridLayer: React.FC<{
  audioSrc: string;
  colorA: string;
  numberOfSamples: number;
}> = ({ audioSrc, colorA, numberOfSamples }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = audioSrc.startsWith('http') || audioSrc.startsWith('/') ? audioSrc : staticFile(audioSrc);
  const audioData = useAudioData(resolved);

  let bassEnergy = 0.25;
  if (audioData) {
    const spectrum = visualizeAudio({
      fps,
      frame,
      audioData,
      numberOfSamples,
    });
    const lowBins = spectrum.slice(0, Math.min(8, spectrum.length));
    const avg = lowBins.reduce((s, v) => s + v, 0) / Math.max(1, lowBins.length);
    bassEnergy = Math.min(1.6, Math.max(0.15, avg * 2.8));
  }

  return (
    <WebGlShaderPipeline
      shader="audio-grid"
      colorA={colorA}
      colorB="#6366F1"
      intensity={Math.min(1, 0.55 + bassEnergy * 0.4)}
      paramA={0.18 + bassEnergy * 0.65}
      mixBlendMode="screen"
    />
  );
};

/**
 * Audio-Reactive WebGL Wireframe Mesh Grid
 * Reads real FFT frequency bins via @remotion/media-utils when `audioSrc` is supplied,
 * falling back cleanly to frame-clocked wave synthesis when omitted.
 */
export const AudioReactiveMesh: React.FC<AudioReactiveMeshProps> = ({
  gridSize = 40,
  wireframeColor = '#22D3EE',
  reactivitySpeed = 0.08,
  audioSrc,
  colorA,
  numberOfSamples = 32,
}) => {
  const frame = useCurrentFrame();
  const primaryColor = colorA || wireframeColor;
  const fallbackBass = Math.abs(Math.sin(frame * reactivitySpeed * 2.5)) * 0.55 + 0.2;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {audioSrc ? (
        <AudioDrivenGridLayer audioSrc={audioSrc} colorA={primaryColor} numberOfSamples={numberOfSamples} />
      ) : (
        <WebGlShaderPipeline
          shader="audio-grid"
          colorA={primaryColor}
          colorB="#6366F1"
          intensity={0.75}
          paramA={fallbackBass}
          paramB={Math.max(2, Math.round(gridSize / 10))}
          mixBlendMode="screen"
        />
      )}
    </AbsoluteFill>
  );
};
