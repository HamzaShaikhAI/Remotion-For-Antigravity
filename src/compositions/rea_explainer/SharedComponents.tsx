import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

// =============================================================================
// REA EXPLAINER: DESIGN SYSTEM & SHARED MOTION COMPONENTS
// =============================================================================

export const THEME = {
  bgDark: '#050711',
  bgCard: 'rgba(11, 17, 33, 0.92)',
  bgGlass: 'rgba(15, 23, 42, 0.75)',
  accentCyan: '#00F5FF',
  accentEmerald: '#10B981',
  accentRose: '#FF3366',
  accentAmber: '#F59E0B',
  accentPurple: '#A855F7',
  accentBlue: '#3B82F6',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#64748B',
  borderGlass: 'rgba(255, 255, 255, 0.12)',
  borderCyan: 'rgba(0, 245, 255, 0.35)',
};

// -----------------------------------------------------------------------------
// Universal Floating Branding Overlay (Watermark, Channel, Act, Timecode)
// -----------------------------------------------------------------------------
export const UniversalBrandingOverlay: React.FC<{
  actTitle: string;
  actNumber: number;
}> = ({ actTitle, actNumber }) => {
  const frame = useCurrentFrame();
  const timecodeSec = Math.floor(frame / 30);
  const timecodeMin = Math.floor(timecodeSec / 60);
  const remSec = timecodeSec % 60;
  const remFrames = frame % 30;
  const formattedTc = `${String(timecodeMin).padStart(2, '0')}:${String(remSec).padStart(2, '0')}:${String(remFrames).padStart(2, '0')}`;

  return (
    <>
      {/* Top Left: Official Channel Identity */}
      <div
        style={{
          position: 'absolute',
          top: 36,
          left: 48,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          zIndex: 200,
          backgroundColor: 'rgba(5, 7, 17, 0.85)',
          border: '1px solid rgba(0, 245, 255, 0.3)',
          padding: '8px 20px 8px 12px',
          borderRadius: 30,
          backdropFilter: 'blur(12px)',
        }}
      >
        <Img
          src={staticFile('assets/brand/official_hs_logo.png')}
          style={{ width: 36, height: 36, borderRadius: '50%', border: '1px solid rgba(0,245,255,0.5)' }}
        />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ color: '#FFFFFF', fontWeight: 800, fontSize: 16, letterSpacing: '0.04em', fontFamily: 'system-ui, sans-serif' }}>
              Hamza Shaikh AI
            </span>
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: '50%',
                backgroundColor: THEME.accentCyan,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="3.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
          </div>
          <span style={{ color: THEME.accentCyan, fontSize: 12, fontWeight: 600, letterSpacing: '0.06em', fontFamily: 'monospace' }}>
            @HamzaShaikhAI
          </span>
        </div>
      </div>

      {/* Top Right: Act Badge & Timecode */}
      <div
        style={{
          position: 'absolute',
          top: 36,
          right: 48,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          zIndex: 200,
          backgroundColor: 'rgba(5, 7, 17, 0.85)',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          padding: '8px 20px',
          borderRadius: 30,
          backdropFilter: 'blur(12px)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              padding: '2px 8px',
              borderRadius: 6,
              backgroundColor: 'rgba(0, 245, 255, 0.15)',
              border: '1px solid rgba(0, 245, 255, 0.4)',
              color: THEME.accentCyan,
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '0.08em',
              fontFamily: 'monospace',
            }}
          >
            ACT {actNumber}/5
          </div>
          <span style={{ color: '#E2E8F0', fontSize: 13, fontWeight: 700, letterSpacing: '0.04em', fontFamily: 'system-ui, sans-serif' }}>
            {actTitle}
          </span>
        </div>
        <div style={{ width: 1, height: 16, backgroundColor: 'rgba(255,255,255,0.2)' }} />
        <span style={{ color: THEME.accentEmerald, fontSize: 13, fontWeight: 700, letterSpacing: '0.08em', fontFamily: 'monospace' }}>
          {formattedTc}
        </span>
      </div>
    </>
  );
};

