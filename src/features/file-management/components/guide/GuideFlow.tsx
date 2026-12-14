// @ts-check

// The one React Flow canvas the two guide explainers share. It is loaded
// lazily by `GuideVisuals`, so `@xyflow/react` and its stylesheet stay out of
// the file-management page chunk. Nodes are a custom type so the theme tokens
// win over the library skin; the handles an edge needs are invisible.

import { Fragment, useMemo } from 'react';
import {
  Background,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import { useReducedMotion } from 'framer-motion';
import '@xyflow/react/dist/style.css';
import {
  FMX_VIZ_FLOW_SHELL_CLASS,
  FMX_VIZ_NODE_CLASS,
  FMX_VIZ_NODE_CODE_CLASS,
  FMX_VIZ_NODE_LABEL_CLASS,
  fmxVizCodeTone,
  fmxVizNodeTone,
  fmxVizStroke,
} from '../../fmxStyles';
import type { VizGraph, VizSide } from '../../guide/vizModel';

interface FmxNodeData extends Record<string, unknown> {
  label: string;
  code?: string;
  tone: string;
  ghost?: boolean;
}

/** Handles only anchor the arrows; a visible tap target would just be noise. */
const HANDLE_STYLE = {
  width: 4,
  height: 4,
  opacity: 0,
  border: 'none',
  background: 'transparent',
} as const;

const SIDES: readonly { id: VizSide; position: Position }[] = [
  { id: 'top', position: Position.Top },
  { id: 'right', position: Position.Right },
  { id: 'bottom', position: Position.Bottom },
  { id: 'left', position: Position.Left },
];

function FmxBox({ data }: NodeProps<Node<FmxNodeData>>) {
  return (
    <div className={`${FMX_VIZ_NODE_CLASS} ${fmxVizNodeTone(data.tone, data.ghost)}`}>
      {SIDES.map((side) => (
        <Fragment key={side.id}>
          <Handle
            id={side.id}
            type="target"
            position={side.position}
            style={HANDLE_STYLE}
            isConnectable={false}
          />
          <Handle
            id={side.id}
            type="source"
            position={side.position}
            style={HANDLE_STYLE}
            isConnectable={false}
          />
        </Fragment>
      ))}
      <span className={FMX_VIZ_NODE_LABEL_CLASS} dir="auto">
        {data.label}
      </span>
      {data.code ? (
        <span className={`${FMX_VIZ_NODE_CODE_CLASS} ${fmxVizCodeTone(data.tone)}`} dir="ltr">
          {data.code}
        </span>
      ) : null}
    </div>
  );
}

const NODE_TYPES = { fmx: FmxBox };

interface GuideFlowProps {
  graph: VizGraph;
  /** Namespace-bound translator, so node captions stay translated. */
  t: (key: string) => string;
  ariaLabel: string;
  height?: number;
}

export default function GuideFlow({ graph, t, ariaLabel, height = 168 }: GuideFlowProps) {
  const reduceMotion = useReducedMotion();

  const nodes = useMemo<Node<FmxNodeData>[]>(
    () => graph.nodes.map((node) => ({
      id: node.id,
      type: 'fmx',
      position: { x: node.x, y: node.y },
      data: {
        label: t(node.labelKey),
        code: node.code,
        tone: node.tone,
        ghost: node.ghost,
      },
      draggable: false,
    })),
    [graph, t],
  );

  const edges = useMemo<Edge[]>(
    () => graph.edges.map((edge) => ({
      id: edge.id,
      source: edge.from,
      target: edge.to,
      sourceHandle: edge.fromSide,
      targetHandle: edge.toSide,
      type: 'smoothstep',
      label: edge.labelKey ? t(edge.labelKey) : undefined,
      animated: !reduceMotion && Boolean(edge.dashed),
      style: {
        stroke: fmxVizStroke(edge.tone),
        strokeWidth: edge.tone === 'plain' ? 1.25 : 1.75,
        ...(edge.dashed ? { strokeDasharray: '4 3' } : {}),
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: fmxVizStroke(edge.tone),
        width: 14,
        height: 14,
      },
      labelStyle: { fill: 'var(--color-text-muted)', fontSize: 9, fontWeight: 600 },
      labelBgStyle: { fill: 'var(--color-surface)' },
      labelBgPadding: [3, 1],
    })),
    [graph, t, reduceMotion],
  );

  return (
    <div
      className={FMX_VIZ_FLOW_SHELL_CLASS}
      style={{ height }}
      dir="ltr"
      role="img"
      aria-label={ariaLabel}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={NODE_TYPES}
        fitView
        fitViewOptions={{ padding: 0.22, maxZoom: 1.1 }}
        onInit={(instance) => { requestAnimationFrame(() => instance.fitView({ padding: 0.22, maxZoom: 1.1 })); }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        zoomOnScroll={false}
        zoomOnPinch={false}
        zoomOnDoubleClick={false}
        panOnDrag={false}
        preventScrolling={false}
        proOptions={{ hideAttribution: false }}
      >
        <Background gap={16} size={1} color="var(--color-border)" />
      </ReactFlow>
    </div>
  );
}
