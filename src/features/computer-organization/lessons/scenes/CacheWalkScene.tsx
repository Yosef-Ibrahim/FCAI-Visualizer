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
  BLOCK_SIZE_MODELS,
  CACHE_ASSOCS,
  arithmeticFor,
  decodeCacheAddress,
  hexAddress,
  type CacheAssoc,
  type CacheInspector,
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
  LESSON_WORD_ACTIVE_CLASS,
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
  const wayHead =
    'border-b border-border/60 px-0.5 pb-1 text-center font-mono text-[10px] leading-tight font-bold text-foreground';
  const cell = 'border-b border-border/30 px-1 py-1 font-mono text-[11px]';
  return (
    <div className="min-w-0 overflow-x-auto">
      <table className="w-full table-fixed border-collapse [direction:ltr]">
        <colgroup>
          <col style={{ width: '2.25rem' }} />
          {Array.from({ length: ways }, (_, wayIndex) => (
            <Fragment key={wayIndex}>
              <col style={{ width: '1.25rem' }} />
              <col style={{ width: '2.25rem' }} />
              <col />
            </Fragment>
          ))}
        </colgroup>
        <thead>
          <tr>
            <th rowSpan={2} className={`${head} align-bottom text-start`}>
              {t('cacheWalk.labels.colSet')}
            </th>
            {Array.from({ length: ways }, (_, wayIndex) => (
              <th key={wayIndex} colSpan={3} className={wayHead}>
                {t('cacheWalk.labels.wayTitle', { index: wayIndex })}
              </th>
            ))}
          </tr>
          <tr>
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
                              <span aria-hidden="true">← </span>
                              {t('cacheWalk.labels.lruEvict')}
                            </span>
                          )}
                        </span>
                        {lruVisible && (
                          <span
                            className={`mt-0.5 block rounded px-1 font-mono text-[9px] leading-tight break-words whitespace-normal ${
                              way.valid
                                ? lru
                                  ? 'bg-destructive/15 font-bold text-destructive'
                                  : 'bg-background/60 text-foreground'
                                : 'text-text-subtle'
                            }`}
                          >
                            {way.valid && way.lastUsed !== null
                              ? t('cacheWalk.labels.lastUsedAccess', { use: way.lastUsed })
                              : t('cacheWalk.labels.lastUsedNone')}
                          </span>
                        )}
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

/** One tag comparator per way, feeding an OR gate, as in the book. */
function WayComparators({ step, inspector }: { step: CacheWalkStep; inspector: CacheInspector }) {
  const t = useT('coLessons');
  if (step.activeSet === null) return null;
  const set = step.sets.find((entry) => entry.index === step.activeSet);
  if (!set) return null;
  const incoming = step.tagCompare ? step.tagCompare.incoming : inspector.tag;
  const box = 'flex min-w-0 flex-col gap-0.5 rounded-md border px-1.5 py-1 font-mono text-[9px] leading-tight';
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className={CO_SECTION_CLASS}>{t('cacheWalk.labels.comparatorTitle')}</span>
      <div className="flex min-w-0 flex-wrap items-center gap-1 [direction:ltr]">
        {set.ways.map((way, wayIndex) => {
          // On a miss the active way has already been filled; the comparator
          // must show what it held at lookup time so it agrees with the verdict.
          const filled = step.verdict === 'miss' && step.activeWay === wayIndex;
          const storedTag = filled
            ? (step.tagCompare ? step.tagCompare.stored : null)
            : way.tag;
          const valid = filled
            ? (step.tagCompare ? step.tagCompare.stored !== null : way.valid)
            : way.valid;
          const match = valid && storedTag !== null && storedTag === incoming;
          return (
            <div
              key={wayIndex}
              className={`${box} ${match ? 'border-accent bg-accent/10' : 'border-border bg-background/60'}`}
            >
              <span className="font-bold text-text-subtle">
                {t('cacheWalk.labels.wayTitle', { index: wayIndex })}
              </span>
              <span className="text-foreground">
                {t('cacheWalk.labels.comparatorStored', { tag: storedTag ?? '—' })}
              </span>
              <span className="text-foreground">
                {t('cacheWalk.labels.comparatorIncoming', { tag: incoming })}
              </span>
              <span className="text-text-subtle">
                {t('cacheWalk.labels.comparatorValid', { valid: valid ? 1 : 0 })}
              </span>
              <span className={match ? 'font-bold text-success' : 'text-text-subtle'}>
                {t(match ? 'cacheWalk.labels.comparatorMatch' : 'cacheWalk.labels.comparatorNoMatch')}
              </span>
            </div>
          );
        })}
        <span aria-hidden="true" className="font-mono text-[11px] text-text-subtle">
          →
        </span>
        <span className="rounded-full border border-border bg-background/60 px-2 py-1 font-mono text-[10px] font-bold text-foreground">
          {t('cacheWalk.labels.orGate')}
        </span>
        <span aria-hidden="true" className="font-mono text-[11px] text-text-subtle">
          →
        </span>
        <VerdictBadge verdict={step.verdict} compare={step.verdict === null} />
      </div>
    </div>
  );
}

