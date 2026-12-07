import { AnimatePresence, motion } from 'framer-motion';
import type { CSSProperties } from 'react';
import { binaryNodeId } from '../utils/treeLayouts';
import type { TreeSceneLayout } from '../utils/treeLayouts';
import type { TreeNodePosition } from '../../../shared/layout/treeLayout';
import type { BinaryTreeNode, TreeStep, TreeStepRoles } from '../engine/common';
import { ENTER, LEAVE, SETTLE, motionFor } from '../../../shared/motion/sceneMotion';
import { TX_BADGE_CLASS, TX_NODE_TEXT_CLASS, txBinaryCircleClass, txEdgeClass } from '../txStyles';

const CHANGED_KINDS = new Set([
  'insert', 'delete', 'delete-leaf', 'delete-bypass',
  'rotate-left', 'rotate-right', 'balance', 'recolor', 'repair',
]);

export type BinarySceneStep = TreeStep | Record<string, unknown>;

function isBinaryTreeNode(value: unknown): value is BinaryTreeNode {
  return typeof value === 'object' && value !== null && 'value' in value;
}

function readStepFields(step: BinarySceneStep | null | undefined): {
  kind: string;
  roles: TreeStepRoles;
  involved: Array<number | string>;
} {
  if (!step || typeof step !== 'object') return { kind: '', roles: {}, involved: [] };
  const record = step as { kind?: unknown; roles?: unknown; involved?: unknown };
  const kind = typeof record.kind === 'string' ? record.kind : '';
  const roles = record.roles && typeof record.roles === 'object' ? (record.roles as TreeStepRoles) : {};
  const involved = Array.isArray(record.involved) ? (record.involved as Array<number | string>) : [];
  return { kind, roles, involved };
}

function stateFlags(step: BinarySceneStep | null | undefined, value: number): string[] {
  const flags: string[] = [];
  const { kind, roles, involved } = readStepFields(step);
  if (Array.isArray(roles.path) && roles.path.includes(value)) flags.push('is-path');
  if (roles.current === value) flags.push('is-current');
  if (roles.target === value) flags.push('is-target');
  if (kind === 'found' && roles.current === value) flags.push('is-found');
  if ((kind === 'not-found' || kind === 'empty') && roles.target === value) flags.push('is-error');
  if (CHANGED_KINDS.has(kind) && (roles.current === value || involved.includes(value))) {
    flags.push('is-changed');
  }
  return flags;
}

function collectNodes(root: BinaryTreeNode | null, out: BinaryTreeNode[] = []): BinaryTreeNode[] {
  if (!root) return out;
  out.push(root);
  collectNodes(root.left, out);
  collectNodes(root.right, out);
  return out;
}

function collectDepths(
  root: BinaryTreeNode | null,
  depth = 0,
  out: Map<number, number> = new Map(),
): Map<number, number> {
  if (!root) return out;
  out.set(root.value, depth);
  collectDepths(root.left, depth + 1, out);
  collectDepths(root.right, depth + 1, out);
  return out;
}

export interface BinarySceneProps {
  root: BinaryTreeNode | null | unknown;
  layout: TreeSceneLayout;
  step: BinarySceneStep | null | undefined;
  type: string;
  speed: number;
  reduceMotion: boolean | null | undefined;
}

export default function BinaryScene({ root, layout, step, type, speed, reduceMotion }: BinarySceneProps) {
  const binaryRoot = isBinaryTreeNode(root) ? root : null;
  const nodes = collectNodes(binaryRoot);
  const depths = collectDepths(binaryRoot);
  const { roles } = readStepFields(step);
  const path = new Set((roles.path ?? []).map(binaryNodeId));
  const edges: Array<{ id: string; from: TreeNodePosition; to: TreeNodePosition; isPath: boolean }> = [];
  for (const entry of layout.nodes) {
    const from = layout.positions.get(entry.id);
    for (const childId of [entry.left, entry.right]) {
      if (childId === undefined || childId === null) continue;
      const to = layout.positions.get(childId);
      if (from && to) {
        edges.push({ id: `${entry.id}:${childId}`, from, to, isPath: path.has(String(entry.id)) && path.has(String(childId)) });
      }
    }
  }
  const transition = motionFor(speed, Boolean(reduceMotion));

  return (
    <g transform={`translate(${layout.originX} ${layout.originY})`}>
      <g aria-hidden="true">
        {edges.map((edge) => (
          <line
            key={edge.id}
            className={txEdgeClass({ isPath: edge.isPath })}
            x1={edge.from.x}
            y1={edge.from.y}
            x2={edge.to.x}
            y2={edge.to.y}
          />
        ))}
      </g>
      <AnimatePresence initial={false}>
        {nodes.map((node) => {
          const id = binaryNodeId(node.value);
          const position = layout.positions.get(id);
          if (!position) return null;
          const flags = stateFlags(step, node.value);
          const depth = depths.get(node.value) ?? 0;
          const isDepth = flags.length === 0 && node.color !== 'red';
          if (isDepth) flags.push('is-depth');
          const nodeStyle: CSSProperties & Record<`--${string}`, string> = {
            transformBox: 'fill-box',
            transformOrigin: 'center',
            '--depth-color': `var(--chart-${(depth % 8) + 1})`,
          };
          return (
            <motion.g
              key={id}
              initial={ENTER}
              animate={{ opacity: SETTLE.opacity, scale: SETTLE.scale, x: position.x, y: position.y }}
              exit={LEAVE}
              transition={transition}
              style={nodeStyle}
            >
              <circle r="20" className={txBinaryCircleClass({ flags, red: node.color === 'red' })} />
              <text y="1" className={TX_NODE_TEXT_CLASS}>{node.value}</text>
              {type === 'avl' && Number.isInteger(node.height) && (
                <text className={TX_BADGE_CLASS} x="15" y="-14">{node.height}</text>
              )}
            </motion.g>
          );
        })}
      </AnimatePresence>
    </g>
  );
}
