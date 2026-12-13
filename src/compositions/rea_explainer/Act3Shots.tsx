import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  THEME,
  ShotContainer,
  PhraseCaptionBar,
  TechCard,
} from './SharedComponents';

// =============================================================================
// ACT 3: PROCEDURAL AUDIO SYNTHESIS & VOCAL SYNC (SHOTS 23-33)
// Duration: 1800 Frames (60.0s @ 30fps) | 11 Distinct Phrase-Matched Shots
// =============================================================================

// Shot 23: Lifeless Without Sound (Frames 0-160 / 5.3s)
export const Shot23_LifelessAudio: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
          <div
            style={{
              width: 100,
              height: 100,
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 51, 102, 0.15)',
              border: `2px solid ${THEME.accentRose}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={THEME.accentRose} strokeWidth="2">
              <line x1="1" y1="1" x2="23" y2="23" />
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            </svg>
          </div>
          <h1 style={{ fontSize: 52, fontWeight: 900, color: '#FFFFFF', margin: 0, textAlign: 'center' }}>
            Animation Without Sound is Lifeless
          </h1>
          <p style={{ fontSize: 20, color: THEME.textSecondary, margin: 0 }}>
            Visuals only account for 50% of the cinematic perceptual experience.
          </p>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="A visually stunning animation without sound is lifeless."
        highlightWords={['visually', 'stunning', 'animation', 'without', 'sound', 'lifeless.']}
      />
    </ShotContainer>
  );
};

// Shot 24: Audio Sync Difficulty (Frames 160-320 / 5.3s)
export const Shot24_SyncDifficulty: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="Desynchronization Drift Hazard" badge="AI AGENT PROBLEM" width={860}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 20px', backgroundColor: 'rgba(255,51,102,0.1)', borderRadius: 12, border: '1px solid rgba(255,51,102,0.3)' }}>
              <span style={{ color: '#FFFFFF', fontWeight: 700 }}>Voice Track Duration</span>
              <span style={{ color: THEME.accentRose, fontWeight: 800, fontFamily: 'monospace' }}>51.86s (1556 frames)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 20px', backgroundColor: 'rgba(255,51,102,0.1)', borderRadius: 12, border: '1px solid rgba(255,51,102,0.3)' }}>
              <span style={{ color: '#FFFFFF', fontWeight: 700 }}>Hardcoded Visual Sequence</span>
              <span style={{ color: THEME.accentRose, fontWeight: 800, fontFamily: 'monospace' }}>45.00s (1350 frames)</span>
            </div>
            <div style={{ padding: '12px 20px', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 10, textAlign: 'center', color: THEME.accentRose, fontWeight: 800, fontFamily: 'monospace' }}>
              CRITICAL DRIFT: +6.86s (206 FRAMES CLIP ERROR)
            </div>
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="Yet audio synchronization is notoriously difficult for autonomous agents."
        highlightWords={['audio', 'synchronization', 'notoriously', 'difficult', 'autonomous', 'agents.']}
      />
    </ShotContainer>
  );
};

// Shot 25: Mathematical Procedural Sound Synthesis (Frames 320-480 / 5.3s)
export const Shot25_ProceduralSynthesis: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="Mathematical Sound Synthesis DSP Pipeline" badge="DSP ENGINE" width={960}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 0' }}>
            <div style={{ padding: '16px 20px', backgroundColor: 'rgba(0,245,255,0.1)', border: `1px solid ${THEME.borderCyan}`, borderRadius: 12, textAlign: 'center' }}>
              <div style={{ color: THEME.accentCyan, fontWeight: 800 }}>Oscillator</div>
              <div style={{ color: THEME.textMuted, fontSize: 12 }}>Sine / Triangle / Noise</div>
            </div>
            <span style={{ color: THEME.accentCyan, fontSize: 24 }}>➔</span>
            <div style={{ padding: '16px 20px', backgroundColor: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.4)', borderRadius: 12, textAlign: 'center' }}>
              <div style={{ color: THEME.accentEmerald, fontWeight: 800 }}>ADSR Envelope</div>
              <div style={{ color: THEME.textMuted, fontSize: 12 }}>Attack Decay Sustain Release</div>
            </div>
            <span style={{ color: THEME.accentCyan, fontSize: 24 }}>➔</span>
            <div style={{ padding: '16px 20px', backgroundColor: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.4)', borderRadius: 12, textAlign: 'center' }}>
              <div style={{ color: THEME.accentPurple, fontWeight: 800 }}>Biquad Filter</div>
              <div style={{ color: THEME.textMuted, fontSize: 12 }}>Lowpass Resonance</div>
            </div>
            <span style={{ color: THEME.accentCyan, fontSize: 24 }}>➔</span>
            <div style={{ padding: '16px 20px', backgroundColor: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.4)', borderRadius: 12, textAlign: 'center' }}>
              <div style={{ color: THEME.accentAmber, fontWeight: 800 }}>Broadcast WAV</div>
              <div style={{ color: THEME.textMuted, fontSize: 12 }}>44.1kHz 24-bit PCM</div>
            </div>
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="To solve this, REA incorporates a mathematical procedural sound synthesis engine."
        highlightWords={['mathematical', 'procedural', 'sound', 'synthesis', 'engine.']}
      />
    </ShotContainer>
  );
};

// Shot 26: 44.1 kHz Broadcast WAV Computation (Frames 480-640 / 5.3s)
export const Shot26_BroadcastWavCompute: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
          <div style={{ padding: '6px 20px', borderRadius: 20, backgroundColor: 'rgba(0,245,255,0.15)', border: `1px solid ${THEME.borderCyan}`, color: THEME.accentCyan, fontSize: 14, fontWeight: 800, fontFamily: 'monospace' }}>
            ZERO EXTERNAL DEPENDENCIES
          </div>
          <h1 style={{ fontSize: 56, fontWeight: 900, color: '#FFFFFF', margin: 0, textAlign: 'center' }}>
            Deterministic 44.1 kHz WAV Synthesis
          </h1>
          <div style={{ padding: '16px 36px', backgroundColor: THEME.bgCard, borderRadius: 16, border: '1px solid rgba(255,255,255,0.1)', color: THEME.accentEmerald, fontSize: 24, fontWeight: 800, fontFamily: 'monospace' }}>
            44,100 SAMPLES/SEC × 24-BIT STEREO PCM
          </div>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="Without relying on external audio sample packs, REA deterministically computes 44.1 kilohertz broadcast WAV sound effects in real time..."
        highlightWords={['Without', 'sample', 'packs,', '44.1', 'kilohertz', 'broadcast', 'WAV']}
      />
    </ShotContainer>
  );
};

// Shot 27: Whooshes & Keyboard Typing (Frames 640-800 / 5.3s)
export const Shot27_WhooshesAndTyping: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', gap: 32, maxWidth: 1200 }}>
          <TechCard title="Aerodynamic Whoosh SFX" badge="BANDPASS NOISE" width={560}>
            <div style={{ fontSize: 18, color: THEME.accentCyan, fontWeight: 700, marginBottom: 8 }}>
              Frequency Sweep: 200 Hz ➔ 1.2 kHz
            </div>
            <div style={{ fontSize: 14, color: THEME.textSecondary, lineHeight: 1.6 }}>
              Generated dynamically to match camera pans and UI element arrivals with zero audio latency.
            </div>
          </TechCard>
          <TechCard title="Mechanical Typing SFX" badge="TRANSIENT IMPULSE" width={560}>
            <div style={{ fontSize: 18, color: THEME.accentEmerald, fontWeight: 700, marginBottom: 8 }}>
              Cherry MX Blue Acoustic Profile
            </div>
            <div style={{ fontSize: 14, color: THEME.textSecondary, lineHeight: 1.6 }}>
              Locked to exact character-by-character code typing sequences in the terminal viewport.
            </div>
          </TechCard>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="...aerodynamic whooshes, mechanical keyboard typing..."
        highlightWords={['aerodynamic', 'whooshes,', 'mechanical', 'keyboard', 'typing...']}
      />
    </ShotContainer>
  );
};

// Shot 28: Risers and UI Pops (Frames 800-960 / 5.3s)
export const Shot28_RisersAndPops: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', gap: 32, maxWidth: 1200 }}>
          <TechCard title="Resonant Pitch Riser" badge="EXPONENTIAL SWEEP" width={560}>
            <div style={{ fontSize: 18, color: THEME.accentPurple, fontWeight: 700, marginBottom: 8 }}>
              Pitch Climb: 60 Hz ➔ 880 Hz (A5)
            </div>
            <div style={{ fontSize: 14, color: THEME.textSecondary, lineHeight: 1.6 }}>
              Builds cinematic tension before major architectural reveals and climax drops.
            </div>
          </TechCard>
          <TechCard title="Tactile UI Haptic Pop" badge="DAMPED CHIRP" width={560}>
            <div style={{ fontSize: 18, color: THEME.accentAmber, fontWeight: 700, marginBottom: 8 }}>
              Micro-Transient 12ms Duration
            </div>
            <div style={{ fontSize: 14, color: THEME.textSecondary, lineHeight: 1.6 }}>
              Gives physical tactile weight to buttons, cards, and modal dialogs.
            </div>
          </TechCard>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="...resonant risers, and tactile user interface pops."
        highlightWords={['resonant', 'risers,', 'tactile', 'user', 'interface', 'pops.']}
      />
    </ShotContainer>
  );
};

// Shot 29: Syllable Duration Probing (Frames 960-1130 / 5.7s)
export const Shot29_SyllableProbing: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={170}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="Neural TTS Phonetic Alignment Inspector" badge="TIMECODE PROBING" width={960}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { syllable: 'Re-', time: '0.00s - 0.22s', frames: '7 frames' },
              { syllable: 'mo-', time: '0.22s - 0.44s', frames: '7 frames' },
              { syllable: 'tion', time: '0.44s - 0.78s', frames: '10 frames' },
              { syllable: 'En-gine', time: '0.78s - 1.24s', frames: '14 frames' },
            ].map((syl, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 20px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 10 }}>
                <span style={{ fontSize: 18, fontWeight: 800, color: THEME.accentCyan, fontFamily: 'monospace' }}>{syl.syllable}</span>
                <span style={{ fontSize: 15, color: '#FFFFFF', fontFamily: 'monospace' }}>{syl.time}</span>
                <span style={{ fontSize: 14, color: THEME.accentEmerald, fontWeight: 700, fontFamily: 'monospace' }}>{syl.frames}</span>
              </div>
            ))}
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="Furthermore, our audio-first synchronization pipeline probes exact spoken syllable durations from neural text-to-speech models..."
        highlightWords={['audio-first', 'synchronization', 'spoken', 'syllable', 'durations', 'neural', 'TTS']}
      />
    </ShotContainer>
  );
};

// Shot 30: 15-Frame Breathing Buffer (Frames 1130-1300 / 5.7s)
export const Shot30_BreathingBuffer: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={170}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="Audio-Visual Lock Mechanism" badge="15-FRAME BUFFER" width={900}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ flex: 1, padding: 18, backgroundColor: 'rgba(0,245,255,0.15)', borderRadius: 12, border: `1px solid ${THEME.borderCyan}` }}>
                <div style={{ color: THEME.accentCyan, fontWeight: 800, fontSize: 14 }}>SPOKEN VOCAL ENDPOINT</div>
                <div style={{ color: '#FFFFFF', fontSize: 22, fontWeight: 900, marginTop: 4 }}>Frame 1556</div>
              </div>
              <span style={{ color: THEME.accentCyan, fontSize: 24 }}>+</span>
              <div style={{ flex: 1, padding: 18, backgroundColor: 'rgba(16,185,129,0.15)', borderRadius: 12, border: '1px solid rgba(16,185,129,0.4)' }}>
                <div style={{ color: THEME.accentEmerald, fontWeight: 800, fontSize: 14 }}>BREATHING BUFFER</div>
                <div style={{ color: '#FFFFFF', fontSize: 22, fontWeight: 900, marginTop: 4 }}>+15 Frames (0.5s)</div>
              </div>
              <span style={{ color: THEME.accentCyan, fontSize: 24 }}>=</span>
              <div style={{ flex: 1, padding: 18, backgroundColor: 'rgba(168,85,247,0.15)', borderRadius: 12, border: '1px solid rgba(168,85,247,0.4)' }}>
                <div style={{ color: THEME.accentPurple, fontWeight: 800, fontSize: 14 }}>SCENE TRANSITION CUT</div>
                <div style={{ color: '#FFFFFF', fontSize: 22, fontWeight: 900, marginTop: 4 }}>Frame 1571</div>
              </div>
            </div>
            <div style={{ padding: 12, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 8, textAlign: 'center', color: THEME.textSecondary, fontSize: 14 }}>
              Guarantees zero abrupt speech cutoffs or claustrophobic pacing.
            </div>
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="...automatically locking React visual sequences to the voice track with a 15-frame breathing buffer."
        highlightWords={['locking', 'React', 'visual', 'sequences', '15-frame', 'breathing', 'buffer.']}
      />
    </ShotContainer>
  );
};

// Shot 31: Google Lyria Background Scores (Frames 1300-1470 / 5.7s)
export const Shot31_GoogleLyriaScore: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={170}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="AI Music Generation Architecture" badge="GOOGLE LYRIA" width={860}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#FFFFFF' }}>Minimal Tech Pulse 125 BPM</div>
                <div style={{ fontSize: 14, color: THEME.textMuted, marginTop: 2 }}>Synthesized via Google Lyria DeepMind Audio Model</div>
              </div>
              <div style={{ padding: '6px 16px', borderRadius: 20, backgroundColor: 'rgba(0,245,255,0.15)', color: THEME.accentCyan, fontWeight: 800, fontFamily: 'monospace' }}>
                125 BPM LOCKED
              </div>
            </div>
            <div style={{ height: 60, backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: THEME.accentEmerald, fontFamily: 'monospace', fontSize: 14 }}>
                ♫ Dynamic Ducking: -6dB Under Neural Voiceover
              </span>
            </div>
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="Paired with background musical scores generated through Google Lyria..."
        highlightWords={['background', 'musical', 'scores', 'Google', 'Lyria...']}
      />
    </ShotContainer>
  );
};

// Shot 32: EBU R128 Broadcast Loudness (Frames 1470-1640 / 5.7s)
export const Shot32_EbuR128Broadcast: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={170}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TechCard title="International Broadcast Loudness Compliance" badge="EBU R128 / ITU BS.1770" width={900}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            <div style={{ padding: 18, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12, textAlign: 'center' }}>
              <span style={{ fontSize: 13, color: THEME.textMuted }}>INTEGRATED LOUDNESS</span>
              <div style={{ fontSize: 28, fontWeight: 900, color: THEME.accentCyan, marginTop: 6 }}>-14.0 LUFS</div>
              <span style={{ fontSize: 11, color: THEME.accentEmerald }}>YOUTUBE OPTIMAL</span>
            </div>
            <div style={{ padding: 18, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12, textAlign: 'center' }}>
              <span style={{ fontSize: 13, color: THEME.textMuted }}>MAX TRUE PEAK</span>
              <div style={{ fontSize: 28, fontWeight: 900, color: THEME.accentEmerald, marginTop: 6 }}>-1.0 dBTP</div>
              <span style={{ fontSize: 11, color: THEME.accentEmerald }}>ZERO CLIPPING</span>
            </div>
            <div style={{ padding: 18, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12, textAlign: 'center' }}>
              <span style={{ fontSize: 13, color: THEME.textMuted }}>LOUDNESS RANGE</span>
              <div style={{ fontSize: 28, fontWeight: 900, color: THEME.accentPurple, marginTop: 6 }}>6.4 LU</div>
              <span style={{ fontSize: 11, color: THEME.accentPurple }}>HIGH DYNAMIC RANGE</span>
            </div>
          </div>
        </TechCard>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="...the resulting audio landscape is broadcast ready."
        highlightWords={['audio', 'landscape', 'is', 'broadcast', 'ready.']}
      />
    </ShotContainer>
  );
};

// Shot 33: Pristine Vocal Clarity (Frames 1640-1800 / 5.3s)
export const Shot33_PristineClarity: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <ShotContainer durationInFrames={160}>
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
          <div style={{ padding: '6px 20px', borderRadius: 20, backgroundColor: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.4)', color: THEME.accentEmerald, fontSize: 14, fontWeight: 800, fontFamily: 'monospace' }}>
            MASTER QUALITY AUDIO
          </div>
          <h1 style={{ fontSize: 56, fontWeight: 900, color: '#FFFFFF', margin: 0, textAlign: 'center' }}>
            Cinematic Punch &amp; Pristine Vocal Clarity
          </h1>
          <p style={{ fontSize: 20, color: THEME.textSecondary, margin: 0 }}>
            Broadcast-grade acoustic fidelity without manual mastering plugins.
          </p>
        </div>
      </AbsoluteFill>
      <PhraseCaptionBar
        phrase="Zero clipping, cinematic punch, and perfect vocal clarity."
        highlightWords={['Zero', 'clipping,', 'cinematic', 'punch,', 'vocal', 'clarity.']}
      />
    </ShotContainer>
  );
};