/** The block offset drives a 4-to-1 mux that picks one word of the block. */
function WordMux({ step, inspector }: { step: CacheWalkStep; inspector: CacheInspector }) {
  const t = useT('coLessons');
  const set = step.activeSet === null ? undefined : step.sets.find((entry) => entry.index === step.activeSet);
  const way =
    set && step.activeWay !== null && set.ways[step.activeWay]
      ? set.ways[step.activeWay]
      : undefined;
  const words = way ? way.words : Array.from({ length: 4 }, () => null);
  const word = inspector.word;
  return (
    <div className={LESSON_CARD_CLASS}>
      <span className={LESSON_CARD_TITLE_CLASS}>{t('cacheWalk.labels.muxTitle')}</span>
      <div className="flex min-w-0 flex-wrap items-center gap-2 [direction:ltr]">
        <div className="flex min-w-0 flex-col gap-1">
          {words.map((wordValue, position) => (
            <span
              key={position}
              className={`flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[10px] ${
                position === word
                  ? 'border-accent bg-accent/15 font-bold text-foreground'
                  : 'border-border bg-background/60 text-text-subtle'
              }`}
            >
              <span>{t('cacheWalk.labels.wordShort', { index: position })}</span>
              <span>{wordValue ?? '—'}</span>
              {position === word && <span aria-hidden="true">←</span>}
            </span>
          ))}
        </div>
        <div className="flex min-w-0 flex-col items-center gap-1">
          <span className="rounded-md border border-accent/60 bg-accent/10 px-2 py-1 font-mono text-[10px] font-bold text-foreground">
            {t('cacheWalk.labels.muxLabel')}
          </span>
          <span className="text-center font-mono text-[9px] text-text-subtle">
            {t('cacheWalk.labels.muxSelect', { word })}
          </span>
        </div>
        <span aria-hidden="true" className="font-mono text-[11px] text-text-subtle">
          →
        </span>
        <span className="rounded-md border border-accent bg-accent/15 px-2 py-1 font-mono text-[10px] font-bold text-foreground">
          {t('cacheWalk.labels.muxOut', { word })}
        </span>
      </div>
    </div>
  );
}

const ADDRESS_CELL_BASE =
  'flex h-6 min-w-0 flex-1 items-center justify-center rounded-[2px] border font-mono text-[8px] leading-none';
const ADDRESS_CELL_IDLE = 'border-border bg-background/60 text-text-subtle';
const ADDRESS_CELL_TAG = 'border-warning bg-warning/20 font-bold text-foreground';
const ADDRESS_CELL_INDEX = 'border-accent bg-accent/20 font-bold text-foreground';
const ADDRESS_CELL_OFFSET = 'border-accent-4 bg-accent-4/20 font-bold text-foreground';

