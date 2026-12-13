import React from 'react';
import { AbsoluteFill, interpolate, Audio, staticFile, Sequence } from 'remotion';
import { AFTheme } from './AgentForgeStyles';
import { AFShotData } from './AgentForgePrimitives';
import { renderSceneCh1To5 } from './ScenesCh1To5';
import { renderSceneCh6To10 } from './ScenesCh6To10';

interface ShotViewProps {
  shot: AFShotData;
  frameInShot: number;
  fps: number;
  theme: AFTheme;
}

/**
 * Orchestrates camera motion, entrance SFX triggers, and exact per-shot scene routing.
 */
export const AgentForgeShotView: React.FC<ShotViewProps> = ({
  shot,
  frameInShot,
  fps,
  theme,
}) => {
  // Subtle documentary push-in (no jittering infinite loops!)
  const camScale = interpolate(frameInShot, [0, shot.durationFrames], [0.992, 1.018], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const camY = interpolate(frameInShot, [0, shot.durationFrames], [4, -4], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Quick fade out on last 4 frames so cuts never snap harshly
  const cutOpacity = interpolate(
    frameInShot,
    [0, 5, Math.max(6, shot.durationFrames - 4), shot.durationFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Subtle entrance pop SFX strictly bounded to the shot entrance
  const isTerminalShot = shot.visualType.startsWith('cli_') || shot.visualType.includes('shell') || shot.visualType.includes('scanner') || shot.visualType.includes('redaction');

  return (
    <AbsoluteFill style={{ opacity: cutOpacity }}>
      {/* Tactile entrance SFX strictly on frame 1..15 (low volume so narrator is 100% dominant) */}
      <Sequence from={0} durationInFrames={18}>
        <Audio
          src={staticFile(isTerminalShot ? 'sfx/typewriter.wav' : (shot.id % 2 === 0 ? 'sfx/pop.wav' : 'sfx/whoosh.wav'))}
          volume={0.14}
        />
      </Sequence>

      <AbsoluteFill
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '75px 70px 140px 70px',
          transform: `scale(${camScale}) translateY(${camY}px)`,
        }}
      >
        {shot.chapter <= 5
          ? renderSceneCh1To5({ shot, frame: frameInShot, fps, theme })
          : renderSceneCh6To10({ shot, frame: frameInShot, fps, theme })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
