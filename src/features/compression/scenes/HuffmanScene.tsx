// @ts-check

import { useMemo } from 'react';
import SvgCameraViewport from '@/shared/components/SvgCameraViewport.jsx';
import { computeTreeLayout } from '@/shared/layout/treeLayout.js';
import { useT } from '@/hooks/useT';
import { useLocale } from '@/hooks/useLocale';
import { formatNumber } from '@/i18n/format';
import { bitTail } from '../utils/sceneData';
import {
  leavesFromAdaptiveModel,
  leavesFromCodebook,
  treeFromLeaves,
} from '../utils/huffmanTree';

const NODE_RADIUS = 15;
const LEVEL_HEIGHT = 62;
const GAP = 24;

/**
 * @param {boolean} adaptive
 * @param {object|null} result
 * @param {object[]} steps
 * @param {number} stepIdx
 */
interface HuffmanResult {
  codebook?: Record<string, string>;
  frequencies?: Record<string, number>;
  bits?: string;
  [key: string]: unknown;
}
interface HuffmanStep {
  symbol?: string;
  code?: string;
  bits?: string;
  model?: Array<{ symbol: string | null; code: string; weight?: number; order?: number }>;
  type?: string;
  [key: string]: unknown;
}

function leavesAtStep(adaptive: boolean, result: HuffmanResult | null, steps: HuffmanStep[], stepIdx: number) {
  if (!adaptive) {
    return result?.codebook
      ? leavesFromCodebook(result.codebook, result.frequencies)
      : [];
  }
  for (let index = Math.min(stepIdx, steps.length - 1); index >= 0; index -= 1) {
    const model = steps[index]?.model;
    if (Array.isArray(model) && model.length) return leavesFromAdaptiveModel(model);
  }
  return [{ symbol: 'NYT', code: '', weight: 0 }];
}

/**
 * @param {object} props
 * @param {string} props.algoId
 * @param {object|null} props.result
 * @param {object[]} props.steps
 * @param {number} props.stepIdx
 * @param {object|null} props.step
 */
export default function HuffmanScene({ algoId, result, steps, stepIdx, step }: { algoId: string; result: HuffmanResult | null; steps: HuffmanStep[]; stepIdx: number; step: HuffmanStep | null }) {
  const t = useT();
  const { locale } = useLocale();
  const adaptive = algoId === 'adaptiveHuffman';

  const leaves = leavesAtStep(adaptive, result, steps, stepIdx);

  const tree = useMemo(() => treeFromLeaves(leaves), [leaves]);

  const layout = useMemo(() => {
    if (!tree.rootId) return null;
    return computeTreeLayout({
      nodes: tree.nodes,
      rootId: tree.rootId,
      nodeSize: NODE_RADIUS * 2,
      gap: GAP,
      levelHeight: LEVEL_HEIGHT,
    });
  }, [tree]);

  const byId = useMemo(() => new Map(tree.nodes.map((node) => [node.id, node])), [tree]);
  const activeSymbols = useMemo(() => {
    if (!step) return new Set();
    if (step.type === 'huffman-merge') {
      return new Set([step.left, step.right, step.symbol].filter(Boolean));
    }
    if (typeof step.symbol === 'string') return new Set([step.symbol]);
    return new Set();
  }, [step]);

  const bits = useMemo(() => {
    let text = '';
    if (adaptive) {
      for (let index = 0; index <= stepIdx && index < steps.length; index += 1) {
        if (typeof steps[index].code === 'string' && steps[index].model) text += steps[index].code;
      }
    } else if (typeof step?.bits === 'string') {
      text = step.bits;
    }
    return bitTail(text, 72);
  }, [adaptive, step, stepIdx, steps]);

  const width = layout ? Math.max(320, layout.bounds.width + 80) : 320;
  const height = layout ? Math.max(180, layout.bounds.height + 90) : 180;
  const offsetX = layout ? 40 - layout.bounds.minX : 0;
  const offsetY = layout ? 40 - layout.bounds.minY : 0;

  return (
    <div className="cx-scene cx-scene--tree">
      <div className="cx-scene__readout" role="status" aria-live="polite">
        <span className="cx-chip">{t('compression:visualizer.scenes.leaves', { count: leaves.length })}</span>
        {step?.symbol ? (
          <span className="cx-chip cx-chip--accent">
            {t('compression:visualizer.scenes.currentSymbol', { symbol: step.symbol })}
          </span>
        ) : null}
        <span className="cx-chip">
          {t('compression:visualizer.scenes.currentBits', { bits: bits.text || '—' })}
          {bits.truncated ? '…' : ''}
        </span>
      </div>

      {layout ? (
        <SvgCameraViewport
          contentWidth={width}
          contentHeight={height}
          ariaLabel={t('compression:visualizer.scenes.treeLabel', { count: leaves.length })}
          className="cx-tree-viewport"
        >
          <svg
            className="cx-tree"
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label={t('compression:visualizer.scenes.treeLabel', { count: leaves.length })}
          >
            <g transform={`translate(${offsetX} ${offsetY})`}>
              {tree.nodes.map((node) => {
                const position = layout.positions.get(node.id);
                if (!position) return null;
                return ['left', 'right'].map((side) => {
                  const childId = (side === "left" ? node.left : node.right) as string | null | undefined;
                  const child = childId ? layout.positions.get(childId) : null;
                  if (!child) return null;
                  return (
                    <line
                      key={`${node.id}-${side}`}
                      className={`cx-tree__edge${childId && byId.get(childId)?.isLeaf && activeSymbols.has(String(byId.get(childId)?.label ?? '')) ? ' is-active' : ''}`}
                      x1={position.x}
                      y1={position.y}
                      x2={child.x}
                      y2={child.y}
                    />
                  );
                });
              })}

              {tree.nodes.map((node) => {
                const position = layout.positions.get(node.id);
                if (!position) return null;
                const active = node.isLeaf && activeSymbols.has(String(node.label ?? ""));
                return (
                  <g
                    key={node.id}
                    className={`cx-tree__node${node.isLeaf ? ' is-leaf' : ''}${active ? ' is-active' : ''}`}
                    transform={`translate(${position.x} ${position.y})`}
                  >
                    <circle r={node.isLeaf ? NODE_RADIUS : NODE_RADIUS - 3} />
                    <text className="cx-tree__label" textAnchor="middle" dy="0.35em">
                      {node.isLeaf ? (String(node.label ?? "") === ' ' ? '␠' : String(node.label ?? "")) : ''}
                    </text>
                    {node.weight ? (
                      <text className="cx-tree__weight" textAnchor="middle" dy={-NODE_RADIUS - 5}>
                        {formatNumber(node.weight, locale)}
                      </text>
                    ) : null}
                    {node.isLeaf && node.code !== '—' ? (
                      <text className="cx-tree__code" textAnchor="middle" dy={NODE_RADIUS + 12}>
                        {node.code}
                      </text>
                    ) : null}
                  </g>
                );
              })}
            </g>
          </svg>
        </SvgCameraViewport>
      ) : (
        <p className="cx-scene__empty">{t('compression:visualizer.scenes.empty')}</p>
      )}

      <div className="cx-code-chips" aria-label={t('compression:visualizer.scenes.codebook')}>
        {leaves.map((leaf) => (
          <span
            key={`${leaf.symbol}-${leaf.code}`}
            className={`cx-code-chip${activeSymbols.has(leaf.symbol) ? ' is-active' : ''}`}
          >
            <span className="cx-code-chip__symbol">{leaf.symbol === ' ' ? '␠' : leaf.symbol}</span>
            <span className="cx-code-chip__code">{leaf.code || '—'}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
