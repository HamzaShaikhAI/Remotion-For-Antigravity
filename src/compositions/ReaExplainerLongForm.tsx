import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
} from 'remotion';
import { UniversalBrandingOverlay } from './rea_explainer/SharedComponents';
import timelineData from './rea_explainer/shots_timeline.json';

// Act 1 Shots
import {
  Shot01_AiOverview,
  Shot02_CinematicWorlds,
  Shot03_ProductDemoRequest,
  Shot04_TerminalAndDiagram,
  Shot05_DiffusionCollapse,
  Shot06_HallucinationBreakdown,
  Shot07_PixelPrecision,
  Shot08_FrameDeterminism,
  Shot09_ReaReveal,
  Shot10_VideoCompiler,
  Shot11_RealCodePhysics,
} from './rea_explainer/Act1Shots';

// Act 2 Shots
import {
  Shot12_TimelineAbstraction,
  Shot13_NleLimitation,
  Shot14_TimeAsInteger,
  Shot15_AnalyticalPhysics,
  Shot16_SpringEquations,
  Shot17_ZeroDiscontinuity,
  Shot18_ElementSpringPop,
  Shot19_SafeZones,
  Shot20_SwissTypography,
  Shot21_MultiDeviceResponsive,
  Shot22_DeclarativeAdaptability,
} from './rea_explainer/Act2Shots';

// Act 3 Shots
import {
  Shot23_LifelessAudio,
  Shot24_SyncDifficulty,
  Shot25_ProceduralSynthesis,
  Shot26_BroadcastWavCompute,
  Shot27_WhooshesAndTyping,
  Shot28_RisersAndPops,
  Shot29_SyllableProbing,
  Shot30_BreathingBuffer,
  Shot31_GoogleLyriaScore,
  Shot32_EbuR128Broadcast,
  Shot33_PristineClarity,
} from './rea_explainer/Act3Shots';

// Act 4 Shots
import {
  Shot34_AntigravityOrchestration,
  Shot35_KeyframeBottleneck,
  Shot36_ProgrammaticCompilation,
  Shot37_MeanArtDirector,
  Shot38_HeadlessChromiumVlm,
  Shot39_DefectInspectionHud,
  Shot40_AstAutoPatching,
  Shot41_SoftwareDrivenMedia,
  Shot42_VersionControlledMedia,
  Shot43_InfinitelyScalable,
  Shot44_CodeOnceCompileEverywhere,
} from './rea_explainer/Act4Shots';

// Act 5 Shots
import {
  Shot45_ProductionWorkloads,
  Shot46_ChunkedRendering,
  Shot47_SpeedBenchmark,
  Shot48_EbuR128Standard,
  Shot49_CliInit,
  Shot50_ComponentsAndTelemetry,
  Shot51_OpenSourceAnnouncement,
  Shot52_GithubRepo,
  Shot53_OfficialLab,
  Shot54_CallToAction,
  Shot55_GrandFinale,
} from './rea_explainer/Act5Shots';

// =============================================================================
// REMOTION-FOR-ANTIGRAVITY (REA): 5-MINUTE MASTER TECHNICAL DOCUMENTARY
// Format: 1920x1080 (16:9 Landscape) | 30 FPS | 9,000 Frames (Exact 300.0s / 5:00)
// Synchronization: 100% Frame-Locked Per-Shot Audio & Caption Architecture
// Guaranteed: ZERO Speech-Visual Delay, ZERO Desync Drift, Phrase-Matched Cuts
// =============================================================================

