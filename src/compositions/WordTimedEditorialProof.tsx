import React from 'react';
import { WordTimedMovie } from '../engines/shots/ShotDispatcher';
import { CompiledShotTimeline, WordTiming } from '../engines/audio/WordTimingSolver';
import compiledRaw from './word_timed_proof/compiled_timeline.json';
import wordsRaw from './word_timed_proof/words.json';

export const WORD_TIMED_PROOF_TIMELINE = compiledRaw as unknown as CompiledShotTimeline;
export const WORD_TIMED_PROOF_WORDS = ((wordsRaw as { words?: WordTiming[] }).words || []) as WordTiming[];

export const WordTimedEditorial16x9: React.FC = () => {
  return (
    <WordTimedMovie
      timeline={WORD_TIMED_PROOF_TIMELINE}
      design="editorialCream"
      voiceSrc="audio/word_timed_proof/vo_tight.wav"
      musicSrc="audio/music_library/minimal_tech_pulse_125bpm.wav"
      musicVolume={0.10}
      sfxVolume={0.28}
      showCornerGlow={true}
      showSubtleGrid={false}
      captionWords={WORD_TIMED_PROOF_WORDS}
      showSyncedCaptions={true}
    />
  );
};

export const WordTimedEditorialShorts: React.FC = () => {
  return (
    <WordTimedMovie
      timeline={WORD_TIMED_PROOF_TIMELINE}
      design="darkObsidian"
      voiceSrc="audio/word_timed_proof/vo_tight.wav"
      musicSrc="audio/music_library/minimal_tech_pulse_125bpm.wav"
      musicVolume={0.10}
      sfxVolume={0.28}
      showCornerGlow={true}
      showSubtleGrid={true}
      captionWords={WORD_TIMED_PROOF_WORDS}
      showSyncedCaptions={true}
    />
  );
};
