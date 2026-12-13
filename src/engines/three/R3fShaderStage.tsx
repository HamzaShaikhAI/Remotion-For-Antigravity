import React, { useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import '@react-three/fiber';
import * as THREE from 'three';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';

export type R3fHeroModelKind = 'icosa-core' | 'torus-knot' | 'data-lattice' | 'quad-only';

export interface R3fShaderStageProps {
  shader?: 'plasma' | 'aurora' | 'holo-grid';
  model?: R3fHeroModelKind;
  colorA?: string;
  colorB?: string;
  intensity?: number;
  orbitSpeed?: number;
  bassEnergy?: number;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
}

const VERT_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uBass;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uMode;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv * 2.0 - 1.0;
    float dist = length(uv);
    float t = uTime * 0.55;

    if (uMode > 1.5) {
      // Holo perspective wireframe grid glow
      vec2 gp = fract(vUv * vec2(18.0, 12.0) + vec2(0.0, t * 0.6));
      float line = smoothstep(0.05, 0.0, min(gp.x, gp.y));
      float horizon = smoothstep(0.95, 0.15, dist);
      vec3 col = mix(uColorB, uColorA, 0.5 + 0.5 * sin(t + vUv.y * 4.0));
      gl_FragColor = vec4(col * line * horizon * (0.7 + uBass * 0.6), line * horizon * uIntensity);
      return;
    }

    float n1 = fbm(uv * 2.1 + vec2(t * 0.4, -t * 0.3));
    float n2 = fbm(uv * 3.4 + vec2(n1 * 1.4 - t * 0.25, t * 0.35));
    float ribbon = smoothstep(0.28, 0.88, n2);
    float vignette = smoothstep(1.35, 0.15, dist);

    vec3 col = mix(uColorB * 0.45, uColorA, ribbon);
    col += uColorA * (uBass * 0.22) * smoothstep(0.65, 0.0, dist);
    float alpha = clamp((ribbon * 0.72 + 0.18) * vignette * uIntensity, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

const ShaderBackdropAndHero: React.FC<{
  shader: 'plasma' | 'aurora' | 'holo-grid';
  model: R3fHeroModelKind;
  colorA: string;
  colorB: string;
  intensity: number;
  orbitSpeed: number;
  bassEnergy: number;
  frame: number;
  fps: number;
}> = ({ shader, model, colorA, colorB, intensity, orbitSpeed, bassEnergy, frame, fps }) => {
  const enter = spring({ frame, fps, config: { damping: 20, stiffness: 120 } });
  const t = frame / Math.max(1, fps);

  const uniforms = useMemo(
    () => ({
      uTime: { value: t },
      uIntensity: { value: intensity },
      uBass: { value: bassEnergy },
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
      uMode: { value: shader === 'holo-grid' ? 2.0 : shader === 'aurora' ? 1.0 : 0.0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  uniforms.uTime.value = t;
  uniforms.uIntensity.value = intensity;
  uniforms.uBass.value = bassEnergy;
  uniforms.uColorA.value.set(colorA);
  uniforms.uColorB.value.set(colorB);
  uniforms.uMode.value = shader === 'holo-grid' ? 2.0 : shader === 'aurora' ? 1.0 : 0.0;

  const rotY = t * orbitSpeed * 0.85;
  const rotX = Math.sin(t * 0.9) * 0.32 + 0.24;
  const heroScale = 0.85 + 0.15 * enter + bassEnergy * 0.08;

  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 6, 5]} intensity={1.8} color={colorA} />
      <pointLight position={[-4, -3, 3]} intensity={1.4} color={colorB} />

      <mesh position={[0, 0, -2.5]} scale={[12, 7, 1]}>
        <planeGeometry args={[1, 1, 1, 1]} />
        <shaderMaterial
          vertexShader={VERT_SHADER}
          fragmentShader={FRAG_SHADER}
          uniforms={uniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      {model === 'icosa-core' && (
        <group rotation={[rotX, rotY, 0]} scale={[heroScale, heroScale, heroScale]}>
          <mesh>
            <icosahedronGeometry args={[1.35, 1]} />
            <meshStandardMaterial color={colorA} metalness={0.78} roughness={0.22} emissive={colorB} emissiveIntensity={0.28} />
          </mesh>
          <mesh scale={[1.18, 1.18, 1.18]}>
            <icosahedronGeometry args={[1.35, 1]} />
            <meshBasicMaterial color={colorA} wireframe transparent opacity={0.42} />
          </mesh>
        </group>
      )}

      {model === 'torus-knot' && (
        <mesh rotation={[rotX, rotY, 0]} scale={[heroScale, heroScale, heroScale]}>
          <torusKnotGeometry args={[1.05, 0.34, 128, 24]} />
          <meshStandardMaterial color={colorA} metalness={0.84} roughness={0.18} emissive={colorB} emissiveIntensity={0.35} />
        </mesh>
      )}

      {model === 'data-lattice' && (
        <group rotation={[rotX, rotY, 0]} scale={[heroScale, heroScale, heroScale]}>
          {[-1, 0, 1].map((gx) =>
            [-1, 0, 1].map((gy) => (
              <mesh key={`${gx}-${gy}`} position={[gx * 0.9, gy * 0.9, Math.sin(t * 1.4 + gx + gy) * 0.35]}>
                <boxGeometry args={[0.42, 0.42, 0.42]} />
                <meshStandardMaterial
                  color={(gx + gy) % 2 === 0 ? colorA : colorB}
                  metalness={0.7}
                  roughness={0.25}
                />
              </mesh>
            ))
          )}
        </group>
      )}
    </>
  );
};

/**
 * Deterministic Three.js / React Three Fiber shader + 3D geometry stage powered by @remotion/three.
 * All camera and uniform state derives strictly from Remotion `frame` and `fps`.
 */
export const R3fShaderStage: React.FC<R3fShaderStageProps> = ({
  shader = 'plasma',
  model = 'icosa-core',
  colorA = '#38BDF8',
  colorB = '#818CF8',
  intensity = 0.9,
  orbitSpeed = 0.7,
  bassEnergy = 0.25,
  width,
  height,
  style,
}) => {
  const frame = useCurrentFrame();
  const config = useVideoConfig();
  const w = width ?? config.width;
  const h = height ?? config.height;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', ...style }}>
      <ThreeCanvas width={w} height={h} camera={{ position: [0, 0, 5.2], fov: 45 }}>
        <ShaderBackdropAndHero
          shader={shader}
          model={model}
          colorA={colorA}
          colorB={colorB}
          intensity={intensity}
          orbitSpeed={orbitSpeed}
          bassEnergy={bassEnergy}
          frame={frame}
          fps={config.fps}
        />
      </ThreeCanvas>
    </div>
  );
};