/** One bar of 32 bit cells, split strictly in proportion to the field widths. */
function AddressBar({ inspector }: { inspector: CacheInspector }) {
  const t = useT('coLessons');
  const { tagBits, indexBits, offsetBits, show } = inspector;
  const offsetStart = 32 - offsetBits;
  const indexStart = offsetStart - indexBits;
  const indexCenter = ((indexStart + offsetStart) / 2 / 32) * 100;
  const offsetCenter = ((offsetStart + 32) / 2 / 32) * 100;
  const cellClass = (position: number): string => {
    if (position >= offsetStart) return show.offset ? ADDRESS_CELL_OFFSET : ADDRESS_CELL_IDLE;
    if (position >= indexStart) return show.index ? ADDRESS_CELL_INDEX : ADDRESS_CELL_IDLE;
    return show.tag ? ADDRESS_CELL_TAG : ADDRESS_CELL_IDLE;
  };
  const labelTone = (active: boolean, tone: string): string =>
    `absolute font-mono text-[10px] leading-none font-bold whitespace-nowrap ${active ? tone : 'text-text-subtle'}`;
  return (
    <div className="flex min-w-0 flex-col gap-1.5 [direction:ltr]">
      <span className="font-mono text-[10px] text-text-subtle">{t('cacheWalk.labels.addressBar')}</span>
      {(show.tag || show.index || show.offset) && (
        <div className="relative h-11 w-full">
          {show.tag && (
            <span className={labelTone(true, 'text-warning')} style={{ left: 0, top: 0 }}>
              {t('cacheWalk.labels.fieldTag', { bits: tagBits })}
            </span>
          )}
          {show.index && (
            <span
              className={labelTone(true, 'text-accent')}
              style={{ right: `${100 - indexCenter}%`, top: 0 }}
            >
              {t('cacheWalk.labels.fieldIndex', { bits: indexBits })}
              <span
                aria-hidden="true"
                className="absolute right-0 bottom-0 h-8 w-px bg-border"
                style={{ right: 0, top: '0.9rem' }}
              />
            </span>
          )}
          {show.offset && (
            <span
              className={labelTone(true, 'text-accent-4')}
              style={{ right: `${100 - offsetCenter}%`, top: show.index ? '1.5rem' : 0 }}
            >
              {t('cacheWalk.labels.fieldOffset')}
              <span
                aria-hidden="true"
                className={`absolute top-[0.9rem] right-0 w-px bg-border ${show.index ? 'h-2' : 'h-8'}`}
              />
            </span>
          )}
        </div>
      )}
      <div className="flex w-full min-w-0 items-stretch gap-[1px]">
        {inspector.bits.split('').map((bit, position) => (
          <span key={position} className={`${ADDRESS_CELL_BASE} ${cellClass(position)}`}>
            {bit}
          </span>
        ))}
      </div>
      <div className="flex items-center justify-between font-mono text-[9px] text-text-subtle">
        <span>31</span>
        <span>0</span>
      </div>
    </div>
  );
}

