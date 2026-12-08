// @ts-check

import { useMemo } from 'react';
import { useT } from '@/hooks/useT';
import { dictionaryRows } from '../utils/sceneData';
import {
  CX_CHIP_ACCENT_CLASS,
  CX_CHIP_CLASS,
  CX_DICTIONARY_CAPTION_CLASS,
  CX_DICTIONARY_CODE_CLASS,
  CX_DICTIONARY_EMPTY_CLASS,
  CX_DICTIONARY_HEAD_CLASS,
  CX_DICTIONARY_TABLE_CLASS,
  CX_DICTIONARY_WRAP_CLASS,
  CX_READOUT_CLASS,
  CX_SCENE_CLASS,
  CX_SCENE_SVG_CLASS,
  cxDictionaryCodeCellClass,
  cxDictionaryPhraseCellClass,
  cxTextCellClass,
} from '../cxStyles';

const COLS = 40;
const CELL_W = 20;
const CELL_H = 26;
const PAD_X = 20;

/**
 * @param {object} props
 * @param {string} props.algoId
 * @param {string} props.text
 * @param {object|null} props.result
 * @param {object|null} props.step
 */
interface DictionaryStep {
  index?: number;
  cursor?: number;
  phrase?: string;
  nextChar?: string | null;
  code?: number;
  dictionary?: Array<{ index?: number; code?: number; phrase: string }>;
  tokens?: Array<{ index: number; nextChar: string | null }>;
  codes?: number[];
  type?: string;
  [key: string]: unknown;
}
interface DictionaryResult {
  dictionary?: Array<string | { index: number; phrase: string }>;
  tokens?: Array<{ index: number; nextChar: string | null }>;
  codes?: number[];
  [key: string]: unknown;
}

export default function DictionaryScene({ algoId, text, result, step }: { algoId: string; text: string; result: DictionaryResult | null; step: DictionaryStep | null }) {
  const t = useT();
  const symbols = useMemo(() => Array.from(text ?? ''), [text]);
  const rows = dictionaryRows(result, algoId).slice(-14);
  const cursor = Number.isInteger(step?.cursor) ? (step?.cursor ?? 0) : -1;
  const phrase = typeof step?.phrase === 'string' ? step.phrase : '';
  const phraseStart = cursor >= 0 && phrase ? cursor - Array.from(phrase).length + 1 : -1;
  const activeCode = step?.addedCode ?? step?.index ?? (step?.code !== undefined ? step.code : null);
  const trackRows = Math.max(1, Math.ceil(symbols.length / COLS));
  const width = Math.max(520, PAD_X * 2 + COLS * CELL_W);
  const height = 40 + trackRows * CELL_H + 24;

  return (
    <div className={CX_SCENE_CLASS}>
      <div className={CX_READOUT_CLASS} role="status" aria-live="polite">
        <span className={CX_CHIP_CLASS}>
          {t('compression:visualizer.scenes.dictionarySize', {
            count: rows.length,
          })}
        </span>
        {phrase ? <span className={CX_CHIP_ACCENT_CLASS}>“{phrase}”</span> : null}
        {step?.type?.includes('complete') ? (
          <span className={CX_CHIP_CLASS}>{t('compression:visualizer.scenes.complete')}</span>
        ) : null}
      </div>

      <svg
        className={CX_SCENE_SVG_CLASS}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={t('compression:visualizer.scenes.dictionaryLabel', {
          algorithm: algoId.toUpperCase(),
          count: rows.length,
        })}
      >
        {symbols.map((symbol, index) => {
          const row = Math.floor(index / COLS);
          const col = index % COLS;
          const inPhrase = phraseStart >= 0 && index >= phraseStart && index <= cursor;
          const isCursor = index === cursor;
          const classes = cxTextCellClass({ done: index < cursor, match: inPhrase, cursor: isCursor });
          return (
            <g
              key={`${symbol}-${index}`}
              transform={`translate(${PAD_X + col * CELL_W} ${30 + row * CELL_H})`}
            >
              <rect className={classes.rect} width={CELL_W - 2} height={CELL_H - 3} rx={3} />
              <text className={classes.text} x={(CELL_W - 2) / 2} y={(CELL_H - 3) / 2} textAnchor="middle" dy="0.35em">
                {symbol === ' ' ? '␠' : String(symbol)}
              </text>
            </g>
          );
        })}
      </svg>

      <div className={CX_DICTIONARY_WRAP_CLASS}>
        <table className={CX_DICTIONARY_TABLE_CLASS}>
          <caption className={CX_DICTIONARY_CAPTION_CLASS}>{t('compression:visualizer.scenes.dictionaryCaption', { algorithm: algoId.toUpperCase() })}</caption>
          <thead>
            <tr>
              <th scope="col" className={CX_DICTIONARY_HEAD_CLASS}>{t('compression:visualizer.scenes.dictionaryCode')}</th>
              <th scope="col" className={CX_DICTIONARY_HEAD_CLASS}>{t('compression:visualizer.scenes.dictionaryPhrase')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={2} className={CX_DICTIONARY_EMPTY_CLASS}>{t('compression:visualizer.scenes.empty')}</td>
              </tr>
            ) : rows.map((row) => (
              <tr key={row.code}>
                <td className={cxDictionaryCodeCellClass(row.code === activeCode)}>{row.code >= 128 ? row.code : row.code}</td>
                <td className={cxDictionaryPhraseCellClass(row.code === activeCode)}><code className={CX_DICTIONARY_CODE_CLASS}>{typeof row.phrase === "string" ? row.phrase : String(row.phrase?.phrase ?? "")}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
