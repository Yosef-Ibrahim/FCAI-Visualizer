// @ts-check

import { useMemo } from 'react';
import { useT } from '@/hooks/useT';
import { useLocale } from '@/hooks/useLocale';
import { formatNumber } from '@/i18n/format';
import { lz77TagBits, originalTextBits } from '../utils/metrics';
import {
  CX_CHIP_CLASS,
  CX_READOUT_CLASS,
  CX_SCENE_CLASS,
  CX_SCENE_SVG_CLASS,
  CX_TEXT_ARC_PATH_CLASS,
  CX_TEXT_ARC_TEXT_CLASS,
  CX_TOKEN_BODY_CLASS,
  CX_TOKEN_EMPTY_CLASS,
  CX_TOKEN_INDEX_CLASS,
  CX_TOKEN_LIST_CLASS,
  cxTextCellClass,
  cxTokenClass,
} from '../cxStyles';

const COLS = 36;
const CELL_W = 24;
const CELL_H = 28;
const PAD_X = 24;
const TRACK_Y = 52;

/**
 * @param {string} text
 * @param {number} index
 */
function cellPosition(text: string, index: number) {
  const row = Math.floor(index / COLS);
  const col = index % COLS;
  return { x: PAD_X + col * CELL_W, y: TRACK_Y + row * CELL_H, row, col };
}

/**
 * @param {object} props
 * @param {string} props.text
 * @param {object|null} props.result
 * @param {object|null} props.step
 * @param {{ search: number, lookahead: number }} props.window
 */
interface Lz77Token {
  offset: number;
  length: number;
  nextChar: string | null;
}
interface Lz77Result {
  tokens?: Lz77Token[];
  [key: string]: unknown;
}
interface Lz77Step {
  cursor?: number;
  searchStart?: number;
  lookaheadBuffer?: string;
  candidateStart?: number | null;
  matchedPrefix?: string;
  bestStart?: number | null;
  tokenIndex?: number;
  tokens?: Lz77Token[];
  type?: string;
  [key: string]: unknown;
}

export default function Lz77Scene({ text, result, step, window }: { text: string; result: Lz77Result | null; step: Lz77Step | null; window: { search: number; lookahead: number } }) {
  const t = useT();
  const { locale } = useLocale();
  const symbols = useMemo(() => Array.from(text ?? ''), [text]);
  const rows = Math.max(1, Math.ceil(symbols.length / COLS));
  const width = Math.max(560, PAD_X * 2 + COLS * CELL_W);
  const height = TRACK_Y + rows * CELL_H + 56;

  const cursor = Number.isInteger(step?.cursor) ? (step!.cursor as number) : -1;
  const searchStart = Number.isInteger(step?.searchStart) ? (step!.searchStart as number) : -1;
  const lookaheadLength = (step?.lookaheadBuffer ?? '').length;
  const candidateStart = Number.isInteger(step?.candidateStart) ? (step!.candidateStart as number) : -1;
  const matchedLength = (step?.matchedPrefix ?? '').length;
  const bestStart = Number.isInteger(step?.bestStart) ? (step!.bestStart as number) : -1;

  const tokens = result?.tokens ?? [];
  const activeToken = Number.isInteger(step?.tokenIndex) ? (step!.tokenIndex as number) : -1;
  const bits = result
    ? lz77TagBits(tokens, window)
    : 0;
  const originalBits = originalTextBits(text ?? '');
  const arc = bestStart >= 0 && searchStart >= 0 && matchedLength > 0
    ? { from: searchStart + bestStart, to: cursor, length: matchedLength }
    : null;

  const stats = step?.type === 'complete'
    ? t('compression:visualizer.scenes.lz77Complete', {
      tags: formatNumber(tokens.length, locale),
      bits: formatNumber(bits, locale),
    })
    : t('compression:visualizer.scenes.lz77Window', {
      cursor: formatNumber(Math.max(0, cursor), locale),
      tags: formatNumber(tokens.length, locale),
    });

  return (
    <div className={CX_SCENE_CLASS}>
      <div className={CX_READOUT_CLASS} role="status" aria-live="polite">
        <span className={CX_CHIP_CLASS}>{stats}</span>
        <span className={CX_CHIP_CLASS}>
          {t('compression:visualizer.scenes.bitsPair', {
            original: formatNumber(originalBits, locale),
            compressed: formatNumber(bits, locale),
          })}
        </span>
      </div>

      <svg
        className={CX_SCENE_SVG_CLASS}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={t('compression:visualizer.scenes.lz77Label', {
          length: symbols.length,
          tags: tokens.length,
        })}
      >
        {symbols.map((symbol, index) => {
          const { x, y } = cellPosition(text, index);
          const inSearch = searchStart >= 0 && index >= searchStart && index < cursor;
          const inLookahead = cursor >= 0 && index >= cursor && index < cursor + lookaheadLength;
          const inCandidate = candidateStart >= 0 && searchStart >= 0
            && index >= searchStart + candidateStart
            && index < searchStart + candidateStart + matchedLength;
          const isCursor = index === cursor;
          const classes = cxTextCellClass({ done: index < cursor, search: inSearch, lookahead: inLookahead, match: inCandidate, cursor: isCursor });
          return (
            <g key={`${symbol}-${index}`} transform={`translate(${x} ${y})`}>
              <rect className={classes.rect} width={CELL_W - 2} height={CELL_H - 3} rx={3} />
              <text className={classes.text} x={(CELL_W - 2) / 2} y={(CELL_H - 3) / 2} textAnchor="middle" dy="0.35em">
                {symbol === ' ' ? '␠' : String(symbol)}
              </text>
            </g>
          );
        })}

        {arc && searchStart >= 0 && cursor >= 0 ? (
          (() => {
            const from = cellPosition(text, arc.from);
            const to = cellPosition(text, arc.to);
            const midX = (from.x + to.x) / 2;
            const lift = Math.max(24, Math.abs(to.x - from.x) * 0.12);
            return (
              <g>
                <path className={CX_TEXT_ARC_PATH_CLASS} d={`M ${from.x + CELL_W / 2} ${from.y - 4} Q ${midX} ${from.y - lift} ${to.x + CELL_W / 2} ${to.y - 4}`} />
                <text className={CX_TEXT_ARC_TEXT_CLASS} x={midX} y={from.y - lift + 4} textAnchor="middle">
                  {t('compression:visualizer.scenes.matchLength', { count: arc.length })}
                </text>
              </g>
            );
          })()
        ) : null}
      </svg>

      <ol className={CX_TOKEN_LIST_CLASS} aria-label={t('catalog:compression.visualizer.tokensTitle')}>
        {tokens.length === 0 ? (
          <li className={`${cxTokenClass()} ${CX_TOKEN_EMPTY_CLASS}`}>{t('catalog:compression.visualizer.emptyTokens')}</li>
        ) : tokens.slice(0, 40).map((token, index) => (
          <li key={index} className={cxTokenClass(index === activeToken)}>
            <span className={CX_TOKEN_INDEX_CLASS}>{formatNumber(index + 1, locale)}</span>
            <span className={CX_TOKEN_BODY_CLASS}>
              &lt;{formatNumber(token.offset, locale)}, {formatNumber(token.length, locale)}, {token.nextChar === null ? '∅' : token.nextChar === ' ' ? '␠' : token.nextChar}&gt;
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
