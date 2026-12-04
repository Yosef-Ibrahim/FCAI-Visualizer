// @ts-check

import { useT } from '@/hooks/useT';
import SvgCameraViewport from '../../../shared/components/SvgCameraViewport.jsx';

const ROW_H = 56;
const BUCKET_W = 58;
const BUCKET_H = 36;
const NODE_W = 62;
const NODE_H = 36;
const ARROW_W = 30;
const PAD_X = 14;
const PAD_TOP = 14;

/**
 * @param {number} index
 * @returns {number}
 */
const nodeX = (index) => PAD_X + BUCKET_W + ARROW_W + index * (NODE_W + ARROW_W);

/**
 * Renders every bucket as bucket → node → … → NULL, the separate-chaining view.
 *
 * @param {{
 *   buckets: import('../engine/table.js').StepSnapshotBucket[],
 *   step: import('../engine/table.js').HashStep | null,
 * }} props
 */
export default function ChainView({ buckets, step }) {
  const t = useT('hashing');
  const activeBucket = step?.bucketIndex ?? null;
  const activeChainIndex = step?.activeChainIndex ?? null;
  const kind = step?.kind ?? '';

  const maxChain = buckets.reduce((max, bucket) => Math.max(max, bucket.chain.length), 0);
  const width = Math.max(460, nodeX(Math.max(1, maxChain)) + 58 + PAD_X);
  const height = PAD_TOP * 2 + buckets.length * ROW_H;

  return (
    <SvgCameraViewport
      contentWidth={width}
      contentHeight={height}
      ariaLabel={t('stageAria')}
    >
      {buckets.map((bucket) => {
        const y = PAD_TOP + bucket.index * ROW_H;
        const boxY = y + (ROW_H - BUCKET_H) / 2;
        const isBucketActive = activeBucket === bucket.index;

        return (
          <g key={bucket.index} role="group" aria-label={t('stage.bucketAria', { index: bucket.index })}>
            <rect
              className={`hx-chain__bucket${isBucketActive ? ' is-active' : ''}`}
              x={PAD_X}
              y={boxY}
              width={BUCKET_W}
              height={BUCKET_H}
              rx={8}
            />
            <text className="hx-chain__bucket-index" x={PAD_X + 8} y={boxY + 15}>
              [{bucket.index}]
            </text>
            {bucket.chain.length > 0 && (
              <text className="hx-chain__bucket-count" x={PAD_X + BUCKET_W - 8} y={boxY + BUCKET_H - 9} textAnchor="end">
                {bucket.chain.length}
              </text>
            )}

            {bucket.chain.length === 0 && (
              <>
                <line className="hx-chain__arrow" x1={PAD_X + BUCKET_W + 4} y1={y + ROW_H / 2} x2={nodeX(0) - 8} y2={y + ROW_H / 2} />
                <path
                  className="hx-chain__arrow-head"
                  d={`M ${nodeX(0) - 12} ${y + ROW_H / 2 - 4} L ${nodeX(0) - 4} ${y + ROW_H / 2} L ${nodeX(0) - 12} ${y + ROW_H / 2 + 4}`}
                />
                <text className="hx-chain__null" x={nodeX(0)} y={y + ROW_H / 2 + 4}>
                  {t('stage.chainNull')}
                </text>
              </>
            )}

            {bucket.chain.map((value, nodeIndex) => {
              const x = nodeX(nodeIndex);
              const nodeY = y + (ROW_H - NODE_H) / 2;
              const isNodeActive = isBucketActive && activeChainIndex === nodeIndex;
              let nodeClass = '';
              if (isNodeActive && (kind === 'insert' || kind === 'found' || kind === 'rehash-move')) nodeClass = ' is-success';
              else if (isNodeActive && kind === 'duplicate') nodeClass = ' is-warning';
              else if (isNodeActive) nodeClass = ' is-active';

              return (
                <g key={`${bucket.index}-${nodeIndex}`}>
                  <line
                    className={`hx-chain__arrow${isNodeActive ? ' is-active' : ''}`}
                    x1={x - ARROW_W + 4}
                    y1={y + ROW_H / 2}
                    x2={x - 8}
                    y2={y + ROW_H / 2}
                  />
                  <path
                    className={`hx-chain__arrow-head${isNodeActive ? ' is-active' : ''}`}
                    d={`M ${x - 12} ${y + ROW_H / 2 - 4} L ${x - 4} ${y + ROW_H / 2} L ${x - 12} ${y + ROW_H / 2 + 4}`}
                  />
                  <rect
                    className={`hx-chain__node${nodeClass}`}
                    x={x}
                    y={nodeY}
                    width={NODE_W}
                    height={NODE_H}
                    rx={8}
                  />
                  <text className="hx-chain__value" x={x + NODE_W / 2} y={nodeY + NODE_H / 2 + 6} textAnchor="middle">
                    {String(value)}
                  </text>
                </g>
              );
            })}

            {bucket.chain.length > 0 && (
              <>
                <line
                  className="hx-chain__arrow"
                  x1={nodeX(bucket.chain.length - 1) + NODE_W + 4}
                  y1={y + ROW_H / 2}
                  x2={nodeX(bucket.chain.length) - 8}
                  y2={y + ROW_H / 2}
                />
                <path
                  className="hx-chain__arrow-head"
                  d={`M ${nodeX(bucket.chain.length) - 12} ${y + ROW_H / 2 - 4} L ${nodeX(bucket.chain.length) - 4} ${y + ROW_H / 2} L ${nodeX(bucket.chain.length) - 12} ${y + ROW_H / 2 + 4}`}
                />
                <text className="hx-chain__null" x={nodeX(bucket.chain.length)} y={y + ROW_H / 2 + 4}>
                  {t('stage.chainNull')}
                </text>
              </>
            )}
          </g>
        );
      })}
    </SvgCameraViewport>
  );
}
