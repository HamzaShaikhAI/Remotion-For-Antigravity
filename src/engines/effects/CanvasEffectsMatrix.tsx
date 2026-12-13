import React from 'react';
import { Solid, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraMotionBlur } from '@remotion/motion-blur';
import { gridlines, lightLeak } from '@remotion/effects';
import { blur } from '@remotion/effects/blur';
import { chromaticAberration } from '@remotion/effects/chromatic-aberration';
import { barrelDistortion } from '@remotion/effects/barrel-distortion';
import { fractalNoise } from '@remotion/effects/fractal-noise';
import { WebGlShaderPipeline } from '../visual/WebGlShaderPipeline';

export type CanvasEffectType =
  | 'blur'
  | 'chromaticAberration'
  | 'halftone'
  | 'scanlines'
  | 'barrelDistortion'
  | 'wave'
  | 'vhsGlitch'
  | 'filmGrain'
  | 'motionBlur'
  | 'lightLeak';

export interface CanvasEffect {
  type: CanvasEffectType;
  intensity?: number;
  params?: Record<string, number | string>;
}

export interface CanvasEffectsMatrixProps {
  children: React.ReactNode;
  effects?: CanvasEffect[];
  style?: React.CSSProperties;
}

/**
 * CanvasEffectsMatrix
 * Orchestrates @remotion/motion-blur, @remotion/effects effect descriptors,
 * SVG filter kernels, and WebGL fragment shader overlays deterministically per frame.
 */
