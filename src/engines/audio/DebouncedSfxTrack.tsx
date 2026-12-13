import React, { useMemo } from 'react';
import { Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import {
  RawSfxCue,
  ScheduledSfxCue,
  scheduleDebouncedSfx,
} from './WordTimingSolver';

export interface DebouncedSfxTrackProps {
  cues: RawSfxCue[];
  minGapSec?: number;
  defaultVolume?: number;
  sfxDurationFrames?: number;
}

/**
 * Renders debounced, rotating-take SFX locked directly to visual keyframes.
 * Enforces >= 0.35s minimum separation so overlapping pops never muddle voiceover.
 */
export const DebouncedSfxTrack: React.FC<DebouncedSfxTrackProps> = ({
  cues,
  minGapSec = 0.35,
  defaultVolume = 0.30,
  sfxDurationFrames = 60,
}) => {
  const { fps } = useVideoConfig();

  const scheduled = useMemo<ScheduledSfxCue[]>(
    () =>
      scheduleDebouncedSfx(cues, {
        fps,
        minGapSec,
        defaultVolume,
      }),
    [cues, fps, minGapSec, defaultVolume]
  );

  return (
    <>
      {scheduled.map((cue) => (
        <Sequence
          key={cue.id}
          from={cue.frame}
          durationInFrames={sfxDurationFrames}
          name={`SFX:${cue.label}`}
        >
          <Audio src={staticFile(cue.asset)} volume={cue.volume} />
        </Sequence>
      ))}
    </>
  );
};
