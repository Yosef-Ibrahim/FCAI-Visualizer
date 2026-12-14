// The one React Flow canvas both boards share. Nodes are a custom type so the
// theme tokens win over the library's default node skin, and the handles an edge
// needs are invisible: an edge whose handles cannot be resolved is not drawn at
// all. Each arrow leaves and enters the side of the box facing the other
// transaction, so two opposite arrows bow apart instead of overlapping.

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
  circularLayout,
  cyclicEdgeIds,
  edgeId,
  edgeSides,
  transactionsOf,
  type HandleSide,
  type RelationEdge,
} from '../graphs/graphModel';
import { NOTE_CLASS } from '../chipStyles';
import { cn } from '../../../../lib/utils';

interface TxNodeData extends Record<string, unknown> {
  label: string;
}

/** Handles only anchor the arrows; a visible tap target would just be noise. */
const HANDLE_STYLE = {
  width: 4,
  height: 4,
  opacity: 0,
  border: 'none',
  background: 'transparent',
} as const;

const SIDES: readonly { id: HandleSide; position: Position }[] = [
  { id: 'top', position: Position.Top },
  { id: 'right', position: Position.Right },
  { id: 'bottom', position: Position.Bottom },
  { id: 'left', position: Position.Left },
];

function TxNode({ data }: NodeProps<Node<TxNodeData>>) {
  return (
    <div className="rounded-lg border border-border bg-surface px-2.5 py-1 font-mono text-xs font-bold text-foreground">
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
      {data.label}
    </div>
  );
}

const NODE_TYPES = { tx: TxNode };

const NORMAL_STROKE = 'var(--color-accent)';
const CYCLE_STROKE = 'var(--color-destructive)';

interface RelationGraphProps {
  edges: readonly RelationEdge[];
  /** Message shown in place of the canvas when there is nothing to draw. */
  empty: string;
  height?: number;
}

export default function RelationGraph({ edges, empty, height = 210 }: RelationGraphProps) {
  const reduceMotion = useReducedMotion();

  const layout = useMemo(() => {
    const txs = transactionsOf(edges);
    return { txs, points: circularLayout(txs) };
  }, [edges]);

  const nodes = useMemo<Node<TxNodeData>[]>(
    () => layout.txs.map((tx) => ({
      id: String(tx),
      type: 'tx',
      position: layout.points[tx] ?? { x: 0, y: 0 },
      data: { label: `T${tx}` },
      draggable: false,
    })),
    [layout],
  );

  const flowEdges = useMemo<Edge[]>(() => {
    const cyclic = cyclicEdgeIds(edges);
    return edges.map((edge, index) => {
      const id = edgeId(edge, index);
      const stroke = cyclic.has(id) ? CYCLE_STROKE : NORMAL_STROKE;
      const sides = edgeSides(
        layout.points[edge.from] ?? { x: 0, y: 0 },
        layout.points[edge.to] ?? { x: 0, y: 0 },
      );

      return {
        id,
        source: String(edge.from),
        target: String(edge.to),
        sourceHandle: sides.source,
        targetHandle: sides.target,
        label: edge.item,
        animated: cyclic.has(id) && !reduceMotion,
        style: { stroke, strokeWidth: cyclic.has(id) ? 2 : 1.5 },
        markerEnd: { type: MarkerType.ArrowClosed, color: stroke, width: 16, height: 16 },
        labelStyle: { fill: 'var(--color-text-muted)', fontSize: 10, fontWeight: 600 },
        labelBgStyle: { fill: 'var(--color-surface)' },
        labelBgPadding: [3, 2] as [number, number],
      };
    });
  }, [edges, layout, reduceMotion]);

  if (edges.length === 0) {
    return <p className={cn(NOTE_CLASS, 'py-8 text-center')}>{empty}</p>;
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-surface-2/40" style={{ height }}>
      <ReactFlow
        nodes={nodes}
        edges={flowEdges}
        nodeTypes={NODE_TYPES}
        fitView
        fitViewOptions={{ padding: 0.25 }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        zoomOnScroll={false}
        preventScrolling={false}
        proOptions={{ hideAttribution: false }}
      >
        <Background gap={18} size={1} color="var(--color-border)" />
      </ReactFlow>
    </div>
  );
}
