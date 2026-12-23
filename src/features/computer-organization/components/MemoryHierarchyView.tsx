import { useT } from '@/hooks/useT';
import {
  BLOCK_WORDS,
  HIERARCHY_LEVELS,
  HIT_TIME_CYCLES,
  MISS_PENALTY_CYCLES,
  UPPER_BLOCKS,
  averageAccessTime,
  type LocalityMode,
  type LocalityStep,
} from '../engine/memoryHierarchy';
import {
  CO_CHIP_OFF_CLASS,
  CO_CHIP_ON_CLASS,
  CO_LABEL_ACTIVE_CLASS,
  CO_LABEL_IDLE_CLASS,
  CO_NODE_ACTIVE_CLASS,
  CO_NODE_IDLE_CLASS,
  CO_OUTCOME_CHIP_ACTIVE_CLASS,
  CO_STATE_BOX_ACTIVE_CLASS,
  CO_STATE_BOX_CLASS,
  CO_STATE_CODE_CLASS,
  CO_STATE_ROW_CLASS,
  CO_STAT_CLASS,
  CO_STAT_GRID_CLASS,
  CO_STAT_LABEL_CLASS,
  CO_STAT_VALUE_CLASS,
  CO_SECTION_CLASS,
  CO_TRACE_ROW_CLASS,
} from '../computerOrganizationStyles';

const VIEW_W = 760;
const VIEW_H = 280;
const LEVEL_W = [280, 400, 520, 640] as const;
const LEVEL_Y = 30;
const LEVEL_H = 42;
const LEVEL_GAP = 56;

interface MemoryHierarchyViewProps {
  mode: LocalityMode;
  steps: LocalityStep[];
  step: LocalityStep;
  ariaLabel: string;
}

