import { useT } from '@/hooks/useT';
import type { Comparison, PipelineDiagram } from '../engine/pipeline';
import {
  CO_CELL_BUBBLE_CLASS,
  CO_CELL_CLASS,
  CO_CELL_STAGE_CLASS,
  CO_CYCLE_CLASS,
  CO_CYCLE_LIST_CLASS,
  CO_CYCLE_ON_CLASS,
  CO_STACK_CARD_CLASS,
  CO_STACK_CARD_MUTED_CLASS,
  CO_STACK_HEAD_CLASS,
  CO_STACK_LIST_CLASS,
  CO_STACK_TITLE_CLASS,
  CO_STAT_CLASS,
  CO_STAT_LABEL_CLASS,
  CO_STAT_VALUE_CLASS,
  CO_TABLE_CLASS,
} from '../computerOrganizationStyles';

export function PipelineGrid({ diagram }: { diagram: PipelineDiagram }) {
  const t = useT('computerOrganization');
  const cycles = Array.from({ length: diagram.cycles }, (_, index) => index + 1);
  const labelFor = (row: PipelineDiagram['rows'][number]) =>
    row.bubble
      ? t(row.bubbleKind === 'flush' ? 'pipeline.flushBubble' : 'pipeline.stallBubble')
      : row.text;

  return (
    <>
      {/* Wide: the occupancy grid, with the instruction column pinned in view. */}
      <div className="hidden min-w-0 overflow-x-auto [scrollbar-width:thin] sm:block">
        <table className={CO_TABLE_CLASS}>
          <caption className="sr-only">{t('pipeline.caption')}</caption>
          <thead>
            <tr>
              <th scope="col" className={`${CO_CELL_CLASS} sticky start-0 z-10 bg-surface text-start`}>
                {t('pipeline.instruction')}
              </th>
              {cycles.map((cycle) => (
                <th key={cycle} scope="col" className={CO_CELL_CLASS}>
                  {cycle}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {diagram.rows.map((row) => (
              <tr key={row.index} className={row.bubble ? 'bg-muted/60' : undefined} data-bubble={row.bubbleKind ?? undefined}>
                <th
                  scope="row"
                  className={`${CO_CELL_CLASS} sticky start-0 z-10 bg-surface text-start font-mono`}
                  dir="ltr"
                >
                  {labelFor(row)}
                  {row.forwarded && (
                    <span className="ms-1 text-[10px] font-semibold text-accent">{t('pipeline.forwarded')}</span>
                  )}
                </th>
                {cycles.map((_, index) => {
                  const stage = row.cells[index];
                  return (
                    <td
                      key={index}
                      className={row.bubble ? CO_CELL_BUBBLE_CLASS : stage ? CO_CELL_STAGE_CLASS : CO_CELL_CLASS}
                    >
                      {stage ?? ''}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Narrow: one card per instruction, each cycle named inline. */}
      <div className={`${CO_STACK_LIST_CLASS} sm:hidden`}>
        {diagram.rows.map((row) => {
          const filled = row.cells.flatMap((stage, index) =>
            stage ? [{ stage, cycle: index + 1 }] : [],
          );
          return (
            <article key={row.index} className={row.bubble ? CO_STACK_CARD_MUTED_CLASS : CO_STACK_CARD_CLASS}>
              <div className={CO_STACK_HEAD_CLASS}>
                <span className={CO_STACK_TITLE_CLASS} dir="ltr">
                  {labelFor(row)}
                </span>
                {row.forwarded && (
                  <span className="text-[10px] font-semibold text-accent">{t('pipeline.forwarded')}</span>
                )}
              </div>
              <div className={CO_CYCLE_LIST_CLASS} dir="ltr">
                {filled.map((entry) => (
                  <span key={entry.cycle} className={row.bubble ? CO_CYCLE_CLASS : CO_CYCLE_ON_CLASS}>
                    {entry.cycle} {entry.stage}
                  </span>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}

export function TimingStrip({ result }: { result: Comparison }) {
  const t = useT('computerOrganization');
  return (
    <div className="grid grid-cols-2 gap-2 max-[639px]:grid-cols-1">
      <div className={CO_STAT_CLASS}>
        <span className={CO_STAT_LABEL_CLASS}>{t('timing.single')}</span>
        <span className={CO_STAT_VALUE_CLASS}>
          {t('timing.elapsed', { cycles: result.single.cycles, period: result.single.periodPs, elapsed: result.single.elapsedPs })}
        </span>
      </div>
      <div className={CO_STAT_CLASS}>
        <span className={CO_STAT_LABEL_CLASS}>{t('timing.pipelined')}</span>
        <span className={CO_STAT_VALUE_CLASS}>
          {t('timing.elapsed', { cycles: result.pipelined.cycles, period: result.pipelined.periodPs, elapsed: result.pipelined.elapsedPs })}
        </span>
      </div>
      <div className={CO_STAT_CLASS}>
        <span className={CO_STAT_LABEL_CLASS}>{t('timing.ideal')}</span>
        <span className={CO_STAT_VALUE_CLASS}>{result.idealSpeedup}×</span>
      </div>
      <div className={CO_STAT_CLASS}>
        <span className={CO_STAT_LABEL_CLASS}>{t('timing.actual')}</span>
        <span className={CO_STAT_VALUE_CLASS}>{result.actualSpeedup.toFixed(2)}×</span>
      </div>
    </div>
  );
}
