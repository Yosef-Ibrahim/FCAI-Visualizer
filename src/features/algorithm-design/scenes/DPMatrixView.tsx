import { useMemo } from 'react';
import { useT } from '@/hooks/useT';
import {
  DP_CELL_DIR_ACTIVE_CLASS,
  DP_CELL_DIR_CLASS,
  INSPECT_READOUT_CLASS,
  INSPECT_VAL_CLASS,
  LEGEND_CLASS,
  LEGEND_ITEM_CLASS,
  MATRIX_FOOTER_CLASS,
  MATRIX_GRID_CLASS,
  MATRIX_SCROLL_CLASS,
  MATRIX_SHELL_CLASS,
  ROW_GROUP_CLASS,
  dpDataCellClass,
  dpHeaderCellClass,
  swatchClass,
} from '../adxStyles';

function makeCellKey(r: number, c: number) {
  return `${r}:${c}`;
}

interface DPState {
  dims?: number;
  table?: Array<Array<number | string | null>>;
  directions?: Array<Array<string | null>> | null;
  rowLabels?: string[];
  colLabels?: string[];
  activeCell?: [number, number] | null;
  dependencies?: Array<[number, number]>;
  traceback?: Array<[number, number]>;
}

import type { InspectedCell } from '../engine/types';

interface DPMatrixViewProps {
  dp?: DPState | null;
  onInspectCell?: (cell: InspectedCell | null) => void;
  inspectedCell?: InspectedCell | null;
}

export default function DPMatrixView({ dp, onInspectCell, inspectedCell }: DPMatrixViewProps) {
  const t = useT('dp');

  const { activeKey, depSet, traceSet } = useMemo(() => {
    const active = dp?.activeCell ? makeCellKey(dp.activeCell[0], dp.activeCell[1]) : null;
    const deps = new Set((dp?.dependencies ?? []).map(([r, c]) => makeCellKey(r, c)));
    const trace = new Set((dp?.traceback ?? []).map(([r, c]) => makeCellKey(r, c)));
    return { activeKey: active, depSet: deps, traceSet: trace };
  }, [dp]);

  if (!dp || !Array.isArray(dp.table) || dp.table.length === 0) {
    return null;
  }

  const { dims, table, directions, rowLabels = [], colLabels = [] } = dp;
  const colCount = colLabels.length || table[0].length;
  const gridTemplateColumns = `minmax(${dims === 2 ? '104px' : '64px'}, auto) repeat(${colCount}, minmax(44px, 1fr))`;

  return (
    <div className={MATRIX_SHELL_CLASS}>
      <div className={`${MATRIX_SCROLL_CLASS} ltr-keep`} dir="ltr">
        <div
          className={MATRIX_GRID_CLASS}
          role="grid"
          aria-label={t('title')}
          style={{ gridTemplateColumns }}
        >
          {/* Header row */}
          <div className={dpHeaderCellClass('corner')} role="columnheader" aria-hidden="true">
            {dims === 2 ? 'i \\ w' : 'idx'}
          </div>
          {colLabels.map((label, c) => (
            <div key={`col-${c}`} className={dpHeaderCellClass('colhead')} role="columnheader">
              {label}
            </div>
          ))}

          {/* Data rows */}
          {table.map((row, r) => (
            <div key={`row-${r}`} className={ROW_GROUP_CLASS} role="row">
              <div
                className={dpHeaderCellClass('rowhead')}
                role="rowheader"
                title={rowLabels[r] ?? ''}
              >
                {rowLabels[r] ?? r}
              </div>
              {row.map((val, c) => {
                const key = makeCellKey(r, c);
                const isActive = key === activeKey;
                const isDep = depSet.has(key);
                const isTrace = traceSet.has(key);
                const isEmpty = val === null || val === undefined;
                const isInf = val === '∞';
                const dirGlyph = directions?.[r]?.[c] ?? null;

                const displayVal = isEmpty ? '·' : String(val);
                const handleInspect = () => {
                  onInspectCell?.({
                    row: r,
                    col: c,
                    rowLabel: rowLabels[r] ?? String(r),
                    colLabel: colLabels[c] ?? String(c),
                    value: displayVal,
                  });
                };

                // The legacy cascade let the last matching state win every
                // shared property, so only the highest-priority paint is emitted.
                let cellState = isEmpty ? 'empty' : isInf ? 'inf' : 'plain';
                if (isTrace) cellState = 'traceback';
                if (isDep) cellState = 'dependency';
                if (isActive) cellState = 'active';

                return (
                  <div
                    key={key}
                    role="gridcell"
                    tabIndex={0}
                    className={dpDataCellClass(cellState)}
                    aria-label={`${rowLabels[r] ?? r}, ${colLabels[c] ?? c}: ${displayVal}`}
                    aria-current={isActive ? 'step' : undefined}
                    onMouseEnter={handleInspect}
                    onFocus={handleInspect}
                  >
                    <span>{displayVal}</span>
                    {dirGlyph && (isTrace || isActive) && (
                      <span
                        className={isActive ? DP_CELL_DIR_ACTIVE_CLASS : DP_CELL_DIR_CLASS}
                        aria-hidden="true"
                      >
                        {dirGlyph}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className={MATRIX_FOOTER_CLASS}>
        <div className={LEGEND_CLASS} aria-label="Cell legend">
          <span className={LEGEND_ITEM_CLASS}>
            <span className={swatchClass('active')} aria-hidden="true" />
            {t('telemetry.legend.active')}
          </span>
          <span className={LEGEND_ITEM_CLASS}>
            <span className={swatchClass('dep')} aria-hidden="true" />
            {t('telemetry.legend.dependency')}
          </span>
          <span className={LEGEND_ITEM_CLASS}>
            <span className={swatchClass('trace')} aria-hidden="true" />
            {t('telemetry.legend.traceback')}
          </span>
          <span className={LEGEND_ITEM_CLASS}>
            <span className={swatchClass('empty')} aria-hidden="true" />
            {t('telemetry.legend.empty')}
          </span>
        </div>

        <div className={INSPECT_READOUT_CLASS}>
          <span>{t('telemetry.inspectCell')}:</span>
          <span className={`${INSPECT_VAL_CLASS} ltr-keep`}>
            {inspectedCell
              ? t('telemetry.cellInspect', {
                row: inspectedCell.rowLabel,
                col: inspectedCell.colLabel,
                value: inspectedCell.value,
              })
              : t('telemetry.pending')}
          </span>
        </div>
      </div>
    </div>
  );
}
