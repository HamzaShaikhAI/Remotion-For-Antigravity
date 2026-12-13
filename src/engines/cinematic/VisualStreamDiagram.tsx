import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { useBrandTheme } from '../design/BrandContext';
import { hexToRgba, mixHex } from '../design/BrandThemeSolver';
import {
  CINEMATIC_SPRINGS,
  Point2D,
  clamp01,
  clampWordBoundary,
  deterministicPulse,
  evalCubicBezier2D,
  evalCubicBezierTangent,
} from './KineticMotionCurves';

export type StreamNodeTone = 'accent' | 'success' | 'warn' | 'danger' | 'neutral';

export interface StreamNode {
  id: string;
  /** Concise node pill label (strictly clamped at word boundary to <= 3 words). */
  label: string;
  /** Optional tiny status sublabel (strictly clamped to <= 3 words). */
  sublabel?: string;
  /** X coordinate: [0..100] percent when coordMode='percent', or viewBox px. */
  x: number;
  /** Y coordinate: [0..100] percent when coordMode='percent', or viewBox px. */
  y: number;
  /** Optional compact glyph or code tag shown inside leading pill badge. */
  icon?: string;
  /** Semantic tone using active BrandContext colors. */
  tone?: StreamNodeTone;
  /** Optional explicit hex color override. */
  color?: string;
  /** Optional entrance frame override. */
  enterFrame?: number;
  /** Explicit frame triggers emitting expanding sonar rings. */
  pulseAtFrames?: number[];
  /** Continuous subtle sonar breathing ring. Default false. */
  continuousSonar?: boolean;
}

export interface StreamEdge {
  id?: string;
  from: string;
  to: string;
  /** Perpendicular Bezier bow offset in viewBox units. Auto-curved if omitted. */
  curveOffset?: number;
  /** Primary stroke & packet color override. */
  color?: string;
  /** Secondary stroke gradient stop color. */
  secondaryColor?: string;
  /** Frame when self-drawing stroke begins. */
  startFrame?: number;
  /** Concurrent glowing packets looping along this Bezier curve. Default 1. */
  packetCount?: number;
  /** Frame period for one complete packet traversal. Default 72. */
  packetPeriodFrames?: number;
  /** Optional <=3-word edge pill at curve midpoint. */
  label?: string;
  /** Emits reverse return packet wave. Default false. */
  bidirectional?: boolean;
}

export interface VisualStreamDiagramProps {
  nodes: StreamNode[];
  edges: StreamEdge[];
  /** Coordinate mode for node x/y: 'percent' [0..100] (responsive) or 'viewbox'. Default 'percent'. */
  coordMode?: 'percent' | 'viewbox';
  /** Internal SVG viewBox width. Default 1200. */
  viewBoxWidth?: number;
  /** Internal SVG viewBox height. Default 680. */
  viewBoxHeight?: number;
  /** Maximum node pill width in px. Default 230. */
  nodeWidthPx?: number;
  /** Renders multi-segment glowing trailing wake behind each moving packet. Default true. */
  showPacketWake?: boolean;
  /** Emits sonar ring pulses automatically when packets arrive at destination nodes. Default true. */
  sonarOnPacketArrival?: boolean;
  /** Optional compact title pill at top-left (<= 4 words). */
  title?: string;
  style?: React.CSSProperties;
}

interface ComputedBezier {
  p0: Point2D;
  cp1: Point2D;
  cp2: Point2D;
  p1: Point2D;
  pathD: string;
  midPoint: Point2D;
}

function buildEdgeBezier(
  from: Point2D,
  to: Point2D,
  curveOffset?: number
): ComputedBezier {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = -dy / dist;
  const ny = dx / dist;
  const bow = curveOffset ?? 0;

  let cp1: Point2D;
  let cp2: Point2D;
  if (Math.abs(dx) >= Math.abs(dy)) {
    cp1 = { x: from.x + dx * 0.48 + nx * bow, y: from.y + ny * bow };
    cp2 = { x: to.x - dx * 0.48 + nx * bow, y: to.y + ny * bow };
  } else {
    cp1 = { x: from.x + nx * bow, y: from.y + dy * 0.48 + ny * bow };
    cp2 = { x: to.x + nx * bow, y: to.y - dy * 0.48 + ny * bow };
  }

  const midPoint = evalCubicBezier2D(0.5, from, cp1, cp2, to);
  const pathD = `M ${from.x.toFixed(1)} ${from.y.toFixed(1)} C ${cp1.x.toFixed(1)} ${cp1.y.toFixed(1)}, ${cp2.x.toFixed(1)} ${cp2.y.toFixed(1)}, ${to.x.toFixed(1)} ${to.y.toFixed(1)}`;

  return {
    p0: from,
    cp1,
    cp2,
    p1: to,
    pathD,
    midPoint,
  };
}