const SHOT_COMPONENTS: Record<string, React.FC> = {
  Shot01_AiOverview,
  Shot02_CinematicWorlds,
  Shot03_ProductDemoRequest,
  Shot04_TerminalAndDiagram,
  Shot05_DiffusionCollapse,
  Shot06_HallucinationBreakdown,
  Shot07_PixelPrecision,
  Shot08_FrameDeterminism,
  Shot09_ReaReveal,
  Shot10_VideoCompiler,
  Shot11_RealCodePhysics,
  Shot12_TimelineAbstraction,
  Shot13_NleLimitation,
  Shot14_TimeAsInteger,
  Shot15_AnalyticalPhysics,
  Shot16_SpringEquations,
  Shot17_ZeroDiscontinuity,
  Shot18_ElementSpringPop,
  Shot19_SafeZones,
  Shot20_SwissTypography,
  Shot21_MultiDeviceResponsive,
  Shot22_DeclarativeAdaptability,
  Shot23_LifelessAudio,
  Shot24_SyncDifficulty,
  Shot25_ProceduralSynthesis,
  Shot26_BroadcastWavCompute,
  Shot27_WhooshesAndTyping,
  Shot28_RisersAndPops,
  Shot29_SyllableProbing,
  Shot30_BreathingBuffer,
  Shot31_GoogleLyriaScore,
  Shot32_EbuR128Broadcast,
  Shot33_PristineClarity,
  Shot34_AntigravityOrchestration,
  Shot35_KeyframeBottleneck,
  Shot36_ProgrammaticCompilation,
  Shot37_MeanArtDirector,
  Shot38_HeadlessChromiumVlm,
  Shot39_DefectInspectionHud,
  Shot40_AstAutoPatching,
  Shot41_SoftwareDrivenMedia,
  Shot42_VersionControlledMedia,
  Shot43_InfinitelyScalable,
  Shot44_CodeOnceCompileEverywhere,
  Shot45_ProductionWorkloads,
  Shot46_ChunkedRendering,
  Shot47_SpeedBenchmark,
  Shot48_EbuR128Standard,
  Shot49_CliInit,
  Shot50_ComponentsAndTelemetry,
  Shot51_OpenSourceAnnouncement,
  Shot52_GithubRepo,
  Shot53_OfficialLab,
  Shot54_CallToAction,
  Shot55_GrandFinale,
};

export const ReaExplainerLongForm: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#050711' }}>
      {/* =====================================================================
          5-ACT DYNAMIC FLOATING WATERMARK HUDS & BRANDING
          ===================================================================== */}
      <Sequence from={0} durationInFrames={1729}>
        <UniversalBrandingOverlay actTitle="THE AI VIDEO CRISIS" actNumber={1} />
      </Sequence>
      <Sequence from={1729} durationInFrames={1786}>
        <UniversalBrandingOverlay actTitle="FRAME TIMELINE & PHYSICS" actNumber={2} />
      </Sequence>
      <Sequence from={3515} durationInFrames={1788}>
        <UniversalBrandingOverlay actTitle="PROCEDURAL AUDIO & SYNC" actNumber={3} />
      </Sequence>
      <Sequence from={5303} durationInFrames={1776}>
        <UniversalBrandingOverlay actTitle="AUTONOMOUS AGENTS & QA" actNumber={4} />
      </Sequence>
      <Sequence from={7079} durationInFrames={1921}>
        <UniversalBrandingOverlay actTitle="OPEN SOURCE & FUTURE" actNumber={5} />
      </Sequence>

      {/* =====================================================================
          55 PHRASE-LOCKED SEQUENTIAL SHOTS
          Each shot has its exact spoken audio, phrase caption bar, and topic
          animation beginning at the EXACT SAME FRAME. Zero desync drift.
          ===================================================================== */}
      {timelineData.shots.map((shot) => {
        const ShotComp = SHOT_COMPONENTS[shot.component];
        if (!ShotComp) return null;

        return (
          <Sequence
            key={shot.id}
            from={shot.startFrame}
            durationInFrames={shot.durationInFrames}
          >
            <ShotComp />
            <Audio src={staticFile(shot.audioFile)} volume={1.0} />
          </Sequence>
        );
      })}

      {/* =====================================================================
          CONTINUOUS DYNAMIC BACKGROUND SCORE (Google Lyria Minimal Tech Pulse)
          ===================================================================== */}
      <Sequence from={0} durationInFrames={9000}>
        <Audio
          src={staticFile('audio/music_library/minimal_tech_pulse_125bpm.wav')}
          volume={0.12}
          loop
        />
      </Sequence>
    </AbsoluteFill>
  );
};
