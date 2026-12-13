// @rea-waiver(muted: intentional negative QA defect fixture entry for P3 regression verification)
import React from 'react';
import { AbsoluteFill, Composition, registerRoot } from 'remotion';

/**
 * Isolated entry point to verify BrowserDomAuditor catches low WCAG contrast
 * (#444 on #333), 9:16 text at y=1750px, and >3.0s static dead stretches.
 */
export const QaNegativeDefect9x16: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#333333' }}>
      <div
        style={{
          position: 'absolute',
          left: 80,
          top: 400,
          fontSize: 32,
          color: '#444444',
        }}
      >
        Low Contrast Hold
      </div>
      <div
        style={{
          position: 'absolute',
          left: 80,
          top: 1750,
          fontSize: 34,
          color: '#f8fafc',
        }}
      >
        Bottom Bumper Collision
      </div>
    </AbsoluteFill>
  );
};

export const QaNegativeRoot: React.FC = () => (
  <Composition
    id="QaNegativeDefect9x16"
    component={QaNegativeDefect9x16}
    durationInFrames={135}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(QaNegativeRoot);