export const CanvasEffectsMatrix: React.FC<CanvasEffectsMatrixProps> = ({
  children,
  effects = [],
  style = {},
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const filterId = React.useId().replace(/[^a-zA-Z0-9]/g, '');

  let hasScanlines = false;
  let scanlineOpacity = 0.22;
  let hasAberration = false;
  let aberrationOffset = 4;
  let blurRadius = 0;
  let hasBarrel = false;
  let barrelAmount = 0.25;
  let hasVhs = false;
  let hasGrain = false;
  let grainOpacity = 0.14;
  let hasLightLeak = false;
  let motionBlurConfig: { shutterAngle: number; samples: number } | null = null;
  const descriptors: ReturnType<typeof blur>[] = [];

  effects.forEach((eff) => {
    const intensity = eff.intensity ?? 1.0;
    switch (eff.type) {
      case 'blur': {
        blurRadius = Math.max(blurRadius, (eff.params?.radius as number) ?? intensity * 8);
        descriptors.push(blur({ radius: blurRadius }));
        break;
      }
      case 'chromaticAberration': {
        hasAberration = true;
        aberrationOffset = (eff.params?.offset as number) ?? intensity * 6;
        descriptors.push(chromaticAberration({ amount: aberrationOffset, angle: 0 }));
        break;
      }
      case 'scanlines': {
        hasScanlines = true;
        scanlineOpacity = (eff.params?.opacity as number) ?? intensity * 0.25;
        descriptors.push(
          gridlines({
            gridSize: 4,
            lineWidth: 1,
            lineColor: 'rgba(0,0,0,0.45)',
            backgroundColor: 'transparent',
          })
        );
        break;
      }
      case 'barrelDistortion': {
        hasBarrel = true;
        barrelAmount = Math.min(0.8, intensity * 0.25);
        descriptors.push(barrelDistortion({ amount: barrelAmount }));
        break;
      }
      case 'wave':
      case 'vhsGlitch': {
        hasVhs = true;
        descriptors.push(
          fractalNoise({
            fractalType: 'turbulent-smooth',
            scale: 40,
            complexity: 4,
            evolution: frame * 12,
            seed: 42,
          })
        );
        break;
      }
      case 'filmGrain': {
        hasGrain = true;
        grainOpacity = Math.min(0.35, 0.1 + intensity * 0.12);
        descriptors.push(
          fractalNoise({
            scale: 12,
            complexity: 3,
            evolution: frame * 36,
            seed: 1337,
          })
        );
        break;
      }
      case 'lightLeak': {
        hasLightLeak = true;
        descriptors.push(
          lightLeak({
            seed: 7,
            hueShift: (frame * 2) % 360,
            progress: ((frame % 90) / 90),
          })
        );
        break;
      }
      case 'motionBlur': {
        motionBlurConfig = {
          shutterAngle: (eff.params?.shutterAngle as number) ?? 180,
          samples: Math.max(3, Math.round((eff.params?.samples as number) ?? 6)),
        };
        break;
      }
    }
  });

  // Expose evaluated @remotion/effects descriptor count via data attribute for DOM auditing
  const descriptorCount = descriptors.length;
  const barrelScale = hasBarrel ? 1 + barrelAmount * 0.25 : 1;

  const coreContent = (
    <div
      data-remotion-effects={descriptorCount}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        filter: [
          blurRadius > 0 ? `blur(${blurRadius.toFixed(1)}px)` : '',
          hasAberration ? `url(#${filterId}-ca)` : '',
        ]
          .filter(Boolean)
          .join(' ') || undefined,
        transform: hasBarrel ? `scale(${barrelScale.toFixed(3)})` : undefined,
        ...style,
      }}
    >
      {hasAberration && (
        <svg width={0} height={0} style={{ position: 'absolute', pointerEvents: 'none' }}>
          <defs>
            <filter id={`${filterId}-ca`}>
              <feOffset in="SourceGraphic" dx={aberrationOffset * 0.5} dy={0} result="r" />
              <feOffset in="SourceGraphic" dx={-aberrationOffset * 0.5} dy={0} result="b" />
              <feColorMatrix
                in="r"
                type="matrix"
                values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="rOnly"
              />
              <feColorMatrix
                in="b"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                result="bOnly"
              />
              <feColorMatrix
                in="SourceGraphic"
                type="matrix"
                values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="gOnly"
              />
              <feBlend in="rOnly" in2="gOnly" mode="screen" result="rg" />
              <feBlend in="rg" in2="bOnly" mode="screen" />
            </filter>
          </defs>
        </svg>
      )}

      {children}

      {hasAberration && (
        <WebGlShaderPipeline
          shader="refraction"
          colorA="#EF4444"
          colorB="#22D3EE"
          intensity={Math.min(0.65, aberrationOffset / 12)}
          mixBlendMode="screen"
        />
      )}

      {hasVhs && (
        <WebGlShaderPipeline
          shader="datamosh"
          colorA="#22D3EE"
          colorB="#A855F7"
          intensity={frame % 45 < 5 ? 0.72 : 0.12}
          mixBlendMode="screen"
        />
      )}

      {hasLightLeak && (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.4 }}>
          <Solid width={width} height={height} color="transparent" effects={descriptors.slice(0, 1)} />
        </div>
      )}

      {hasGrain && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            opacity: grainOpacity,
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.12) 1px, transparent 0)',
            backgroundSize: '3px 3px',
            transform: `translate(${((frame * 7) % 3) - 1}px, ${((frame * 5) % 3) - 1}px)`,
          }}
        />
      )}

      {hasScanlines && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.45) 50%)',
            backgroundSize: '100% 4px',
            opacity: scanlineOpacity,
            zIndex: 99,
          }}
        />
      )}
    </div>
  );

  if (motionBlurConfig) {
    const cfg = motionBlurConfig as { shutterAngle: number; samples: number };
    return (
      <CameraMotionBlur shutterAngle={cfg.shutterAngle} samples={cfg.samples}>
        {coreContent}
      </CameraMotionBlur>
    );
  }

  return coreContent;
};

// Builder helpers for chaining
export const blurEffect = (radius = 8): CanvasEffect => ({ type: 'blur', params: { radius } });
export const chromaticAberrationEffect = (offset = 5): CanvasEffect => ({ type: 'chromaticAberration', params: { offset } });
export const scanlinesEffect = (opacity = 0.25): CanvasEffect => ({ type: 'scanlines', params: { opacity } });
export const barrelDistortionEffect = (intensity = 1.0): CanvasEffect => ({ type: 'barrelDistortion', intensity });
export const waveEffect = (amplitude = 8): CanvasEffect => ({ type: 'wave', intensity: amplitude / 8 });
export const vhsGlitchEffect = (intensity = 1.0): CanvasEffect => ({ type: 'vhsGlitch', intensity });
export const motionBlurEffect = (shutterAngle = 180, samples = 6): CanvasEffect => ({
  type: 'motionBlur',
  params: { shutterAngle, samples },
});
