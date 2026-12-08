// @ts-check

import { ArrowLeft, Check, Loader2, Sparkles, Target, Trophy } from 'lucide-react';
import { useT } from '@/hooks/useT';
import { PRACTICE_TOPICS } from '../data/index';
import {
  BACK_CLASS,
  BTN_PRIMARY_CLASS,
  EYEBROW_CLASS,
  FIELD_CLASS,
  FIELD_LEGEND_CLASS,
  NOTE_CLASS,
  PAGE_NARROW_CLASS,
  SEGMENTED_BTN_CLASS,
  SEGMENTED_CLASS,
  SETUP_CLASS,
  SETUP_COPY_CLASS,
  SETUP_HEAD_CLASS,
  SETUP_META_CLASS,
  SETUP_TITLE_CLASS,
  SPIN_CLASS,
  TOPIC_ICON_CLASS,
  TOPIC_TONES,
} from '../practiceStyles';
import {
  DIFFICULTY_OPTIONS,
  SESSION_LENGTHS,
  TOPIC_ICONS,
  accuracyOf,
} from '../utils/topics';

interface PracticeSetupProps {
  topic: { id: string; course: string; icon: string; labelKey: string; descriptionKey: string; questionCount: number };
  topicId: string | null;
  topicScore: { total?: number; correct?: number; bestStreak?: number } | null;
  level: string;
  length: number | 'all';
  loading: boolean;
  onLevel: (level: string) => void;
  onLength: (length: number | 'all') => void;
  onBegin: () => void;
  onBack: () => void;
}

export default function PracticeSetup({
  topic,
  topicId,
  topicScore,
  level,
  length,
  loading,
  onLevel,
  onLength,
  onBegin,
  onBack,
}: PracticeSetupProps) {
  const t = useT('practice');
  const Icon = (TOPIC_ICONS as Record<string, typeof TOPIC_ICONS.fallback>)[topic.icon] ?? TOPIC_ICONS.fallback;
  const accuracy = accuracyOf(topicScore);

  return (
    <div className={PAGE_NARROW_CLASS}>
      <button type="button" className={BACK_CLASS} onClick={onBack}>
        <ArrowLeft size={16} className="rtl-flip" /> {t('hub.backToTopics')}
      </button>

      <section className={SETUP_CLASS}>
        <div className={SETUP_HEAD_CLASS}>
          <span className={`${TOPIC_ICON_CLASS} ${(TOPIC_TONES as Record<string, string>)[topic.course] ?? ''}`}><Icon size={26} strokeWidth={1.7} /></span>
          <div>
            <span className={EYEBROW_CLASS}>{t('hub.setup.kicker')}</span>
            <h1 className={SETUP_TITLE_CLASS}>{t(topic.labelKey)}</h1>
            <p className={SETUP_COPY_CLASS}>{t(topic.descriptionKey)}</p>
          </div>
        </div>

        <div className={SETUP_META_CLASS}>
          <span><Target size={15} /> {t('hub.questionsAvailable', { count: topic.questionCount })}</span>
          <span><Trophy size={15} /> {topicId === 'mixed'
            ? t('hub.mixed.meta', { count: PRACTICE_TOPICS.length })
            : topicScore?.total ? t('hub.topicAccuracy', { percent: accuracy }) : t('hub.notStarted')}</span>
        </div>

        <fieldset className={FIELD_CLASS}>
          <legend className={FIELD_LEGEND_CLASS}>{t('hub.setup.difficulty')}</legend>
          <div className={SEGMENTED_CLASS}>
            {DIFFICULTY_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                className={SEGMENTED_BTN_CLASS}
                onClick={() => onLevel(option)}
                aria-pressed={level === option}
              >
                {t(`hub.levels.${option}`)}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className={FIELD_CLASS}>
          <legend className={FIELD_LEGEND_CLASS}>{t('hub.setup.length')}</legend>
          <div className={SEGMENTED_CLASS}>
            {SESSION_LENGTHS.map((value) => (
              <button
                key={value}
                type="button"
                className={SEGMENTED_BTN_CLASS}
                onClick={() => onLength(value as number | 'all')}
                aria-pressed={length === value}
              >
                {value === 'all' ? t('hub.setup.all') : value}
              </button>
            ))}
          </div>
        </fieldset>

        <p className={NOTE_CLASS}><Check size={15} /> {t('hub.setup.note')}</p>

        <button
          type="button"
          className={`${BTN_PRIMARY_CLASS} mt-[22px]`}
          onClick={onBegin}
          disabled={loading}
        >
          {loading ? <Loader2 size={17} className={SPIN_CLASS} /> : <Sparkles size={17} />}
          {loading ? t('hub.loading') : t('hub.setup.begin')}
        </button>
      </section>
    </div>
  );
}
