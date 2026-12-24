import { Fragment, useState } from 'react';
import { useT } from '@/hooks/useT';
import {
  CO_SECTION_CLASS,
  CO_STAGE_TOP_CLASS,
  CO_STAT_CLASS,
  CO_STAT_GRID_CLASS,
  CO_STAT_LABEL_CLASS,
  CO_STAT_VALUE_CLASS,
} from '../../computerOrganizationStyles';
import {
  ASSOC_TARGETS,
  CACHE_ASSOCS,
  hexAddress,
  type CacheAssoc,
  type CachePanel,
  type CacheSetView,
  type CacheStats,
  type CacheWalkStep,
} from '../../engine/cacheWalkthrough';
import type { TranslateFn } from '@/hooks/useT';
import {
  LESSON_BADGE_MISS_CLASS,
  LESSON_BADGE_OFF_CLASS,
  LESSON_BADGE_ON_CLASS,
  LESSON_BAR_FILL_ACTIVE_CLASS,
  LESSON_BAR_FILL_CLASS,
  LESSON_BAR_TRACK_CLASS,
  LESSON_BIT_ACTIVE_CLASS,
  LESSON_BIT_CLASS,
  LESSON_BIT_STRIP_CLASS,
  LESSON_CARD_ACTIVE_CLASS,
  LESSON_CARD_CLASS,
  LESSON_CARD_TITLE_CLASS,
  LESSON_CONTROLS_CLASS,
  LESSON_FIELD_CLASS,
  LESSON_FIELD_INDEX_CLASS,
  LESSON_FIELD_NAME_CLASS,
  LESSON_FIELD_OFFSET_CLASS,
  LESSON_FIELD_RANGE_CLASS,
  LESSON_FIELD_TAG_CLASS,
  LESSON_FORMULA_CLASS,
  LESSON_GRID_THREE_CLASS,
  LESSON_GRID_TWO_CLASS,
  LESSON_LEVEL_CLASS,
  LESSON_RESULT_HIT_CLASS,
  LESSON_RESULT_MISS_CLASS,
  LESSON_SCENE_CLASS,
  LESSON_SCENE_NOTE_CLASS,
  LESSON_SCENE_SCROLL_CLASS,
  LESSON_STAT_GRID_CLASS,
  LESSON_STRIP_CPU_CLASS,
  LESSON_STRIP_STALL_CLASS,
  LESSON_TABLE_CELL_ACTIVE_CLASS,
  LESSON_TABLE_CELL_CLASS,
  LESSON_TABLE_CLASS,
  LESSON_TABLE_HEAD_CLASS,
  LESSON_TOGGLE_CLASS,
  LESSON_TOGGLE_ON_CLASS,
  LESSON_TRACE_CHIP_ACTIVE_CLASS,
  LESSON_TRACE_CHIP_CLASS,
  LESSON_WORD_CLASS,
} from '../lessonStyles';

const percentText = (t: TranslateFn, stats: CacheStats): string =>
  t('labels.percentValue', { percent: Math.round(stats.hitRate * 1000) / 10 });

function VerdictBadge({ verdict, compare }: { verdict: 'hit' | 'miss' | null; compare: boolean }) {
  const t = useT('coLessons');
  if (verdict === null) {
    return compare ? <span className={LESSON_BADGE_OFF_CLASS}>{t('cacheWalk.labels.verdictCompare')}</span> : null;
  }
  return (
    <span className={verdict === 'hit' ? LESSON_BADGE_ON_CLASS : LESSON_BADGE_MISS_CLASS}>
      {t(verdict === 'hit' ? 'cacheWalk.labels.verdictHit' : 'cacheWalk.labels.verdictMiss')}
    </span>
  );
}

