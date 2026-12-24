import { useT } from '@/hooks/useT';
import type { ImplementationBreakdown } from '../engine/pipeline';
import {
  CO_COMPARE_BAR_PIPE_CLASS,
  CO_COMPARE_BAR_SINGLE_CLASS,
  CO_COMPARE_LABEL_CLASS,
  CO_COMPARE_ROW_CLASS,
  CO_COMPARE_TRACK_CLASS,
  CO_COMPARE_VALUE_CLASS,
  CO_CELL_CLASS,
  CO_PANEL_CLASS,
  CO_PANEL_TITLE_CLASS,
  CO_PANEL_TEXT_CLASS,
  CO_SECTION_CLASS,
  CO_STACK_CARD_CLASS,
  CO_STACK_HEAD_CLASS,
  CO_STACK_LIST_CLASS,
  CO_STACK_TITLE_CLASS,
  CO_STAT_CLASS,
  CO_STAT_LABEL_CLASS,
  CO_STAT_VALUE_CLASS,
  CO_TABLE_CLASS,
} from '../computerOrganizationStyles';

/**
 * §4.10: the same instruction sequence priced both ways. Every figure comes
 * from the breakdown the pipeline engine returns, so the two views cannot drift.
 */
export default function CompareView({ breakdown }: { breakdown: ImplementationBreakdown }) {
  const t = useT('computerOrganization');
  const { rows, totals, stallPs, flushPs, hazardPs } = breakdown;
  const longest = Math.max(totals.single.elapsedPs, totals.pipelined.elapsedPs);
  const width = (ps: number) => `${Math.max(6, Math.round((ps / longest) * 100))}%`;
  const singleTotal = rows.length * (rows[0]?.singlePs ?? 0);
  const hazardShare = Math.round((hazardPs / totals.pipelined.elapsedPs) * 100);

  const cell = (label: string, value: string) => (
    <div className="flex min-w-0 flex-col gap-0.5">
      <span className={CO_STAT_LABEL_CLASS}>{label}</span>
      <span className="font-mono text-[12px] font-semibold text-foreground">{value}</span>
    </div>
  );

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <span className={CO_SECTION_CLASS}>{t('compare.barTitle')}</span>
      <div className="flex min-w-0 flex-col gap-2">
        <div className={CO_COMPARE_ROW_CLASS}>
          <span className={CO_COMPARE_LABEL_CLASS}>{t('timing.single')}</span>
          <div className={CO_COMPARE_TRACK_CLASS}>
            <div className={CO_COMPARE_BAR_SINGLE_CLASS} style={{ width: width(totals.single.elapsedPs) }} />
            <span className={CO_COMPARE_VALUE_CLASS}>
              {t('compare.elapsedShort', {
                cycles: totals.single.cycles,
                period: totals.single.periodPs,
                elapsed: totals.single.elapsedPs,
              })}
            </span>
          </div>
        </div>
        <div className={CO_COMPARE_ROW_CLASS}>
          <span className={CO_COMPARE_LABEL_CLASS}>{t('timing.pipelined')}</span>
          <div className={CO_COMPARE_TRACK_CLASS}>
            <div className={CO_COMPARE_BAR_PIPE_CLASS} style={{ width: width(totals.pipelined.elapsedPs) }} />
            <span className={CO_COMPARE_VALUE_CLASS}>
              {t('compare.elapsedShort', {
                cycles: totals.pipelined.cycles,
                period: totals.pipelined.periodPs,
                elapsed: totals.pipelined.elapsedPs,
              })}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <div className={CO_STAT_CLASS}>
          <span className={CO_STAT_LABEL_CLASS}>{t('timing.actual')}</span>
          <span className={CO_STAT_VALUE_CLASS}>{totals.actualSpeedup.toFixed(2)}×</span>
        </div>
        <div className={CO_STAT_CLASS}>
          <span className={CO_STAT_LABEL_CLASS}>{t('timing.ideal')}</span>
          <span className={CO_STAT_VALUE_CLASS}>{totals.idealSpeedup}×</span>
        </div>
        <div className={CO_STAT_CLASS}>
          <span className={CO_STAT_LABEL_CLASS}>{t('compare.hazardCost')}</span>
          <span className={CO_STAT_VALUE_CLASS}>
            {t('compare.hazardShare', { ps: hazardPs, percent: hazardShare })}
          </span>
        </div>
      </div>

      <span className={CO_SECTION_CLASS}>{t('compare.breakdownTitle')}</span>

      {/* Wide: one row per instruction. */}
      <div className="hidden min-w-0 overflow-x-auto [scrollbar-width:thin] sm:block">
        <table className={CO_TABLE_CLASS}>
          <caption className="sr-only">{t('compare.breakdownTitle')}</caption>
          <thead>
            <tr>
              <th scope="col" className={`${CO_CELL_CLASS} text-start`}>
                {t('pipeline.instruction')}
              </th>
              <th scope="col" className={CO_CELL_CLASS}>{t('compare.columnSingle')}</th>
              <th scope="col" className={CO_CELL_CLASS}>{t('compare.columnIssue')}</th>
              <th scope="col" className={CO_CELL_CLASS}>{t('compare.columnDone')}</th>
              <th scope="col" className={CO_CELL_CLASS}>{t('compare.columnLatency')}</th>
              <th scope="col" className={CO_CELL_CLASS}>{t('compare.columnPipeline')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.index}>
                <th scope="row" className={`${CO_CELL_CLASS} text-start font-mono`} dir="ltr">
                  {row.text}
                  {row.forwarded && (
                    <span className="ms-1 text-[10px] font-semibold text-accent">{t('pipeline.forwarded')}</span>
                  )}
                </th>
                <td className={CO_CELL_CLASS} dir="ltr">{row.singlePs}</td>
                <td className={CO_CELL_CLASS} dir="ltr">{row.issueCycle}</td>
                <td className={CO_CELL_CLASS} dir="ltr">{row.doneCycle ?? '—'}</td>
                <td className={CO_CELL_CLASS} dir="ltr">{row.latencyCycles}</td>
                <td className={CO_CELL_CLASS} dir="ltr">{row.pipelinedPs}</td>
              </tr>
            ))}
            <tr>
              <th scope="row" className={`${CO_CELL_CLASS} text-start font-semibold`}>
                {t('compare.totalRow')}
              </th>
              <td className={`${CO_CELL_CLASS} font-semibold`} dir="ltr">{singleTotal}</td>
              <td className={CO_CELL_CLASS} colSpan={3} />
              <td className={`${CO_CELL_CLASS} font-semibold`} dir="ltr">
                {totals.pipelined.elapsedPs}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Narrow: one card per instruction, so nothing is clipped. */}
      <div className={`${CO_STACK_LIST_CLASS} sm:hidden`}>
        {rows.map((row) => (
          <article key={row.index} className={CO_STACK_CARD_CLASS}>
            <div className={CO_STACK_HEAD_CLASS}>
              <span className={CO_STACK_TITLE_CLASS} dir="ltr">{row.text}</span>
              {row.forwarded && (
                <span className="text-[10px] font-semibold text-accent">{t('pipeline.forwarded')}</span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {cell(t('compare.columnSingle'), `${row.singlePs} ps`)}
              {cell(t('compare.columnPipeline'), `${row.pipelinedPs} ps`)}
              {cell(t('compare.columnIssue'), `${row.issueCycle}`)}
              {cell(t('compare.columnDone'), `${row.doneCycle ?? '—'}`)}
            </div>
          </article>
        ))}
        <article className={CO_STACK_CARD_CLASS}>
          <div className={CO_STACK_HEAD_CLASS}>
            <span className={CO_STACK_TITLE_CLASS}>{t('compare.totalRow')}</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {cell(t('timing.single'), `${singleTotal} ps`)}
            {cell(t('timing.pipelined'), `${totals.pipelined.elapsedPs} ps`)}
          </div>
        </article>
      </div>

      <div className={CO_PANEL_CLASS}>
        <h3 className={CO_PANEL_TITLE_CLASS}>{t('compare.hazardTitle')}</h3>
        <p className={CO_PANEL_TEXT_CLASS} dir="ltr">
          {t('compare.stallLine', { ps: stallPs })}
        </p>
        <p className={CO_PANEL_TEXT_CLASS} dir="ltr">
          {t('compare.flushLine', { ps: flushPs })}
        </p>
      </div>
    </div>
  );
}
