import type { BloomSnapshot, BloomStep } from '../engine/bloomFilter';
import {
  BADGE_FOUND_CLASS,
  BADGE_MISS_CLASS,
  BIT_ACTIVE_CLASS,
  BIT_CLASS,
  BIT_MATCH_CLASS,
  BIT_ON_CLASS,
  CHIP_SM_ACTIVE_CLASS,
  CHIP_SM_CLASS,
  GRID_WRAP_CLASS,
  SCENE_FRAME_CLASS,
  STRIP_CLASS,
  STRIP_LABEL_CLASS,
} from '../advancedStructuresStyles';

export interface BloomFilterSceneProps {
  snapshot: BloomSnapshot | null;
  step: BloomStep | null;
  t: (key: string, params?: Record<string, unknown>) => string;
}

export default function BloomFilterScene({ snapshot, step, t }: BloomFilterSceneProps) {
  if (!snapshot) {
    return <div className={SCENE_FRAME_CLASS} />;
  }

  const active = new Set(step?.active ?? []);
  const decided = step?.phase === 'maybe' || step?.phase === 'done' || step?.phase === 'absent';
  const matchResult = step?.result === 'maybe';

  return (
    <div className={GRID_WRAP_CLASS}>
      <div className={STRIP_CLASS}>
        <span className={STRIP_LABEL_CLASS}>{t('bloom.inserted')}</span>
        {snapshot.items.length === 0 && <span>—</span>}
        {snapshot.items.map((item, index) => (
          <span
            key={`${item}-${index}`}
            className={step?.item === item && step.phase !== 'done' && step.phase !== 'maybe' && step.phase !== 'absent' ? CHIP_SM_ACTIVE_CLASS : CHIP_SM_CLASS}
          >
            {item}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-8 gap-1.5">
        {snapshot.bits.map((bit, index) => {
          const isActive = active.has(index);
          const cls = isActive
            ? decided && matchResult
              ? BIT_MATCH_CLASS
              : BIT_ACTIVE_CLASS
            : bit === 1
              ? BIT_ON_CLASS
              : BIT_CLASS;
          return (
            <div key={index} className={cls} title={`bit ${index}`}>
              <span>{bit}</span>
              <span className="text-[9px] font-normal opacity-70">{index}</span>
            </div>
          );
        })}
      </div>

      <div className={STRIP_CLASS}>
        {step && step.position >= 0 && (
          <span className={CHIP_SM_ACTIVE_CLASS}>{`h${step.hashIndex + 1}(${step.item}) = ${step.position}`}</span>
        )}
        {step?.result === 'maybe' && (
          <span className={BADGE_FOUND_CLASS}>{t('bloom.maybe', { item: step.item })}</span>
        )}
        {step?.result === 'absent' && (
          <span className={BADGE_MISS_CLASS}>{t('bloom.absent', { item: step.item })}</span>
        )}
        <span className={CHIP_SM_CLASS}>{t('bloom.config', { m: snapshot.m, k: snapshot.k })}</span>
      </div>
    </div>
  );
}