/** §5.1: the memory pyramid and a two-level trace that hits or misses per block. */
export default function MemoryHierarchyView({
  mode,
  steps,
  step,
  ariaLabel,
}: MemoryHierarchyViewProps) {
  const t = useT('computerOrganization');
  const currentIndex = step.index - 1;
  const average = Number(
    averageAccessTime(step.hits, step.total, HIT_TIME_CYCLES, MISS_PENALTY_CYCLES).toFixed(1),
  );
  const hitRatePercent = Math.round(step.hitRate * 100);

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="min-w-0 overflow-x-auto">
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={ariaLabel}
          className="mx-auto block h-auto w-full min-w-[560px] max-w-[980px] [direction:ltr]"
        >
          <text
            x={380}
            y={16}
            textAnchor="middle"
            className={`text-[10px] ${CO_LABEL_IDLE_CLASS}`}
          >
            {t('memoryHierarchy.scale.top')}
          </text>

          {HIERARCHY_LEVELS.map((level, position) => {
            const width = LEVEL_W[position] ?? LEVEL_W[LEVEL_W.length - 1];
            const x = 380 - width / 2;
            const y = LEVEL_Y + position * LEVEL_GAP;
            const active = step.hit
              ? level.id === 'cache'
              : level.id === 'cache' || level.id === 'main';
            return (
              <g key={level.id}>
                <rect
                  x={x}
                  y={y}
                  width={width}
                  height={LEVEL_H}
                  rx={8}
                  strokeWidth={active ? 2 : 1.2}
                  className={active ? CO_NODE_ACTIVE_CLASS : CO_NODE_IDLE_CLASS}
                />
                <text
                  x={380}
                  y={y + 18}
                  textAnchor="middle"
                  className={`text-[12px] font-semibold ${active ? CO_LABEL_ACTIVE_CLASS : CO_LABEL_IDLE_CLASS}`}
                >
                  {t(`memoryHierarchy.level.${level.id}.name`)}
                </text>
                <text
                  x={380}
                  y={y + 34}
                  textAnchor="middle"
                  className={`text-[10px] ${CO_LABEL_IDLE_CLASS}`}
                >
                  {t(`memoryHierarchy.level.${level.id}.tech`)}
                </text>
              </g>
            );
          })}

          <text
            x={380}
            y={274}
            textAnchor="middle"
            className={`text-[10px] ${CO_LABEL_IDLE_CLASS}`}
          >
            {t('memoryHierarchy.scale.bottom')}
          </text>
        </svg>
      </div>

      <span className={CO_SECTION_CLASS}>{t('memoryHierarchy.figure')}</span>

      <div className={CO_TRACE_ROW_CLASS}>
        <span className={CO_SECTION_CLASS}>{t('memoryHierarchy.traceTitle')}</span>
        {steps.map((entry, position) => {
          const className = position === currentIndex
            ? CO_OUTCOME_CHIP_ACTIVE_CLASS
            : entry.hit
              ? CO_CHIP_ON_CLASS
              : CO_CHIP_OFF_CLASS;
          return (
            <span
              key={entry.id}
              title={`${t('memoryHierarchy.wordTitle', { word: entry.word })}: ${t(entry.hit ? 'memoryHierarchy.hit' : 'memoryHierarchy.miss')}`}
              className={className}
              dir="ltr"
            >
              {entry.word}
            </span>
          );
        })}
        <span className={step.hit ? CO_CHIP_ON_CLASS : CO_CHIP_OFF_CLASS}>
          {t(step.hit ? 'memoryHierarchy.hit' : 'memoryHierarchy.miss')}
        </span>
      </div>
      <p className="m-0 text-[12px] leading-[1.6] text-text-subtle">
        {t(`memoryHierarchy.locality.${mode}What`)}
      </p>

      <div className="flex flex-col gap-1.5">
        <span className={CO_SECTION_CLASS}>{t('memoryHierarchy.upperTitle')}</span>
        <div className={CO_STATE_ROW_CLASS}>
          {Array.from({ length: UPPER_BLOCKS }, (_, slot) => {
            const block = step.cached[slot];
            if (block === undefined) {
              return (
                <span key={slot} className={CO_STATE_BOX_CLASS}>
                  <span className={CO_STATE_CODE_CLASS} dir="ltr">—</span>
                  <span>{t('memoryHierarchy.empty')}</span>
                </span>
              );
            }
            const first = block * BLOCK_WORDS;
            const active = block === step.block;
            return (
              <span
                key={slot}
                className={active ? CO_STATE_BOX_ACTIVE_CLASS : CO_STATE_BOX_CLASS}
              >
                <span className={CO_STATE_CODE_CLASS} dir="ltr">
                  {t('memoryHierarchy.blockChip', { block })}
                </span>
                <span>{t('memoryHierarchy.blockWords', { first, last: first + BLOCK_WORDS - 1 })}</span>
              </span>
            );
          })}
        </div>
      </div>

      <div className={CO_STAT_GRID_CLASS}>
        <div className={CO_STAT_CLASS}>
          <span className={CO_STAT_LABEL_CLASS}>{t('memoryHierarchy.stats.hits')}</span>
          <span className={CO_STAT_VALUE_CLASS} dir="ltr">
            {step.hits} / {step.total}
          </span>
        </div>
        <div className={CO_STAT_CLASS}>
          <span className={CO_STAT_LABEL_CLASS}>{t('memoryHierarchy.stats.hitRate')}</span>
          <span className={CO_STAT_VALUE_CLASS} dir="ltr">
            {hitRatePercent}%
          </span>
        </div>
        <div className={CO_STAT_CLASS}>
          <span className={CO_STAT_LABEL_CLASS}>{t('memoryHierarchy.stats.average')}</span>
          <span className={CO_STAT_VALUE_CLASS}>
            {t('memoryHierarchy.averageValue', { cycles: average })}
          </span>
        </div>
      </div>
      <p className="m-0 text-[12px] leading-[1.6] text-text-subtle">
        {t('memoryHierarchy.assumption', {
          hitTime: HIT_TIME_CYCLES,
          missPenalty: MISS_PENALTY_CYCLES,
        })}
      </p>
      <p className="m-0 text-[12px] leading-[1.6] text-text-subtle">
        {t('memoryHierarchy.analogy')}
      </p>
      <p className="m-0 text-[12px] leading-[1.6] text-text-subtle">
        {t('memoryHierarchy.note')}
      </p>
    </div>
  );
}
