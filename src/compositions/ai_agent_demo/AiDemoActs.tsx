import React from 'react';
import { Series } from 'remotion';
import { AiDemoMasterComposition, AI_DEMO_ACTS_MANIFEST } from './AiDemoMaster';

export const DemoAct1ColdOpen: React.FC = () => <AiDemoMasterComposition actNumber={1} />;
export const DemoAct2RealAssets: React.FC = () => <AiDemoMasterComposition actNumber={2} />;
export const DemoAct3TypographyFix: React.FC = () => <AiDemoMasterComposition actNumber={3} />;
export const DemoAct4AudioQA: React.FC = () => <AiDemoMasterComposition actNumber={4} />;
export const DemoAct5RenderMCP: React.FC = () => <AiDemoMasterComposition actNumber={5} />;
export const DemoAct6OutroCTA: React.FC = () => <AiDemoMasterComposition actNumber={6} />;

const ACT_COMPONENTS: Record<string, React.FC> = {
  DemoAct1ColdOpen,
  DemoAct2RealAssets,
  DemoAct3TypographyFix,
  DemoAct4AudioQA,
  DemoAct5RenderMCP,
  DemoAct6OutroCTA,
};

export const AiAgentLiveCodeDemo: React.FC = () => (
  <Series>
    {AI_DEMO_ACTS_MANIFEST.map((act) => {
      const Comp = ACT_COMPONENTS[act.id];
      return (
        <Series.Sequence key={act.id} durationInFrames={act.durationInFrames}>
          <Comp />
        </Series.Sequence>
      );
    })}
  </Series>
);