/** The low 4 bits drop out as the block offset and split into word + byte. */
function OffsetDrop({ inspector }: { inspector: CacheInspector }) {
  const t = useT('coLessons');
  if (!inspector.show.offset) return null;
  const offsetBits = inspector.bits.slice(32 - inspector.offsetBits);
  const wordBits = offsetBits.slice(0, 2);
  const byteBits = offsetBits.slice(2);
  const cell =
    'flex h-6 w-5 items-center justify-center rounded-[2px] border border-accent-4 bg-accent-4/25 font-mono text-[10px] font-bold text-foreground';
  return (
    <div className="flex min-w-0 flex-col gap-1.5 rounded-md border border-dashed border-accent-4/70 bg-accent-4/5 p-2 [direction:ltr]">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-mono text-[10px] font-bold text-accent-4">
          {t('cacheWalk.labels.fieldOffset')}
        </span>
        {inspector.reveal.offset && (
          <span className={LESSON_WORD_ACTIVE_CLASS}>
            {t('cacheWalk.labels.valueOffset', { value: inspector.offset })}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <div className="flex flex-col items-center gap-0.5">
          <div className="flex gap-1">
            {wordBits.split('').map((bit, position) => (
              <span key={position} className={cell}>
                {bit}
              </span>
            ))}
          </div>
          <span className="font-mono text-[9px] leading-tight text-text-subtle">
            {t('cacheWalk.labels.splitWord')}
          </span>
        </div>
        <div className="flex flex-col items-center gap-0.5">
          <div className="flex gap-1">
            {byteBits.split('').map((bit, position) => (
              <span key={position} className={cell}>
                {bit}
              </span>
            ))}
          </div>
          <span className="font-mono text-[9px] leading-tight text-text-subtle">
            {t('cacheWalk.labels.splitByte')}
          </span>
        </div>
        <span className="rounded border border-accent-4/60 bg-accent-4/10 px-1.5 py-0.5 font-mono text-[10px] leading-tight font-bold text-foreground">
          {t('cacheWalk.labels.splitCaption')}
        </span>
      </div>
    </div>
  );
}

function InspectorPanel({
  step,
  inspector,
  typed,
  onTypedChange,
  onSelectAddress,
}: {
  step: CacheWalkStep;
  inspector: CacheInspector;
  typed: string;
  onTypedChange: (value: string) => void;
  onSelectAddress: (value: number) => void;
}) {
  const t = useT('coLessons');
  const chips: Array<{ key: string; text: string }> = [];
  if (inspector.reveal.block) {
    chips.push({ key: 'block', text: t('cacheWalk.labels.derivedBlock', { value: inspector.block }) });
  }
  if (inspector.reveal.index) {
    chips.push({ key: 'index', text: t('cacheWalk.labels.derivedIndex', { value: inspector.index }) });
  }
  if (inspector.reveal.tag) {
    chips.push({ key: 'tag', text: t('cacheWalk.labels.derivedTag', { value: inspector.tag }) });
  }
  if (inspector.reveal.offset) {
    chips.push({ key: 'offset', text: t('cacheWalk.labels.derivedOffset', { value: inspector.offset }) });
  }
  if (inspector.reveal.word) {
    chips.push({ key: 'word', text: t('cacheWalk.labels.derivedWord', { value: inspector.word }) });
  }
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className={CO_STAGE_TOP_CLASS}>
        <span className={CO_SECTION_CLASS}>{t('cacheWalk.labels.inspectorTitle')}</span>
        <span className="font-mono text-[12px] font-bold text-foreground [direction:ltr]">
          {t('cacheWalk.labels.hexValue', { hex: inspector.hex })}
        </span>
      </div>
      {step.variant === 'toggleWord' && (
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-[10px] text-text-subtle">{t('cacheWalk.labels.toggleAddressLabel')}</span>
          <div
            className="flex flex-wrap gap-1 [direction:ltr]"
            role="group"
            aria-label={t('cacheWalk.labels.toggleAddressLabel')}
          >
            {[0x0080, 0x0084].map((value) => (
              <button
                key={value}
                type="button"
                className={inspector.address === value ? LESSON_TOGGLE_ON_CLASS : LESSON_TOGGLE_CLASS}
                aria-pressed={inspector.address === value}
                onClick={() => onSelectAddress(value)}
              >
                {hexAddress(value)}
              </button>
            ))}
          </div>
        </div>
      )}
      {step.variant === 'typedAddress' && (
        <label className="flex min-w-0 flex-col gap-1">
          <span className="text-[10px] text-text-subtle">
            {t('cacheWalk.labels.typedAddressLabel')}
          </span>
          <input
            type="text"
            value={typed}
            onChange={(event) => onTypedChange(event.target.value)}
            spellCheck={false}
            autoComplete="off"
            className="w-full max-w-40 rounded-md border border-input bg-input-background px-2 py-1 font-mono text-[12px] text-foreground focus-visible:ring-2 focus-visible:ring-ring [direction:ltr]"
          />
        </label>
      )}
      <div className="flex min-w-0 flex-col gap-1.5">
        <AddressBar inspector={inspector} />
        <OffsetDrop inspector={inspector} />
      </div>
      {chips.length > 0 && (
        <div className="flex flex-wrap gap-1.5 font-mono text-[11px] text-foreground [direction:ltr]">
          {chips.map((chip) => (
            <span key={chip.key} className={LESSON_WORD_CLASS}>
              {chip.text}
            </span>
          ))}
        </div>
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

function EmptyInspector() {
  const t = useT('coLessons');
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className={CO_STAGE_TOP_CLASS}>
        <span className={CO_SECTION_CLASS}>{t('cacheWalk.labels.inspectorTitle')}</span>
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
        <span className="font-mono text-[10px] text-text-subtle">{t('cacheWalk.labels.addressBar')}</span>
        <div className="flex w-full min-w-0 items-stretch gap-[1px] [direction:ltr]" aria-hidden="true">
          {Array.from({ length: 32 }, (_, position) => (
            <span
              key={position}
              className="h-6 min-w-0 flex-1 rounded-[2px] border border-dashed border-border bg-background/40"
            />
          ))}
        </div>
        <p className={LESSON_SCENE_NOTE_CLASS}>{t('cacheWalk.labels.inspectorEmpty')}</p>
      </div>
    </div>
  );
}

function BlockSizePanel() {
  const t = useT('coLessons');
  const [selected, setSelected] = useState(0);
  const model = BLOCK_SIZE_MODELS[Math.min(selected, BLOCK_SIZE_MODELS.length - 1)];
  const maxPenalty = Math.max(...BLOCK_SIZE_MODELS.map((entry) => entry.missPenalty));
  const maxAmat = Math.max(...BLOCK_SIZE_MODELS.map((entry) => entry.amat));
  const rows = [
    {
      key: 'missRate',
      label: t('cacheWalk.labels.blockSizeMissRate'),
      width: model.missRate * 100,
      display: t('labels.percentValue', { percent: Math.round(model.missRate * 1000) / 10 }),
    },
    {
      key: 'penalty',
      label: t('cacheWalk.labels.blockSizePenalty'),
      width: (model.missPenalty / maxPenalty) * 100,
      display: t('cacheWalk.labels.blockSizeCycles', { value: model.missPenalty }),
    },
    {
      key: 'amat',
      label: t('cacheWalk.labels.blockSizeAmat'),
      width: (model.amat / maxAmat) * 100,
      display: t('cacheWalk.labels.blockSizeCycles', { value: model.amat.toFixed(2) }),
    },
  ];
  return (
    <div className={LESSON_CARD_CLASS}>
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <span className={LESSON_CARD_TITLE_CLASS}>{t('cacheWalk.labels.blockSizeTitle')}</span>
        <span className="font-mono text-[10px] text-text-subtle">
          {t('cacheWalk.labels.blockSizeDesign')}
        </span>
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <span className="text-[10px] text-text-subtle">{t('cacheWalk.labels.blockSizeSelect')}</span>
        <div className="flex flex-wrap gap-1" role="group" aria-label={t('cacheWalk.labels.blockSizeSelect')}>
          {BLOCK_SIZE_MODELS.map((entry, position) => (
            <button
              key={entry.blockBytes}
              type="button"
              className={position === selected ? LESSON_TOGGLE_ON_CLASS : LESSON_TOGGLE_CLASS}
              aria-pressed={position === selected}
              onClick={() => setSelected(position)}
            >
              {`${entry.blockBytes} B`}
            </button>
          ))}
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        {rows.map((row) => (
          <div key={row.key} className="flex min-w-0 items-center gap-2">
            <span className="w-24 shrink-0 text-[11px] text-text-subtle">{row.label}</span>
            <div className={LESSON_BAR_TRACK_CLASS}>
              <div
                className={`h-full bg-accent transition-[width] duration-500 ease-out motion-reduce:transition-none`}
                style={{ width: `${row.width}%` }}
              />
            </div>
            <span className="w-24 shrink-0 text-end font-mono text-[11px] font-semibold text-foreground [direction:ltr]">
              {row.display}
            </span>
          </div>
        ))}
      </div>
      <p className={LESSON_SCENE_NOTE_CLASS}>{t('cacheWalk.labels.blockSizeNote')}</p>
      <p className={LESSON_SCENE_NOTE_CLASS}>{t('cacheWalk.labels.blockSizePenaltyNote')}</p>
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
  const baseInspector = step.inspector;
  const [address, setAddress] = useState<number>(baseInspector ? baseInspector.address : 0);
  const [typed, setTyped] = useState<string>(baseInspector ? baseInspector.hex : '');
  const showLru = lruOverride ?? step.lruView;
  const showTool = step.sets.length > 0;
  const showMainGrid = showTool && step.variant !== 'replay13';
  const liveStepAddress = step.variant === 'toggleWord' || step.variant === 'typedAddress';
  const inspector: CacheInspector | null = baseInspector
    ? liveStepAddress
      ? {
          ...baseInspector,
          ...decodeCacheAddress(step.associativity, address),
          arithmetic:
            step.variant === 'typedAddress'
              ? arithmeticFor(step.associativity, address)
              : baseInspector.arithmetic,
        }
      : baseInspector
    : null;

  const handleTypedChange = (value: string): void => {
    setTyped(value);
    const cleaned = value.trim().replace(/^0x/i, '');
    if (/^[0-9a-f]{1,8}$/i.test(cleaned)) setAddress(Number.parseInt(cleaned, 16));
  };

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

      {step.variant === 'blockSize' && <BlockSizePanel />}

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
              {step.variant === 'cause' && (
                <p className="m-0 rounded-md border border-destructive/60 bg-destructive/10 px-2 py-1.5 text-[12px] leading-[1.5] font-bold text-foreground">
                  {t('cacheWalk.labels.causeCaption')}
                </p>
              )}
              <CacheTable
                sets={step.sets}
                associativity={step.associativity}
                activeSet={step.activeSet}
                activeWay={step.activeWay}
                lruVisible={showLru}
              />
              {inspector && inspector.show.offset && <WordMux step={step} inspector={inspector} />}
              {inspector && step.activeSet !== null && (
                <WayComparators step={step} inspector={inspector} />
              )}
              {showLru && <p className={LESSON_SCENE_NOTE_CLASS}>{t('cacheWalk.labels.lruNote')}</p>}
            </div>
          )}

          <div className="flex min-w-0 flex-col gap-2">
            {inspector ? (
              <InspectorPanel
                step={step}
                inspector={inspector}
                typed={typed}
                onTypedChange={handleTypedChange}
                onSelectAddress={setAddress}
              />
            ) : (
              <EmptyInspector />
            )}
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