function CacheTable({
  sets,
  associativity,
  activeSet,
  activeWay,
  lruVisible,
}: {
  sets: CacheSetView[];
  associativity: CacheAssoc;
  activeSet: number | null;
  activeWay: number | null;
  lruVisible: boolean;
}) {
  const t = useT('coLessons');
  const ways = sets[0]?.ways.length ?? associativity;
  const head = 'border-b border-border/60 px-0.5 pb-1 text-center font-mono text-[9px] leading-tight break-words text-text-subtle';
  const cell = 'border-b border-border/30 px-1 py-1 font-mono text-[11px]';
  return (
    <div className="min-w-0 overflow-x-auto">
      <table className="w-full table-fixed border-collapse [direction:ltr]">
        <colgroup>
          <col style={{ width: '2.75rem' }} />
          {Array.from({ length: ways }, (_, wayIndex) => (
            <Fragment key={wayIndex}>
              <col style={{ width: '1.5rem' }} />
              <col style={{ width: '3rem' }} />
              <col />
            </Fragment>
          ))}
        </colgroup>
        <thead>
          <tr>
            <th className={`${head} text-start`}>{t('cacheWalk.labels.colSet')}</th>
            {Array.from({ length: ways }, (_, wayIndex) => (
              <Fragment key={wayIndex}>
                <th className={head}>{t('cacheWalk.labels.valid')}</th>
                <th className={head}>{t('cacheWalk.labels.colTag')}</th>
                <th className={`${head} text-start`}>{t('cacheWalk.labels.colData')}</th>
              </Fragment>
            ))}
          </tr>
        </thead>
        <tbody>
          {sets.map((set) => {
            const rowActive = activeSet === set.index;
            return (
              <tr key={set.index} className={rowActive ? 'bg-accent/10' : undefined}>
                <td
                  className={`${cell} text-start text-[10px] ${rowActive ? 'font-bold text-foreground' : 'text-text-subtle'}`}
                >
                  {set.index}
                </td>
                {set.ways.map((way, wayIndex) => {
                  const wayActive = rowActive && activeWay === wayIndex;
                  const lru = lruVisible && way.lru;
                  const base = `${cell} text-center ${wayActive ? 'bg-accent/20' : ''} ${lru ? 'bg-destructive/10' : ''}`;
                  return (
                    <Fragment key={wayIndex}>
                      <td className={`${base} ${way.valid ? 'font-bold text-foreground' : 'text-text-subtle'}`}>
                        {way.valid ? '1' : '0'}
                      </td>
                      <td className={`${base} ${way.valid ? 'text-foreground' : 'text-text-subtle'}`}>
                        {way.tag ?? '—'}
                      </td>
                      <td className={`${base} text-start`}>
                        <span className="inline-flex flex-wrap items-center gap-1">
                          {way.words.map((word, position) => (
                            <Fragment key={position}>
                              {position > 0 && <span className="text-[10px] text-text-subtle">·</span>}
                              <span
                                className={`rounded px-1 text-[10px] ${
                                  wayActive ? 'bg-accent/25 text-foreground' : 'text-text-subtle'
                                }`}
                              >
                                {ways > 1 ? '' : `${t('cacheWalk.labels.wordShort', { index: position })} `}
                                {word ?? '—'}
                              </span>
                            </Fragment>
                          ))}
                          {lru && (
                            <span className="rounded bg-destructive/15 px-1 text-[9px] font-bold text-destructive">
                              {t('cacheWalk.labels.lruEvict')}
                            </span>
                          )}
                        </span>
                      </td>
                    </Fragment>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function CacheComparator({ step }: { step: CacheWalkStep }) {
  const t = useT('coLessons');
  const set = step.activeSet === null ? undefined : step.sets.find((entry) => entry.index === step.activeSet);
  const way = set && step.activeWay !== null ? set.ways[step.activeWay] : undefined;
  const stored = step.tagCompare ? step.tagCompare.stored : way && way.valid ? way.tag : null;
  const incoming = step.tagCompare ? step.tagCompare.incoming : step.inspector ? step.inspector.tag : null;
  const valid = way ? way.valid : null;
  const box = 'rounded border border-border/60 px-1.5 py-0.5 font-mono text-[10px] text-foreground';
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1 [direction:ltr]">
      <span className={box}>
        {t('cacheWalk.labels.storedTag', { tag: stored ?? '—' })}
      </span>
      <span className="font-mono text-[11px] text-text-subtle">=</span>
      <span className={box}>
        {t('cacheWalk.labels.incomingTag', { tag: incoming ?? '—' })}
      </span>
      <span className="font-mono text-[11px] text-text-subtle">∧</span>
      <span className={box}>
        {t('cacheWalk.labels.valid')} {valid === null ? '—' : valid ? '1' : '0'}
      </span>
      <span className="font-mono text-[11px] text-text-subtle">→</span>
      <VerdictBadge verdict={step.verdict} compare={false} />
    </div>
  );
}

function Inspector({ step }: { step: CacheWalkStep }) {
  const t = useT('coLessons');
  const inspector = step.inspector;
  if (!inspector) return null;
  const field = (show: boolean, tone: 'tag' | 'index' | 'offset') => {
    if (!show) return LESSON_FIELD_CLASS;
    if (tone === 'tag') return LESSON_FIELD_TAG_CLASS;
    if (tone === 'index') return LESSON_FIELD_INDEX_CLASS;
    return LESSON_FIELD_OFFSET_CLASS;
  };
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className={CO_STAGE_TOP_CLASS}>
        <span className={CO_SECTION_CLASS}>{t('cacheWalk.labels.inspectorTitle')}</span>
        <span className="font-mono text-[12px] font-bold text-foreground [direction:ltr]">
          {t('cacheWalk.labels.hexValue', { hex: inspector.hex })}
        </span>
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
        <span className="font-mono text-[10px] text-text-subtle">{t('cacheWalk.labels.addressBar')}</span>
        <div className="flex min-w-0 items-stretch gap-1 [direction:ltr]">
          <div className={field(inspector.show.tag, 'tag')} style={{ flexGrow: inspector.tagBits, flexBasis: 0, minWidth: 0 }}>
            <span className={LESSON_FIELD_NAME_CLASS}>{t('cacheWalk.labels.fieldTag', { bits: inspector.tagBits })}</span>
            <span className={LESSON_FIELD_RANGE_CLASS}>
              {inspector.show.tag ? t('cacheWalk.labels.valueTag', { value: inspector.tag }) : '—'}
            </span>
          </div>
          <div className={field(inspector.show.index, 'index')} style={{ flexGrow: inspector.indexBits, flexBasis: 0, minWidth: '4.75rem' }}>
            <span className={LESSON_FIELD_NAME_CLASS}>
              {t('cacheWalk.labels.fieldIndex', { bits: inspector.indexBits })}
            </span>
            <span className={LESSON_FIELD_RANGE_CLASS}>
              {inspector.show.index ? t('cacheWalk.labels.valueIndex', { value: inspector.index }) : '—'}
            </span>
          </div>
          <div className={field(inspector.show.offset, 'offset')} style={{ flexGrow: inspector.offsetBits, flexBasis: 0, minWidth: '4.75rem' }}>
            <span className={LESSON_FIELD_NAME_CLASS}>{t('cacheWalk.labels.fieldOffset')}</span>
            <span className={LESSON_FIELD_RANGE_CLASS}>
              {inspector.show.offset ? t('cacheWalk.labels.valueOffset', { value: inspector.offset }) : '—'}
            </span>
          </div>
        </div>
        <div className="flex items-center font-mono text-[9px] text-text-subtle [direction:ltr]">
          <span style={{ flexGrow: inspector.tagBits, flexBasis: 0 }}>31</span>
          <span style={{ flexGrow: inspector.indexBits, flexBasis: 0, minWidth: '4.75rem' }}>{32 - inspector.tagBits}</span>
          <span style={{ flexGrow: inspector.offsetBits, flexBasis: 0, minWidth: '4.75rem' }}>
            {32 - inspector.tagBits - inspector.indexBits}
          </span>
          <span>0</span>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5 font-mono text-[11px] text-foreground [direction:ltr]">
        <span className={LESSON_WORD_CLASS}>{t('cacheWalk.labels.derivedBlock', { value: inspector.block })}</span>
        <span className={LESSON_WORD_CLASS}>{t('cacheWalk.labels.derivedIndex', { value: inspector.index })}</span>
        <span className={LESSON_WORD_CLASS}>{t('cacheWalk.labels.derivedTag', { value: inspector.tag })}</span>
        <span className={LESSON_WORD_CLASS}>{t('cacheWalk.labels.derivedOffset', { value: inspector.offset })}</span>
        <span className={LESSON_WORD_CLASS}>{t('cacheWalk.labels.derivedWord', { value: inspector.word })}</span>
      </div>
      {inspector.toggleWord && (
        <p className={LESSON_SCENE_NOTE_CLASS}>{t('cacheWalk.labels.toggleLine')}</p>
      )}
      {inspector.arithmetic.length > 0 && (
        <div className={LESSON_CARD_CLASS}>
          <span className={LESSON_CARD_TITLE_CLASS}>{t('cacheWalk.labels.arithmeticTitle')}</span>
          <div className="flex min-w-0 flex-col gap-0.5">
            {inspector.arithmetic.map((line, position) => (
              <span key={position} className={LESSON_FORMULA_CLASS}>
                {line}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function TraceStrip({ step }: { step: CacheWalkStep }) {
  const t = useT('coLessons');
  const trace = step.trace;
  if (!trace) return null;
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className={CO_SECTION_CLASS}>{t('cacheWalk.labels.traceTitle')}</span>
      <div className={LESSON_SCENE_SCROLL_CLASS}>
        <div className="flex min-w-0 flex-wrap gap-1 [direction:ltr]">
          {trace.addresses.map((address, position) => {
            const result = trace.results[position];
            const current = trace.index === position;
            return (
              <span key={position} className={current ? LESSON_TRACE_CHIP_ACTIVE_CLASS : LESSON_TRACE_CHIP_CLASS}>
                <span className="text-[9px] opacity-70">{position + 1}</span>
                <span>{hexAddress(address)}</span>
                {result && (
                  <span className={result === 'M' ? LESSON_RESULT_MISS_CLASS : LESSON_RESULT_HIT_CLASS}>
                    {result}
                  </span>
                )}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StatsGrid({ stats }: { stats: CacheStats }) {
  const t = useT('coLessons');
  const items = [
    { key: 'accesses', labelKey: 'cacheWalk.labels.statsAccesses', value: String(stats.accesses) },
    { key: 'hits', labelKey: 'cacheWalk.labels.statsHits', value: String(stats.hits) },
    { key: 'misses', labelKey: 'cacheWalk.labels.statsMisses', value: String(stats.misses) },
    { key: 'hitRate', labelKey: 'cacheWalk.labels.statsHitRate', value: percentText(t, stats) },
  ];
  return (
    <div className={CO_STAT_GRID_CLASS}>
      {items.map((item) => (
        <div key={item.key} className={CO_STAT_CLASS}>
          <span className={CO_STAT_LABEL_CLASS}>{t(item.labelKey)}</span>
          <span className={CO_STAT_VALUE_CLASS} dir="ltr">
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
}

function Panel({ panel }: { panel: CachePanel }) {
  const t = useT('coLessons');
  if (panel.kind === 'strips') {
    return (
      <div className={LESSON_CARD_CLASS}>
        <span className={LESSON_CARD_TITLE_CLASS}>
          {t(panel.count === 1 ? 'cacheWalk.labels.stripsTitle' : 'cacheWalk.labels.stripsTitleFive')}
        </span>
        <div className="flex min-w-0 flex-col gap-1 overflow-x-auto">
          {Array.from({ length: panel.count }, (_, strip) => (
            <div key={strip} className={LESSON_BIT_STRIP_CLASS}>
              <span className={LESSON_STRIP_CPU_CLASS} />
              {Array.from({ length: 99 }, (_, cell) => (
                <span key={cell} className={LESSON_STRIP_STALL_CLASS} />
              ))}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-text-subtle">
          <span className="inline-flex items-center gap-1.5">
            <span className={LESSON_STRIP_CPU_CLASS} />
            {t('cacheWalk.labels.stallCpu')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className={LESSON_STRIP_STALL_CLASS} />
            {t('cacheWalk.labels.stallMiss')}
          </span>
          <span className="font-mono">{t('cacheWalk.labels.idleCounter', { count: panel.count * 99 })}</span>
        </div>
      </div>
    );
  }
  if (panel.kind === 'code') {
    const addresses = [0, 4, 8, 12];
    const pulse = panel.pulse;
    return (
      <div className={LESSON_CARD_CLASS}>
        <span className={LESSON_CARD_TITLE_CLASS}>{t('cacheWalk.labels.codeTitle')}</span>
        <div className="flex min-w-0 flex-col gap-0.5">
          {panel.lines.map((line, position) => (
            <span key={position} className={LESSON_FORMULA_CLASS}>
              {line}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className={pulse === 'sum' ? LESSON_CARD_ACTIVE_CLASS : LESSON_CARD_CLASS}>
            <span className={LESSON_CARD_TITLE_CLASS}>{t('cacheWalk.labels.loopSum')}</span>
            {pulse === 'sum' && (
              <span className="font-mono text-[10px] text-accent" dir="ltr">
                {t('cacheWalk.labels.loopSame')}
              </span>
            )}
          </div>
          <div
            className={`flex flex-wrap items-center gap-1.5 rounded-lg p-1.5 ${
              pulse === 'block' ? 'border border-dashed border-accent bg-accent/5' : ''
            }`}
          >
            {addresses.map((address, cell) => (
              <div
                key={address}
                className={pulse === 'array' || pulse === 'block' ? LESSON_CARD_ACTIVE_CLASS : LESSON_CARD_CLASS}
              >
                <span className={LESSON_CARD_TITLE_CLASS}>{t('cacheWalk.labels.arrayCell', { index: cell })}</span>
                <span className="font-mono text-[11px] text-foreground" dir="ltr">
                  {address}
                </span>
              </div>
            ))}
            {pulse === 'block' && (
              <span className="w-full text-[11px] text-text-subtle">{t('cacheWalk.labels.blockTitle')}</span>
            )}
          </div>
        </div>
      </div>
    );
  }
  if (panel.kind === 'terms') {
    const terms = [
      'cacheWalk.labels.termHit',
      'cacheWalk.labels.termMiss',
      'cacheWalk.labels.termHitRate',
      'cacheWalk.labels.termMissRate',
    ];
    return (
      <div className={LESSON_CARD_CLASS}>
        <span className={LESSON_CARD_TITLE_CLASS}>{t('cacheWalk.labels.termsTitle')}</span>
        <div className={LESSON_BIT_STRIP_CLASS}>
          {terms.map((key) => (
            <span key={key} className={LESSON_BIT_ACTIVE_CLASS}>
              {t(key)}
            </span>
          ))}
        </div>
      </div>
    );
  }
  if (panel.kind === 'analogy') {
    return (
      <div className={LESSON_CARD_CLASS}>
        <span className={LESSON_CARD_TITLE_CLASS}>{t('cacheWalk.labels.analogyTitle')}</span>
        <div className="flex min-w-0 flex-col gap-2">
          <span className={LESSON_SCENE_NOTE_CLASS}>{t('cacheWalk.labels.analogyDesk')}</span>
          <div className={LESSON_BIT_STRIP_CLASS}>
            {Array.from({ length: 8 }, (_, slot) => (
              <span key={slot} className={LESSON_BIT_CLASS}>
                {t('cacheWalk.labels.bookLabel', { block: slot })}
              </span>
            ))}
          </div>
          <span className={LESSON_SCENE_NOTE_CLASS}>{t('cacheWalk.labels.analogyShelf')}</span>
          <div className={LESSON_BIT_STRIP_CLASS}>
            {Array.from({ length: 9 }, (_, book) => (
              <span key={book} className={book === 8 ? LESSON_BIT_ACTIVE_CLASS : LESSON_BIT_CLASS}>
                {t('cacheWalk.labels.bookLabel', { block: book })}
              </span>
            ))}
          </div>
          <span className={LESSON_SCENE_NOTE_CLASS}>{t('cacheWalk.labels.analogySwap')}</span>
        </div>
      </div>
    );
  }
  if (panel.kind === 'formulas') {
    return (
      <div className={LESSON_CARD_CLASS}>
        {panel.titleKey && <span className={LESSON_CARD_TITLE_CLASS}>{t(panel.titleKey)}</span>}
        <div className="flex min-w-0 flex-col gap-0.5">
          {panel.lines.map((line, position) => (
            <span key={position} className={LESSON_FORMULA_CLASS}>
              {line}
            </span>
          ))}
        </div>
      </div>
    );
  }
  if (panel.kind === 'tagTable') {
    return (
      <div className={LESSON_CARD_CLASS}>
        <span className={LESSON_CARD_TITLE_CLASS}>{t('cacheWalk.labels.tagTableTitle')}</span>
        <div className={LESSON_SCENE_SCROLL_CLASS}>
          <table className={LESSON_TABLE_CLASS}>
            <thead>
              <tr>
                <th className={LESSON_TABLE_HEAD_CLASS}>{t('cacheWalk.labels.colBlock')}</th>
                <th className={LESSON_TABLE_HEAD_CLASS}>{t('cacheWalk.labels.colIndex')}</th>
                <th className={LESSON_TABLE_HEAD_CLASS}>{t('cacheWalk.labels.colTag')}</th>
              </tr>
            </thead>
            <tbody>
              {panel.rows.map((row) => {
                const shared = row.index === 0 && (row.block === 0 || row.block === 8);
                const cell = shared ? LESSON_TABLE_CELL_ACTIVE_CLASS : LESSON_TABLE_CELL_CLASS;
                return (
                  <tr key={row.block}>
                    <td className={cell} dir="ltr">
                      {row.block}
                    </td>
                    <td className={cell} dir="ltr">
                      {row.index}
                    </td>
                    <td className={cell} dir="ltr">
                      {row.tag}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
  if (panel.kind === 'bars') {
    return (
      <div className={LESSON_CARD_CLASS}>
        {panel.titleKey && <span className={LESSON_CARD_TITLE_CLASS}>{t(panel.titleKey)}</span>}
        <div className="flex min-w-0 flex-col gap-2">
          {panel.bars.map((bar, position) => (
            <div key={position} className="flex min-w-0 items-center gap-2">
              <span className="w-24 shrink-0 text-[11px] text-text-subtle">
                {bar.labelKey ? t(bar.labelKey) : bar.label}
              </span>
              <div className={LESSON_BAR_TRACK_CLASS}>
                <div
                  className={bar.highlight ? LESSON_BAR_FILL_ACTIVE_CLASS : LESSON_BAR_FILL_CLASS}
                  style={{ width: `${Math.min(100, (bar.value / panel.max) * 100)}%` }}
                />
                {panel.dashed !== undefined && (
                  <span
                    className="absolute inset-y-0 border-s-2 border-dashed border-destructive"
                    style={{ insetInlineStart: `${(panel.dashed / panel.max) * 100}%` }}
                  />
                )}
              </div>
              <span className="w-14 shrink-0 text-end font-mono text-[11px] font-semibold text-foreground [direction:ltr]">
                {bar.display}
              </span>
            </div>
          ))}
        </div>
        {panel.noteKey && <p className={LESSON_SCENE_NOTE_CLASS}>{t(panel.noteKey)}</p>}
      </div>
    );
  }
  if (panel.kind === 'cards') {
    return (
      <div className={LESSON_CARD_CLASS}>
        {panel.titleKey && <span className={LESSON_CARD_TITLE_CLASS}>{t(panel.titleKey)}</span>}
        <div className={panel.cards.length >= 3 ? LESSON_GRID_THREE_CLASS : LESSON_GRID_TWO_CLASS}>
          {panel.cards.map((card) => (
            <div key={card.titleKey} className={LESSON_CARD_CLASS}>
              <span className={LESSON_CARD_TITLE_CLASS}>{t(card.titleKey)}</span>
              {card.value && (
                <span className="font-mono text-[16px] font-bold text-foreground [direction:ltr]">
                  {card.value}
                </span>
              )}
              {card.bodyKey && (
                <p className={LESSON_SCENE_NOTE_CLASS}>
                  {t(card.bodyKey, card.bodyParams as Record<string, string | number>)}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (panel.kind === 'stats') {
    return (
      <div className={LESSON_CARD_CLASS}>
        {panel.titleKey && <span className={LESSON_CARD_TITLE_CLASS}>{t(panel.titleKey)}</span>}
        <div className={LESSON_STAT_GRID_CLASS}>
          {panel.items.map((item) => (
            <div key={item.labelKey} className={LESSON_CARD_CLASS}>
              <span className={LESSON_CARD_TITLE_CLASS}>{t(item.labelKey)}</span>
              <span className="font-mono text-[15px] font-bold text-foreground [direction:ltr]">
                {item.value}
              </span>
            </div>
          ))}
        </div>
        {panel.noteKey && <p className={LESSON_SCENE_NOTE_CLASS}>{t(panel.noteKey)}</p>}
      </div>
    );
  }
  if (panel.kind === 'chips') {
    return (
      <div className={LESSON_CARD_CLASS}>
        {panel.titleKey && <span className={LESSON_CARD_TITLE_CLASS}>{t(panel.titleKey)}</span>}
        <div className={LESSON_BIT_STRIP_CLASS}>
          {panel.items.map((item, position) => (
            <span
              key={item}
              className={panel.highlight?.includes(position) ? LESSON_BIT_ACTIVE_CLASS : LESSON_BIT_CLASS}
            >
              {item}
            </span>
          ))}
        </div>
        {panel.noteKey && <p className={LESSON_SCENE_NOTE_CLASS}>{t(panel.noteKey)}</p>}
      </div>
    );
  }
  return (
    <div className={LESSON_CARD_CLASS}>
      {panel.titleKey && <span className={LESSON_CARD_TITLE_CLASS}>{t(panel.titleKey)}</span>}
      <div className="flex min-w-0 flex-col gap-1.5">
        {panel.items.map((item) => (
          <div key={item.nameKey} className={LESSON_LEVEL_CLASS}>
            <span className="text-[12px] font-semibold text-foreground">{t(item.nameKey)}</span>
            <span className="font-mono text-[11px] text-text-subtle [direction:ltr]">
              {item.rateKey ? t(item.rateKey) : item.rate}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CacheWalkScene({
  step,
  onSelectStep,
}: {
  step: CacheWalkStep;
  onSelectStep?: (stepId: string) => void;
}) {
  const t = useT('coLessons');
  const [lruOverride, setLruOverride] = useState<boolean | null>(null);
  const showLru = lruOverride ?? step.lruView;
  const showTool = step.sets.length > 0;
  const showMainGrid = showTool && step.variant !== 'replay13';

  return (
    <div className={LESSON_SCENE_CLASS} data-contract={step.contract}>
      <div className={LESSON_CONTROLS_CLASS}>
        <span className={LESSON_BADGE_OFF_CLASS}>{step.contract}</span>
        <span className={CO_SECTION_CLASS}>{t('cacheWalk.labels.assoc')}</span>
        <div className="flex flex-wrap gap-1">
          {CACHE_ASSOCS.map((assoc) => (
            <button
              key={assoc}
              type="button"
              className={step.associativity === assoc ? LESSON_TOGGLE_ON_CLASS : LESSON_TOGGLE_CLASS}
              aria-pressed={step.associativity === assoc}
              disabled={!onSelectStep}
              onClick={() => onSelectStep?.(ASSOC_TARGETS[assoc])}
            >
              {t(`cacheWalk.labels.assoc${assoc}`)}
            </button>
          ))}
        </div>
        {step.lruAvailable && (
          <button
            type="button"
            className={showLru ? LESSON_TOGGLE_ON_CLASS : LESSON_TOGGLE_CLASS}
            aria-pressed={showLru}
            onClick={() => setLruOverride(!showLru)}
          >
            {t('cacheWalk.labels.lruToggle')}
          </button>
        )}
      </div>

      {step.variant === 'hierarchy' && (
        <div className={LESSON_CARD_CLASS}>
          <span className={LESSON_CARD_TITLE_CLASS}>{t('cacheWalk.labels.hierarchyTitle')}</span>
          <div className="flex flex-wrap items-stretch gap-2">
            {[
              ['hierarchyCpu', 'hierarchyCpuTime'],
              ['hierarchyL1', 'hierarchyL1Time'],
              ['hierarchyDram', 'hierarchyDramTime'],
            ].map(([nameKey, timeKey], position) => (
              <div key={nameKey} className="flex min-w-0 items-center gap-2">
                <div className={position === 1 ? LESSON_CARD_ACTIVE_CLASS : LESSON_CARD_CLASS}>
                  <span className="text-[12px] font-bold text-foreground">{t(`cacheWalk.labels.${nameKey}`)}</span>
                  <span className="font-mono text-[11px] text-text-subtle [direction:ltr]">
                    {t(`cacheWalk.labels.${timeKey}`)}
                  </span>
                </div>
                {position < 2 && <span className="text-text-subtle" aria-hidden="true">←</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {showTool && (
        <div className="grid min-w-0 gap-3 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          {showMainGrid && (
            <div className="flex min-w-0 flex-col gap-2">
              <div className={CO_STAGE_TOP_CLASS}>
                <span className={CO_SECTION_CLASS}>{t('cacheWalk.labels.cacheTitle')}</span>
                <div className="flex flex-wrap items-center gap-1">
                  <VerdictBadge verdict={step.verdict} compare={step.tagCompare !== null && step.variant === 'tagCompare'} />
                  {step.evicted !== null && (
                    <span className={LESSON_BADGE_MISS_CLASS}>
                      {t('cacheWalk.labels.evictedBadge', { block: step.evicted })}
                    </span>
                  )}
                </div>
              </div>
              {step.variant === 'params' && (
                <p className={LESSON_SCENE_NOTE_CLASS}>{t('cacheWalk.labels.paramsTitle')}</p>
              )}
              {step.variant === 'reset' && (
                <p className={LESSON_SCENE_NOTE_CLASS}>{t('cacheWalk.labels.resetTitle')}</p>
              )}
              {step.variant === 'rowExpand' && (
                <p className={LESSON_SCENE_NOTE_CLASS}>{t('cacheWalk.labels.rowExpandTitle')}</p>
              )}
              {step.variant === 'oneWaySets' && (
                <p className={LESSON_SCENE_NOTE_CLASS}>{t('cacheWalk.labels.oneWayTitle')}</p>
              )}
              {step.variant === 'conflictMiss' && (
                <span className={LESSON_BADGE_MISS_CLASS}>{t('cacheWalk.labels.conflictMiss')}</span>
              )}
              <CacheTable
                sets={step.sets}
                associativity={step.associativity}
                activeSet={step.activeSet}
                activeWay={step.activeWay}
                lruVisible={showLru}
              />
              {step.inspector && <CacheComparator step={step} />}
              {showLru && <p className={LESSON_SCENE_NOTE_CLASS}>{t('cacheWalk.labels.lruNote')}</p>}
            </div>
          )}

          {(step.inspector || step.variant === 'tagCompare') && (
            <div className="flex min-w-0 flex-col gap-2">
              <Inspector step={step} />
              {step.tagCompare && step.variant === 'tagCompare' && (
                <div className={LESSON_CARD_CLASS}>
                  <span className={LESSON_CARD_TITLE_CLASS}>{t('cacheWalk.labels.tagCompareTitle')}</span>
                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                    <span className={LESSON_WORD_CLASS}>
                      {t('cacheWalk.labels.storedTag', { tag: step.tagCompare.stored ?? '—' })}
                    </span>
                    <span className={LESSON_WORD_CLASS}>
                      {t('cacheWalk.labels.incomingTag', { tag: step.tagCompare.incoming })}
                    </span>
                    {step.tagCompare.mismatch && (
                      <span className={LESSON_BADGE_MISS_CLASS}>{t('cacheWalk.labels.tagMismatch')}</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {step.trace && <TraceStrip step={step} />}

      {step.secondary && step.variant === 'replay13' && (
        <div className="flex min-w-0 flex-col gap-2">
          <span className={CO_SECTION_CLASS}>{t('cacheWalk.labels.replayTitle')}</span>
          <div className={LESSON_GRID_TWO_CLASS}>
            <div className={LESSON_CARD_ACTIVE_CLASS}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={LESSON_CARD_TITLE_CLASS}>{t('cacheWalk.labels.primaryFourWay')}</span>
                <VerdictBadge verdict={step.verdict} compare={false} />
              </div>
              <CacheTable
                sets={step.sets}
                associativity={step.associativity}
                activeSet={step.activeSet}
                activeWay={step.activeWay}
                lruVisible={showLru}
              />
              <p className={LESSON_SCENE_NOTE_CLASS}>{t('cacheWalk.labels.primaryNote')}</p>
            </div>
            <div className={LESSON_CARD_CLASS}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={LESSON_CARD_TITLE_CLASS}>{t('cacheWalk.labels.secondaryTwoWay')}</span>
                <VerdictBadge verdict={step.secondary.verdict} compare={false} />
              </div>
              <CacheTable
                sets={step.secondary.sets}
                associativity={step.secondary.associativity}
                activeSet={step.secondary.activeSet}
                activeWay={step.secondary.activeWay}
                lruVisible={showLru}
              />
              {step.secondary.evicted !== null && (
                <span className={LESSON_BADGE_MISS_CLASS}>
                  {t('cacheWalk.labels.evictedBadge', { block: step.secondary.evicted })}
                </span>
              )}
              <p className={LESSON_SCENE_NOTE_CLASS}>{t('cacheWalk.labels.secondaryNote')}</p>
            </div>
          </div>
        </div>
      )}

      {step.stats !== null && (
        <div className="flex min-w-0 flex-col gap-1.5">
          <span className={CO_SECTION_CLASS}>{t('cacheWalk.labels.statsTitle')}</span>
          <StatsGrid stats={step.stats} />
        </div>
      )}

      {step.panel && <Panel panel={step.panel} />}

      {!showTool && !step.panel && step.variant === 'tool' && (
        <p className={LESSON_SCENE_NOTE_CLASS}>{t('cacheWalk.labels.emptyToolNote')}</p>
      )}
    </div>
  );
}
