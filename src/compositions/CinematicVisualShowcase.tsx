import React from 'react';
import { WordTimedMovie } from '../engines/shots/ShotDispatcher';
import { CompiledShotTimeline, WordTiming } from '../engines/audio/WordTimingSolver';
import compiledRaw from './cinematic_visual/compiled_timeline.json';
import wordsRaw from './cinematic_visual/words.json';

export const CINEMATIC_VISUAL_TIMELINE = compiledRaw as unknown as CompiledShotTimeline;
export const CINEMATIC_VISUAL_WORDS = ((wordsRaw as { words?: WordTiming[] }).words || []) as WordTiming[];

export const CinematicVisual16x9: React.FC = () => {
  return (
    <WordTimedMovie
      timeline={CINEMATIC_VISUAL_TIMELINE}
      design="darkObsidian"
      voiceSrc="audio/cinematic_visual/vo_tight.wav"
      musicSrc="audio/music_library/minimal_tech_pulse_125bpm.wav"
      musicVolume={0.11}
      sfxVolume={0.30}
      showCornerGlow={true}
      showSubtleGrid={false}
      captionWords={CINEMATIC_VISUAL_WORDS}
      showSyncedCaptions={true}
    />
  );
};

export const CinematicVisualShorts: React.FC = () => {
  return (
    <WordTimedMovie
      timeline={CINEMATIC_VISUAL_TIMELINE}
      design="cyberNight"
      voiceSrc="audio/cinematic_visual/vo_tight.wav"
      musicSrc="audio/music_library/minimal_tech_pulse_125bpm.wav"
      musicVolume={0.11}
      sfxVolume={0.30}
      showCornerGlow={true}
      showSubtleGrid={false}
      captionWords={CINEMATIC_VISUAL_WORDS}
      showSyncedCaptions={true}
    />
  );
};
