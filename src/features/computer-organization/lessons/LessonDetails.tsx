import { useT } from '@/hooks/useT';
import WatchExplanation from './WatchExplanation';
import type { DetailRow } from './details';
import {
  LESSON_BADGE_ON_CLASS,
  LESSON_CARD_CLASS,
  LESSON_DETAIL_LABEL_CLASS,
  LESSON_DETAIL_LIST_CLASS,
  LESSON_DETAIL_ROW_CLASS,
  LESSON_DETAIL_TITLE_CLASS,
  LESSON_DETAIL_VALUE_CLASS,
  LESSON_SCENE_NOTE_CLASS,
} from './lessonStyles';

interface LessonDetailsProps {
  /** Stable step id, also the key for the Watch explanation link. */
  stepId: string;
  stepNumber: number;
  totalSteps: number;
  rows: DetailRow[];
  narration: string;
}

/** Left control panel: current step, its facts, and the step's video link. */
export default function LessonDetails({
  stepId,
  stepNumber,
  totalSteps,
  rows,
  narration,
}: LessonDetailsProps) {
  const t = useT('coLessons');
  return (
    <section className={LESSON_CARD_CLASS} aria-label={t('details')}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className={LESSON_DETAIL_TITLE_CLASS}>
          {t('stepOf', { index: stepNumber, total: totalSteps })}
        </h2>
        <span className={LESSON_BADGE_ON_CLASS} data-step-id={stepId}>
          {stepId}
        </span>
      </div>
      <p className={LESSON_SCENE_NOTE_CLASS}>{narration}</p>
      <ul className={LESSON_DETAIL_LIST_CLASS}>
        {rows.map((row) => (
          <li key={row.id} className={LESSON_DETAIL_ROW_CLASS}>
            <span className={LESSON_DETAIL_LABEL_CLASS}>{row.label}</span>
            <span className={LESSON_DETAIL_VALUE_CLASS}>{row.value}</span>
          </li>
        ))}
      </ul>
      <WatchExplanation videoKey={stepId} />
    </section>
  );
}