// -----------------------------------------------------------------------------
// Shot Container (Camera drift & spring entrance to prevent ANY static frame)
// -----------------------------------------------------------------------------
export const ShotContainer: React.FC<{
  children: React.ReactNode;
  durationInFrames?: number;
}> = ({ children, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: seqDuration } = useVideoConfig();
  const targetDuration = durationInFrames || seqDuration || 150;

  // Subtle continuous cinematic forward push: scale 1.00 -> 1.035 over shot duration
  // Guarantees zero static frames ("not any still frame less than 6 sec")
  const cameraScale = interpolate(frame, [0, targetDuration], [1.0, 1.035], {
    extrapolateRight: 'clamp',
  });

  const enterOpacity = interpolate(frame, [0, 8], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: THEME.bgDark,
        overflow: 'hidden',
        opacity: enterOpacity,
        transform: `scale(${cameraScale})`,
      }}
    >
      {/* Background Architectural Grid Pattern */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `
            radial-gradient(circle at 50% 50%, rgba(0, 245, 255, 0.05) 0%, transparent 70%),
            linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '100% 100%, 64px 64px, 64px 64px',
          opacity: 0.8,
        }}
      />
      {children}
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// Dynamic Phrase Caption Bar (Highlighted spoken keywords in lower third)
// -----------------------------------------------------------------------------
export const PhraseCaptionBar: React.FC<{
  phrase: string;
  highlightWords?: string[];
}> = ({ phrase, highlightWords = [] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterY = spring({
    frame,
    fps,
    config: { mass: 0.5, damping: 14, stiffness: 140 },
  });
  const translateY = interpolate(enterY, [0, 1], [30, 0]);
  const opacity = interpolate(enterY, [0, 1], [0, 1]);

  const words = phrase.split(' ');

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 48,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 150,
        opacity,
        transform: `translateY(${translateY}px)`,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          maxWidth: 1300,
          backgroundColor: 'rgba(5, 7, 17, 0.88)',
          border: '1px solid rgba(0, 245, 255, 0.3)',
          borderRadius: 24,
          padding: '14px 32px',
          backdropFilter: 'blur(16px)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px 10px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
        }}
      >
        {words.map((word, idx) => {
          const cleanWord = word.replace(/[^a-zA-Z0-9]/g, '');
          const isHighlighted = highlightWords.some(
            (hw) => hw.toLowerCase() === cleanWord.toLowerCase()
          );

          return (
            <span
              key={idx}
              style={{
                fontSize: 22,
                fontWeight: isHighlighted ? 800 : 500,
                color: isHighlighted ? THEME.accentCyan : '#FFFFFF',
                letterSpacing: '0.02em',
                fontFamily: 'system-ui, -apple-system, sans-serif',
                textShadow: isHighlighted
                  ? '0 0 12px rgba(0, 245, 255, 0.6)'
                  : 'none',
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// Interactive Tech Card Container
// -----------------------------------------------------------------------------
export const TechCard: React.FC<{
  title: string;
  badge?: string;
  badgeColor?: string;
  borderColor?: string;
  width?: number | string;
  height?: number | string;
  children: React.ReactNode;
}> = ({
  title,
  badge,
  badgeColor = THEME.accentCyan,
  borderColor = THEME.borderGlass,
  width = 720,
  height = 'auto',
  children,
}) => {
  return (
    <div
      style={{
        width,
        height,
        backgroundColor: THEME.bgCard,
        border: `1px solid ${borderColor}`,
        borderRadius: 20,
        overflow: 'hidden',
        boxShadow: '0 24px 48px rgba(0, 0, 0, 0.5)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 24px',
          backgroundColor: 'rgba(255, 255, 255, 0.04)',
          borderBottom: `1px solid ${borderColor}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#FF5F56' }} />
          <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#FFBD2E' }} />
          <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#27C93F' }} />
          <span style={{ marginLeft: 10, color: THEME.textSecondary, fontSize: 14, fontWeight: 700, fontFamily: 'monospace' }}>
            {title}
          </span>
        </div>
        {badge && (
          <span
            style={{
              padding: '3px 10px',
              borderRadius: 6,
              backgroundColor: `${badgeColor}22`,
              border: `1px solid ${badgeColor}66`,
              color: badgeColor,
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '0.06em',
              fontFamily: 'monospace',
            }}
          >
            {badge}
          </span>
        )}
      </div>
      {/* Content */}
      <div style={{ padding: 24, flex: 1, display: 'flex', flexDirection: 'column' }}>
        {children}
      </div>
    </div>
  );
};
