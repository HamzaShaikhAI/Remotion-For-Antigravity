import React from 'react';
import { HybridProofShort } from '../HybridProofShort';
import { Sprint1DocMaster } from './Sprint1DocMaster';
import { SprintDocTimeline } from './Sprint1DocTypes';
import video01Raw from './video01_timeline.json';
import video02Raw from './video02_timeline.json';
import shortPresetsRaw from './short_presets_sprint1.json';

export const VIDEO01_TIMELINE = video01Raw as unknown as SprintDocTimeline;
export const VIDEO02_TIMELINE = video02Raw as unknown as SprintDocTimeline;

export type Sprint1ShortPreset = {
  durationInFrames: number;
  audioDurationSec: number;
  props: React.ComponentProps<typeof HybridProofShort>;
};

export const SPRINT1_SHORT_PRESETS = shortPresetsRaw as unknown as {
  oppo_short05: Sprint1ShortPreset;
  secret_short09: Sprint1ShortPreset;
};

export const Video01AndroidOptimizer: React.FC = () => (
  <Sprint1DocMaster timeline={VIDEO01_TIMELINE} />
);

export const Video02AgentForgeWipe: React.FC = () => (
  <Sprint1DocMaster timeline={VIDEO02_TIMELINE} />
);

export const V1Act1Bottleneck: React.FC = () => <Sprint1DocMaster timeline={VIDEO01_TIMELINE} actNumber={1} />;
export const V1Act2ScopedMCP: React.FC = () => <Sprint1DocMaster timeline={VIDEO01_TIMELINE} actNumber={2} />;
export const V1Act3BootloopShield: React.FC = () => <Sprint1DocMaster timeline={VIDEO01_TIMELINE} actNumber={3} />;
export const V1Act4OppoBenchmarks: React.FC = () => <Sprint1DocMaster timeline={VIDEO01_TIMELINE} actNumber={4} />;
export const V1Act5TermuxQuickstart: React.FC = () => <Sprint1DocMaster timeline={VIDEO01_TIMELINE} actNumber={5} />;

export const V2Act1Threat: React.FC = () => <Sprint1DocMaster timeline={VIDEO02_TIMELINE} actNumber={1} />;
export const V2Act2PermissionTiers: React.FC = () => <Sprint1DocMaster timeline={VIDEO02_TIMELINE} actNumber={2} />;
export const V2Act3VaultIsolation: React.FC = () => <Sprint1DocMaster timeline={VIDEO02_TIMELINE} actNumber={3} />;
export const V2Act4LiveGate: React.FC = () => <Sprint1DocMaster timeline={VIDEO02_TIMELINE} actNumber={4} />;
export const V2Act5PreFlightOutro: React.FC = () => <Sprint1DocMaster timeline={VIDEO02_TIMELINE} actNumber={5} />;

export const VIDEO01_ACTS = [
  { id: 'V1Act1Bottleneck', comp: V1Act1Bottleneck, act: 1 },
  { id: 'V1Act2ScopedMCP', comp: V1Act2ScopedMCP, act: 2 },
  { id: 'V1Act3BootloopShield', comp: V1Act3BootloopShield, act: 3 },
  { id: 'V1Act4OppoBenchmarks', comp: V1Act4OppoBenchmarks, act: 4 },
  { id: 'V1Act5TermuxQuickstart', comp: V1Act5TermuxQuickstart, act: 5 },
] as const;

export const VIDEO02_ACTS = [
  { id: 'V2Act1Threat', comp: V2Act1Threat, act: 1 },
  { id: 'V2Act2PermissionTiers', comp: V2Act2PermissionTiers, act: 2 },
  { id: 'V2Act3VaultIsolation', comp: V2Act3VaultIsolation, act: 3 },
  { id: 'V2Act4LiveGate', comp: V2Act4LiveGate, act: 4 },
  { id: 'V2Act5PreFlightOutro', comp: V2Act5PreFlightOutro, act: 5 },
] as const;

export const Short05OppoA57: React.FC<React.ComponentProps<typeof HybridProofShort>> = (props) => (
  <HybridProofShort {...SPRINT1_SHORT_PRESETS.oppo_short05.props} {...props} />
);

export const Short09SecretScanner: React.FC<React.ComponentProps<typeof HybridProofShort>> = (props) => (
  <HybridProofShort {...SPRINT1_SHORT_PRESETS.secret_short09.props} {...props} />
);