/**
 * High-craft animated network / pipeline flow diagram:
 * - Exact normalized `pathLength={1}` self-drawing glowing cubic Bezier connections
 * - Gradient data packets riding exact B(t) Bezier splines with tangent-aligned energy heads & trailing wakes
 * - Concentric pulsing sonar rings on arrival or cue triggers
 * - Crisp glassmorphic node pills strictly clamped to <= 3 words (`AGENTS.md` §8)
 */
export const VisualStreamDiagram: React.FC<VisualStreamDiagramProps> = ({
  nodes,
  edges,
  coordMode = 'percent',
  viewBoxWidth,
  viewBoxHeight,
  nodeWidthPx = 230,
  showPacketWake = true,
  sonarOnPacketArrival = true,
  title,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const { theme, typeScale } = useBrandTheme();

  const reactId = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const isCompact = width < height;
  const vbWidth = viewBoxWidth ?? (isCompact ? 900 : 1600);
  const vbHeight = viewBoxHeight ?? (isCompact ? 1600 : 900);
  const vbRatioCss = `${vbWidth} / ${vbHeight}`;
  const resolvedNodeMaxW = isCompact ? Math.min(nodeWidthPx, 196) : nodeWidthPx;

  const toneColorMap: Record<StreamNodeTone, string> = {
    accent: theme.colors.accent,
    success: theme.colors.success,
    warn: theme.colors.warn,
    danger: theme.colors.danger,
    neutral: theme.colors.inkMuted,
  };

  const toViewBoxPoint = (n: StreamNode): Point2D =>
    coordMode === 'percent'
      ? { x: (n.x / 100) * vbWidth, y: (n.y / 100) * vbHeight }
      : { x: n.x, y: n.y };

  const nodeMap = React.useMemo(() => {
    const map = new Map<string, { node: StreamNode; pt: Point2D; color: string }>();
    nodes.forEach((node) => {
      map.set(node.id, {
        node,
        pt: toViewBoxPoint(node),
        color: node.color ?? toneColorMap[node.tone ?? 'accent'],
      });
    });
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes, coordMode, vbWidth, vbHeight, theme.presetId]);

  // Track packet arrival intensity per target node so arrival triggers sonar bursts
  const arrivalPulseByNode = new Map<string, number>();

  const renderedEdges = edges.map((edge, idx) => {
    const fromEntry = nodeMap.get(edge.from);
    const toEntry = nodeMap.get(edge.to);
    if (!fromEntry || !toEntry) return null;

    const bezier = buildEdgeBezier(fromEntry.pt, toEntry.pt, edge.curveOffset);
    const edgeStart = edge.startFrame ?? 8 + idx * 6;
    const drawP = spring({
      frame: Math.max(0, frame - edgeStart),
      fps,
      config: CINEMATIC_SPRINGS.dataPulse,
    });
    const clampedDraw = clamp01(drawP);
    const strokeStart = edge.color ?? fromEntry.color;
    const strokeEnd = edge.secondaryColor ?? toEntry.color;
    const gradId = `stream-grad-${reactId}-${idx}`;

    const packetCount = Math.max(1, edge.packetCount ?? 1);
    const period = Math.max(24, edge.packetPeriodFrames ?? 72);
    const packetsActive = clampedDraw > 0.72;

    const packets: Array<{
      key: string;
      phase: number;
      reverse: boolean;
      color: string;
    }> = [];

    if (packetsActive) {
      for (let p = 0; p < packetCount; p++) {
        const phase = ((frame - edgeStart + p * (period / packetCount)) % period) / period;
        const safePhase = phase < 0 ? phase + 1 : phase;
        packets.push({
          key: `fwd-${p}`,
          phase: safePhase,
          reverse: false,
          color: strokeEnd,
        });
        if (safePhase > 0.88 && sonarOnPacketArrival) {
          const hitProgress = clamp01((safePhase - 0.88) / 0.12);
          const prevVal = arrivalPulseByNode.get(edge.to) ?? 0;
          arrivalPulseByNode.set(edge.to, Math.max(prevVal, 1 - hitProgress * 0.25));
        }
      }
      if (edge.bidirectional) {
        const revPhase = ((frame - edgeStart + period * 0.5) % period) / period;
        const safeRev = revPhase < 0 ? revPhase + 1 : revPhase;
        packets.push({
          key: 'rev-0',
          phase: safeRev,
          reverse: true,
          color: strokeStart,
        });
        if (safeRev > 0.88 && sonarOnPacketArrival) {
          const prevVal = arrivalPulseByNode.get(edge.from) ?? 0;
          arrivalPulseByNode.set(edge.from, Math.max(prevVal, 0.9));
        }
      }
    }

    const edgeLabel = edge.label ? clampWordBoundary(edge.label, 3, 20) : undefined;

    return (
      <g key={edge.id ?? `${edge.from}-${edge.to}-${idx}`}>
        <defs>
          <linearGradient
            id={gradId}
            gradientUnits="userSpaceOnUse"
            x1={bezier.p0.x}
            y1={bezier.p0.y}
            x2={bezier.p1.x}
            y2={bezier.p1.y}
          >
            <stop offset="0%" stopColor={strokeStart} />
            <stop offset="100%" stopColor={strokeEnd} />
          </linearGradient>
        </defs>

        {/* Subtle Ambient Base Track */}
        <path
          d={bezier.pathD}
          fill="none"
          stroke={hexToRgba(strokeStart, theme.isDark ? 0.14 : 0.12)}
          strokeWidth={4}
          strokeLinecap="round"
        />

        {/* Self-Drawing Glowing Bezier Cable using exact normalized pathLength={1} */}
        <path
          d={bezier.pathD}
          pathLength={1}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={2.8}
          strokeLinecap="round"
          strokeDasharray={1}
          strokeDashoffset={1 - clampedDraw}
          style={{
            filter: `drop-shadow(0 0 8px ${hexToRgba(strokeEnd, theme.isDark ? 0.55 : 0.35)})`,
          }}
        />

        {/* Moving Gradient Data Packets + Luminous Trailing Wakes */}
        {packets.map((pkt) => {
          const tHead = pkt.reverse ? 1 - pkt.phase : pkt.phase;
          const headPt = evalCubicBezier2D(tHead, bezier.p0, bezier.cp1, bezier.cp2, bezier.p1);
          const tangent = evalCubicBezierTangent(tHead, bezier.p0, bezier.cp1, bezier.cp2, bezier.p1);
          const dirAngleDeg =
            ((Math.atan2(tangent.y, tangent.x) * 180) / Math.PI) + (pkt.reverse ? 180 : 0);
          const wakeSteps = showPacketWake ? 7 : 0;

          return (
            <g key={pkt.key}>
              {Array.from({ length: wakeSteps }).map((_, stepIdx) => {
                const k = stepIdx + 1;
                const delta = k * 0.022 * (pkt.reverse ? -1 : 1);
                const tTail = tHead - delta;
                if (tTail < 0 || tTail > 1) return null;
                const pt = evalCubicBezier2D(tTail, bezier.p0, bezier.cp1, bezier.cp2, bezier.p1);
                const ratio = 1 - k / (wakeSteps + 1);
                return (
                  <circle
                    key={k}
                    cx={pt.x}
                    cy={pt.y}
                    r={2.2 + ratio * 3.4}
                    fill={pkt.color}
                    opacity={ratio * 0.58}
                  />
                );
              })}

              {/* Outer Energy Bloom */}
              <circle cx={headPt.x} cy={headPt.y} r={11} fill={hexToRgba(pkt.color, 0.28)} />
              {/* Tangent-Aligned Luminous Energy Capsule */}
              <g transform={`translate(${headPt.x.toFixed(2)}, ${headPt.y.toFixed(2)}) rotate(${dirAngleDeg.toFixed(1)})`}>
                <rect
                  x={-8}
                  y={-3.6}
                  width={16}
                  height={7.2}
                  rx={3.6}
                  fill="#FFFFFF"
                  stroke={pkt.color}
                  strokeWidth={1.8}
                  style={{
                    filter: `drop-shadow(0 0 8px ${pkt.color})`,
                  }}
                />
              </g>
            </g>
          );
        })}

        {/* Optional Edge Micro-Badge (<= 3 words) */}
        {edgeLabel && clampedDraw > 0.82 && (
          <g transform={`translate(${bezier.midPoint.x.toFixed(1)}, ${bezier.midPoint.y.toFixed(1)})`}>
            <rect
              x={-58}
              y={-13}
              width={116}
              height={26}
              rx={13}
              fill={theme.isDark ? 'rgba(13, 19, 34, 0.94)' : 'rgba(255, 255, 255, 0.95)'}
              stroke={hexToRgba(strokeEnd, 0.45)}
              strokeWidth={1.2}
            />
            <text
              x={0}
              y={4}
              textAnchor="middle"
              fill={theme.isDark ? '#E2E8F0' : theme.colors.ink}
              fontSize={12}
              fontFamily={theme.typography.monoFont}
              fontWeight={700}
            >
              {edgeLabel}
            </text>
          </g>
        )}
      </g>
    );
  });

  const safeTitle = title ? clampWordBoundary(title, 4, 34) : undefined;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        containerType: 'size',
        overflow: 'hidden',
        ...style,
      }}
    >
      {/* Optional Top-Left Stream Header Pill (<= 4 words) */}
      {safeTitle && (
        <div
          style={{
            position: 'absolute',
            top: 18,
            left: 22,
            zIndex: 20,
            maxWidth: 340,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            padding: '6px 14px',
            borderRadius: 999,
            backgroundColor: hexToRgba(theme.colors.surface, theme.isDark ? 0.85 : 0.92),
            border: `1px solid ${theme.colors.borderStrong}`,
            color: theme.colors.inkMuted,
            fontFamily: theme.typography.monoFont,
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          {safeTitle}
        </div>
      )}

      {/* Aspect-locked stage keeps SVG viewBox & HTML % nodes mathematically co-registered */}
      <div
        style={{
          position: 'relative',
          aspectRatio: vbRatioCss,
          width: `min(100cqw, calc(100cqh * ${vbWidth} / ${vbHeight}))`,
          height: `min(100cqh, calc(100cqw * ${vbHeight} / ${vbWidth}))`,
          maxWidth: '100%',
          maxHeight: '100%',
        }}
      >
      {/* Responsive SVG Connections & Gradient Packet Wakes */}
      <svg
        viewBox={`0 0 ${vbWidth} ${vbHeight}`}
        preserveAspectRatio="xMidYMid meet"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      >
        {renderedEdges}
      </svg>

      {/* Pixel-Perfect Circular Sonar Pulses Anchored at Node Centers */}
      {nodes.map((node, i) => {
        const entry = nodeMap.get(node.id);
        if (!entry) return null;

        const nodeColor = entry.color;
        const enterFrame = node.enterFrame ?? i * 5;
        if (frame < enterFrame) return null;

        const leftCss =
          coordMode === 'percent' ? `${node.x}%` : `${((node.x / vbWidth) * 100).toFixed(3)}%`;
        const topCss =
          coordMode === 'percent' ? `${node.y}%` : `${((node.y / vbHeight) * 100).toFixed(3)}%`;

        const explicitRings: number[] = [];
        (node.pulseAtFrames ?? []).forEach((pf) => {
          const elapsed = frame - pf;
          if (elapsed >= 0 && elapsed <= 32) {
            explicitRings.push(elapsed / 32);
          }
        });

        const arrivalStrength = arrivalPulseByNode.get(node.id) ?? 0;
        const breathPhase = node.continuousSonar ? ((frame + i * 18) % 60) / 60 : -1;

        const renderRing = (key: string, radiusPx: number, opacityVal: number, strokePx: number) => (
          <div
            key={key}
            style={{
              position: 'absolute',
              left: leftCss,
              top: topCss,
              width: radiusPx * 2,
              height: radiusPx * 2,
              marginLeft: -radiusPx,
              marginTop: -radiusPx,
              borderRadius: '50%',
              border: `${strokePx.toFixed(2)}px solid ${nodeColor}`,
              opacity: opacityVal,
              pointerEvents: 'none',
              zIndex: 5,
            }}
          />
        );

        return (
          <React.Fragment key={`sonar-${node.id}`}>
            {explicitRings.map((p, rIdx) =>
              renderRing(`exp-${rIdx}`, 34 + p * 74, (1 - p) * 0.72, 2.4 * (1 - p) + 0.6)
            )}
            {arrivalStrength > 0.05 &&
              renderRing(
                'arr',
                36 + (1 - arrivalStrength) * 58,
                arrivalStrength * 0.68,
                2.2
              )}
            {breathPhase >= 0 &&
              renderRing(
                'breath',
                32 + breathPhase * 56,
                (1 - breathPhase) * 0.45,
                1.6
              )}
          </React.Fragment>
        );
      })}

      {/* Crisp Glassmorphic Node Pills (<= 3 words, settled at 1.0x clarity) */}
      {nodes.map((node, i) => {
        const entry = nodeMap.get(node.id);
        if (!entry) return null;

        const enterFrame = node.enterFrame ?? i * 5;
        const enterP = spring({
          frame: Math.max(0, frame - enterFrame),
          fps,
          config: CINEMATIC_SPRINGS.dataPulse,
        });

        if (frame < enterFrame) return null;

        const nodeColor = entry.color;
        const arrivalHit = arrivalPulseByNode.get(node.id) ?? 0;
        const idleGlow = deterministicPulse(frame, fps, 2.8, i * 0.9);
        const settled = enterP > 0.985;
        const slideY = settled ? 0 : (1 - enterP) * 18;
        const pillOpacity = interpolate(enterP, [0, 0.35, 1], [0, 0.9, 1], {
          extrapolateRight: 'clamp',
        });

        const leftCss =
          coordMode === 'percent' ? `${node.x}%` : `${((node.x / vbWidth) * 100).toFixed(3)}%`;
        const topCss =
          coordMode === 'percent' ? `${node.y}%` : `${((node.y / vbHeight) * 100).toFixed(3)}%`;

        const pillLabel = clampWordBoundary(node.label, 3, 24);
        const pillSub = node.sublabel ? clampWordBoundary(node.sublabel, 3, 24) : undefined;

        const borderCol =
          arrivalHit > 0.2
            ? hexToRgba(nodeColor, 0.88)
            : hexToRgba(nodeColor, theme.isDark ? 0.44 : 0.48);

        const bgCol = theme.isDark
          ? hexToRgba(mixHex(theme.colors.surface, nodeColor, 0.08), 0.94)
          : hexToRgba(theme.colors.surface, 0.96);

        return (
          <div
            key={node.id}
            style={{
              position: 'absolute',
              left: leftCss,
              top: topCss,
              maxWidth: resolvedNodeMaxW,
              transform: settled
                ? 'translate(-50%, -50%)'
                : `translate(-50%, calc(-50% + ${slideY.toFixed(1)}px))`,
              opacity: pillOpacity,
              zIndex: 10,
              borderRadius: theme.radii.card,
              backgroundColor: bgCol,
              border: `1.5px solid ${borderCol}`,
              boxShadow: theme.isDark
                ? `inset 0 1px 0 rgba(255,255,255,0.12), 0 2px 6px rgba(0,0,0,0.5), 0 18px 40px rgba(2, 6, 23, 0.65), 0 0 ${Math.round(18 + arrivalHit * 22 + idleGlow * 8)}px ${hexToRgba(
                    nodeColor,
                    0.18 + arrivalHit * 0.28
                  )}`
                : `inset 0 1px 0 rgba(255,255,255,0.95), 0 2px 4px rgba(15,23,42,0.06), 0 14px 32px rgba(15, 23, 42, 0.12), 0 0 ${Math.round(12 + arrivalHit * 16)}px ${hexToRgba(
                    nodeColor,
                    0.14 + arrivalHit * 0.2
                  )}`,
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              boxSizing: 'border-box',
              overflow: 'hidden',
            }}
          >
            {/* Leading Node Orb / Glyph */}
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                backgroundColor: hexToRgba(nodeColor, theme.isDark ? 0.2 : 0.14),
                border: `1px solid ${hexToRgba(nodeColor, 0.5)}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: nodeColor,
                fontFamily: theme.typography.monoFont,
                fontSize: 13,
                fontWeight: 800,
                flexShrink: 0,
              }}
            >
              {node.icon ?? pillLabel.slice(0, 2).toUpperCase()}
            </div>

            {/* Bounded <=3-Word Text Column */}
            <div style={{ minWidth: 0, overflow: 'hidden' }}>
              <div
                style={{
                  fontFamily: theme.typography.headingFont,
                  fontSize: Math.round((isCompact ? 17 : 18) * typeScale),
                  fontWeight: 800,
                  lineHeight: 1.2,
                  color: theme.colors.ink,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {pillLabel}
              </div>
              {pillSub && (
                <div
                  style={{
                    marginTop: 2,
                    fontFamily: theme.typography.monoFont,
                    fontSize: Math.round(12 * typeScale),
                    fontWeight: 600,
                    color: theme.isDark ? nodeColor : theme.colors.inkMuted,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {pillSub}
                </div>
              )}
            </div>
          </div>
        );
      })}
      </div>
    </div>
  );
};
