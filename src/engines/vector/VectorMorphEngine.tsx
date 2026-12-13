import React, { useMemo } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { interpolate as flubberInterpolate } from 'flubber';
import { evalManimSmooth } from '../cinematic/KineticMotionCurves';

export interface VectorMorphEngineProps {
  /** Direct SVG path strings for topological morphing via Flubber. */
  fromPath?: string;
  toPath?: string;
  /** Legacy point tuples converted cleanly into SVG paths if fromPath/toPath omitted. */
  startPoints?: Array<[number, number]>;
  endPoints?: Array<[number, number]>;
  strokeColor?: string;
  fillColor?: string;
  strokeWidth?: number;
  durationInFrames?: number;
  startFrame?: number;
  curve?: 'spring' | 'manim-smooth';
  maxSegmentLength?: number;
  viewBox?: string;
}

function pointsToSvgPath(points: Array<[number, number]>): string {
  if (!points || points.length === 0) return 'M 50 50 L 50 50 Z';
  return `M ${points[0][0]} ${points[0][1]} ${points
    .slice(1)
    .map((p) => `L ${p[0]} ${p[1]}`)
    .join(' ')} Z`;
}

/**
 * Topological SVG Path Morphing Engine backed by `flubber`.
 * Morphs arbitrary closed SVG silhouettes cleanly without vertex explosions,
 * supporting Manim sigmoid curves or deterministic Remotion springs.
 */
export const VectorMorphEngine: React.FC<VectorMorphEngineProps> = ({
  fromPath,
  toPath,
  startPoints = [
    [50, 12],
    [88, 86],
    [12, 86],
  ],
  endPoints = [
    [18, 18],
    [82, 18],
    [82, 82],
    [18, 82],
  ],
  strokeColor = '#38bdf8',
  fillColor = 'rgba(56, 189, 248, 0.22)',
  strokeWidth = 3,
  durationInFrames = 36,
  startFrame = 15,
  curve = 'manim-smooth',
  maxSegmentLength = 2,
  viewBox = '0 0 100 100',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedFrom = fromPath ?? pointsToSvgPath(startPoints);
  const resolvedTo = toPath ?? pointsToSvgPath(endPoints);

  const morphFn = useMemo(
    () => flubberInterpolate(resolvedFrom, resolvedTo, { maxSegmentLength }),
    [resolvedFrom, resolvedTo, maxSegmentLength]
  );

  const rawT = Math.max(0, Math.min(1, (frame - startFrame) / Math.max(1, durationInFrames)));
  const progress =
    curve === 'spring'
      ? Math.max(
          0,
          Math.min(
            1,
            spring({
              frame: Math.max(0, frame - startFrame),
              fps,
              config: { damping: 20, stiffness: 120, mass: 0.9 },
            })
          )
        )
      : evalManimSmooth(rawT, 10);

  const pathD = morphFn(progress);
  const drawReveal = interpolate(Math.min(1, Math.max(0, frame / Math.max(1, startFrame || 12))), [0, 1], [100, 0]);

  return (
    <svg viewBox={viewBox} style={{ width: '100%', height: '100%', overflow: 'visible' }}>
      <path
        d={pathD}
        pathLength={100}
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeDasharray={100}
        strokeDashoffset={startFrame > 0 && frame < startFrame ? drawReveal : 0}
        style={{ filter: `drop-shadow(0 0 10px ${strokeColor}66)` }}
      />
    </svg>
  );
};
