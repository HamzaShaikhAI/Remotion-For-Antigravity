import React, { useEffect, useRef } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export type WebGlShaderKind = 'plasma' | 'refraction' | 'god-rays' | 'datamosh' | 'water-ripples' | 'audio-grid';

export interface WebGlShaderPipelineProps {
  shader: WebGlShaderKind;
  colorA?: string;
  colorB?: string;
  intensity?: number;
  paramA?: number;
  paramB?: number;
  width?: number;
  height?: number;
  mixBlendMode?: React.CSSProperties['mixBlendMode'];
  style?: React.CSSProperties;
}

function hexToVec3(color: string, fallback: [number, number, number]): [number, number, number] {
  const hexMatch = color.trim().match(/^#([0-9a-fA-F]{6})$/);
  if (hexMatch) {
    const val = hexMatch[1];
    return [
      parseInt(val.slice(0, 2), 16) / 255,
      parseInt(val.slice(2, 4), 16) / 255,
      parseInt(val.slice(4, 6), 16) / 255,
    ];
  }
  const rgbMatch = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (rgbMatch) {
    return [Number(rgbMatch[1]) / 255, Number(rgbMatch[2]) / 255, Number(rgbMatch[3]) / 255];
  }
  return fallback;
}

const QUAD_VERT = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const UNIFIED_FRAG = `
  precision mediump float;
  uniform float uTime;
  uniform float uIntensity;
  uniform float uParamA;
  uniform float uParamB;
  uniform vec2 uRes;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform int uKind;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float s = 0.0;
    float w = 0.5;
    for (int i = 0; i < 4; i++) {
      s += w * noise(p);
      p = p * 2.05 + vec2(3.1, 1.7);
      w *= 0.5;
    }
    return s;
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = uv * 2.0 - 1.0;
    p.x *= uRes.x / max(1.0, uRes.y);
    float t = uTime;

    if (uKind == 0) {
      // plasma FBM
      float n1 = fbm(p * 2.2 + vec2(t * 0.45, -t * 0.3));
      float n2 = fbm(p * 3.5 + vec2(n1 * 1.3 - t * 0.25, t * 0.38));
      float arc = exp(-abs(p.y - (n2 - 0.5) * 1.1) * 14.0);
      vec3 col = mix(uColorB, uColorA, n2) + vec3(0.75, 0.92, 1.0) * arc * 0.55;
      float alpha = clamp((n1 * 0.55 + arc * 0.65) * uIntensity, 0.0, 1.0);
      gl_FragColor = vec4(col, alpha);
    } else if (uKind == 1) {
      // chromatic refraction shards
      float shard = sin((p.x * 5.0 + p.y * 3.0) + n_offset(p, t)) * 0.5 + 0.5;
      float disp = abs(shard - 0.5) * 2.0;
      vec3 col = vec3(
        smoothstep(0.35, 0.9, disp + 0.15 * sin(t * 2.0)),
        smoothstep(0.45, 0.95, disp),
        smoothstep(0.3, 0.85, 1.0 - disp + 0.15 * cos(t * 2.0))
      );
      float edge = smoothstep(0.42, 0.95, length(uv - 0.5) * 2.0);
      gl_FragColor = vec4(col * mix(uColorA, uColorB, shard), edge * uIntensity * 0.55);
    } else if (uKind == 2) {
      // volumetric god-rays from top angled origin
      float radAngle = radians(uParamA);
      vec2 lightPos = vec2(cos(radAngle) * 0.65, 0.95);
      vec2 dir = p - lightPos;
      float angle = atan(dir.y, dir.x);
      float rayField = pow(0.5 + 0.5 * sin(angle * (8.0 + uParamB) + t * 0.9), 2.5);
      float beamNoise = fbm(vec2(angle * 4.0, length(dir) * 1.5 - t * 0.5));
      float falloff = smoothstep(2.4, 0.05, length(dir));
      float glow = rayField * (0.55 + 0.45 * beamNoise) * falloff;
      gl_FragColor = vec4(uColorA, clamp(glow * uIntensity, 0.0, 0.92));
    } else if (uKind == 3) {
      // datamosh macroblock delta tears
      vec2 cell = floor(uv * vec2(24.0, 18.0));
      float rnd = hash(cell + floor(t * 15.0));
      float tear = step(0.72, rnd) * step(0.1, uIntensity);
      vec3 rgb = vec3(
        hash(cell + vec2(1.0, floor(t * 15.0))),
        hash(cell + vec2(2.0, floor(t * 15.0))),
        hash(cell + vec2(3.0, floor(t * 15.0)))
      );
      vec3 tint = mix(uColorA, uColorB, rgb.x);
      gl_FragColor = vec4(tint, tear * uIntensity * 0.48);
    } else if (uKind == 4) {
      // SSR wet floor reflection ripple shimmer
      float yNorm = clamp(uv.y, 0.0, 1.0);
      float ripple = sin(p.x * 22.0 + sin(p.y * 14.0 + t * 3.0)) * 0.5 + 0.5;
      float sheen = smoothstep(0.35, 0.95, ripple) * (1.0 - yNorm);
      gl_FragColor = vec4(mix(uColorA, uColorB, ripple), sheen * uIntensity);
    } else {
      // audio-reactive perspective wireframe mesh
      vec2 plane = p / max(0.15, (0.9 - uv.y * 0.72));
      plane.y += t * 1.4;
      float wave = sin(plane.x * 2.2 + t * 3.0) * uParamA;
      vec2 grid = fract(vec2(plane.x, plane.y + wave) * 2.4);
      float line = smoothstep(0.06, 0.0, min(grid.x, grid.y));
      float fade = smoothstep(1.0, 0.12, length(p * vec2(0.8, 1.0)));
      gl_FragColor = vec4(uColorA, clamp(line * fade * uIntensity, 0.0, 0.95));
    }
  }
`;

// GLSL snippet ordered so helper is declared above main cleanly
const FRAG_SOURCE = UNIFIED_FRAG.replace(
  'float n_offset(vec2 p, float t)',
  'float n_offset(vec2 p, float t)'
).replace(
  'float fbm(vec2 p) {',
  'float n_offset(vec2 p, float t) { return noise(p * 3.0 + t * 0.5) * 1.5; }\n  float fbm(vec2 p) {'
);

const KIND_INDEX: Record<WebGlShaderKind, number> = {
  plasma: 0,
  refraction: 1,
  'god-rays': 2,
  datamosh: 3,
  'water-ripples': 4,
  'audio-grid': 5,
};

/**
 * Deterministic 60fps WebGL fragment shader pipeline driven strictly by Remotion frame uniforms.
 */
export const WebGlShaderPipeline: React.FC<WebGlShaderPipelineProps> = ({
  shader,
  colorA = '#38BDF8',
  colorB = '#818CF8',
  intensity = 0.75,
  paramA = 38,
  paramB = 4,
  width,
  height,
  mixBlendMode = 'screen',
  style,
}) => {
  const frame = useCurrentFrame();
  const cfg = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const w = Math.min(960, Math.round((width ?? cfg.width) * 0.5));
  const h = Math.min(960, Math.round((height ?? cfg.height) * 0.5));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: true });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, QUAD_VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SOURCE);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    gl.useProgram(prog);
    const posLoc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.uniform1f(gl.getUniformLocation(prog, 'uTime'), frame / Math.max(1, cfg.fps));
    gl.uniform1f(gl.getUniformLocation(prog, 'uIntensity'), intensity);
    gl.uniform1f(gl.getUniformLocation(prog, 'uParamA'), paramA);
    gl.uniform1f(gl.getUniformLocation(prog, 'uParamB'), paramB);
    gl.uniform2f(gl.getUniformLocation(prog, 'uRes'), canvas.width, canvas.height);
    gl.uniform3fv(gl.getUniformLocation(prog, 'uColorA'), hexToVec3(colorA, [0.22, 0.74, 0.97]));
    gl.uniform3fv(gl.getUniformLocation(prog, 'uColorB'), hexToVec3(colorB, [0.5, 0.55, 0.97]));
    gl.uniform1i(gl.getUniformLocation(prog, 'uKind'), KIND_INDEX[shader]);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    return () => {
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [frame, cfg.fps, shader, colorA, colorB, intensity, paramA, paramB, w, h]);

  return (
    <canvas
      ref={canvasRef}
      width={w}
      height={h}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        mixBlendMode,
        pointerEvents: 'none',
        ...style,
      }}
    />
  );
};
