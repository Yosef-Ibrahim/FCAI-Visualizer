// @ts-check

import { ArrowLeft, Check, Loader2, Sparkles, Target, Trophy } from 'lucide-react';
import { useT } from '@/hooks/useT';
import { PRACTICE_TOPICS } from '../data/index.js';
import {
  DIFFICULTY_OPTIONS,
  SESSION_LENGTHS,
  TOPIC_ICONS,
  accuracyOf,
} from '../utils/topics.js';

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
}) {
  const t = useT('practice');
  const Icon = TOPIC_ICONS[topic.icon] ?? TOPIC_ICONS.fallback;
  const accuracy = accuracyOf(topicScore);

  return (
    <div className="practice-page practice-page--narrow">
      <button type="button" className="practice-back" onClick={onBack}>
        <ArrowLeft size={16} className="rtl-flip" /> {t('hub.backToTopics')}
      </button>

      <section className="practice-setup">
        <div className="practice-setup-head">
          <span className={`practice-setup-icon practice-topic--${topic.course}`}><Icon size={26} strokeWidth={1.7} /></span>
          <div>
            <span className="practice-eyebrow">{t('hub.setup.kicker')}</span>
            <h1>{t(topic.labelKey)}</h1>
            <p>{t(topic.descriptionKey)}</p>
          </div>
        </div>

        <div className="practice-setup-meta">
          <span><Target size={15} /> {t('hub.questionsAvailable', { count: topic.questionCount })}</span>
          <span><Trophy size={15} /> {topicId === 'mixed'
            ? t('hub.mixed.meta', { count: PRACTICE_TOPICS.length })
            : topicScore?.total ? t('hub.topicAccuracy', { percent: accuracy }) : t('hub.notStarted')}</span>
        </div>

        <fieldset className="practice-field">
          <legend>{t('hub.setup.difficulty')}</legend>
          <div className="practice-segmented">
            {DIFFICULTY_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                className={level === option ? 'is-active' : ''}
                onClick={() => onLevel(option)}
                aria-pressed={level === option}
              >
                {t(`hub.levels.${option}`)}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="practice-field">
          <legend>{t('hub.setup.length')}</legend>
          <div className="practice-segmented">
            {SESSION_LENGTHS.map((value) => (
              <button
                key={value}
                type="button"
                className={length === value ? 'is-active' : ''}
                onClick={() => onLength(value)}
                aria-pressed={length === value}
              >
                {value === 'all' ? t('hub.setup.all') : value}
              </button>
            ))}
          </div>
        </fieldset>

        <p className="practice-note"><Check size={15} /> {t('hub.setup.note')}</p>

        <button type="button" className="practice-primary" onClick={onBegin} disabled={loading}>
          {loading ? <Loader2 size={17} className="practice-spin" /> : <Sparkles size={17} />}
          {loading ? t('hub.loading') : t('hub.setup.begin')}
        </button>
      </section>
    </div>
  );
}
