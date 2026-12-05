// @ts-check

import { ArrowRight, Bookmark, Check, RotateCcw, Shuffle, Sparkles } from 'lucide-react';
import { useT } from '@/hooks/useT';
import { useLocale } from '@/hooks/useLocale';
import { formatNumber, formatPercent } from '@/i18n/format';
import { MIXED_TOPIC, PRACTICE_TOPICS } from '../data/index.js';
import {
  COURSE_ORDER,
  TOPIC_ICONS,
  TOTAL_QUESTIONS,
  accuracyOf,
} from '../utils/topics.js';

export default function PracticeHub({
  filter,
  onFilter,
  stats,
  progress,
  topics,
  resetArmed,
  onReset,
  onOpenSaved,
  onOpenTopic,
}) {
  const t = useT('practice');
  const { locale } = useLocale();

  return (
    <div className="practice-page">
      <section className="practice-hero">
        <div className="practice-hero-copy">
          <span className="practice-eyebrow"><Sparkles size={14} /> {t('hub.eyebrow')}</span>
          <h1>{t('hub.title')}</h1>
          <p>{t('hub.subtitle', { count: TOTAL_QUESTIONS })}</p>
          <div className="practice-hero-stats">
            <div className="practice-stat">
              <strong>{formatNumber(TOTAL_QUESTIONS, locale)}+</strong>
              <span>{t('hub.available')}</span>
            </div>
            <div className="practice-stat">
              <strong>{formatNumber(stats.totalQuestions, locale)}</strong>
              <span>{t('hub.attempted')}</span>
            </div>
            <div className="practice-stat">
              <strong>{formatPercent(stats.accuracy / 100, locale)}</strong>
              <span>{t('hub.accuracy')}</span>
            </div>
            <div className="practice-stat">
              <strong>{formatNumber(stats.bestStreak, locale)}</strong>
              <span>{t('hub.streak')}</span>
            </div>
          </div>
        </div>
        <div className="practice-exam-visual" aria-hidden="true">
          <div className="practice-exam-paper">
            <div className="practice-exam-paper-head">
              <span>QUIZ 03</span>
              <span>00:45</span>
            </div>
            <div className="practice-exam-question-line practice-exam-question-line--long" />
            <div className="practice-exam-question-line" />
            <div className="practice-exam-answer practice-exam-answer--one practice-exam-answer--correct">
              <i>A</i><span /><Check size={12} />
            </div>
            <div className="practice-exam-answer practice-exam-answer--two">
              <i>B</i><span />
            </div>
            <div className="practice-exam-answer practice-exam-answer--three">
              <i>C</i><span />
            </div>
            <div className="practice-exam-progress"><span /></div>
          </div>
          <div className="practice-exam-timer">
            <svg viewBox="0 0 42 42" aria-hidden="true">
              <circle className="practice-exam-timer-track" cx="21" cy="21" r="17" />
              <circle className="practice-exam-timer-sweep" cx="21" cy="21" r="17" />
            </svg>
            <span />
          </div>
          <div className="practice-exam-check"><Check size={17} /></div>
        </div>
      </section>

      <div className="practice-toolbar">
        <div className="practice-filters" role="group" aria-label={t('hub.filterLabel')}>
          <button
            type="button"
            className={`practice-chip${filter === 'all' ? ' is-active' : ''}`}
            onClick={() => onFilter('all')}
            aria-pressed={filter === 'all'}
          >
            {t('hub.allCourses')}
          </button>
          {COURSE_ORDER.map((course) => (
            <button
              key={course}
              type="button"
              className={`practice-chip${filter === course ? ' is-active' : ''}`}
              onClick={() => onFilter(course)}
              aria-pressed={filter === course}
            >
              {t(`catalog:course.${course}.title`)}
            </button>
          ))}
        </div>
        <div className="practice-toolbar-actions">
          <button type="button" className="practice-reset practice-saved-link" onClick={onOpenSaved}>
            <Bookmark size={15} />
            {t('hub.saved.open')}
            {stats.savedCount > 0 && <span className="practice-saved-count">{stats.savedCount}</span>}
          </button>
          <button type="button" className="practice-reset" onClick={onReset}>
            <RotateCcw size={15} />
            {resetArmed ? t('hub.confirmReset') : t('hub.reset')}
          </button>
        </div>
      </div>

      <div className="practice-grid">
        {filter === 'all' && (
          <button
            type="button"
            className="practice-topic practice-topic--mixed"
            onClick={() => onOpenTopic(MIXED_TOPIC.id)}
          >
            <span className="practice-topic-top">
              <span className="practice-topic-icon"><Shuffle size={21} strokeWidth={1.8} /></span>
              <span className="practice-topic-count">{t('hub.mixed.badge')}</span>
            </span>
            <strong className="practice-topic-title">{t(MIXED_TOPIC.labelKey)}</strong>
            <span className="practice-topic-description">{t(MIXED_TOPIC.descriptionKey)}</span>
            <span className="practice-topic-footer">
              <span>{t('hub.mixed.topics', { count: PRACTICE_TOPICS.length })}</span>
              <span className="practice-topic-go">{t('hub.practice')} <ArrowRight size={14} className="rtl-flip" /></span>
            </span>
          </button>
        )}
        {topics.map((entry) => {
          const Icon = TOPIC_ICONS[entry.icon] ?? TOPIC_ICONS.fallback;
          const score = progress.scores[entry.id] ?? { total: 0, correct: 0 };
          const accuracy = accuracyOf(score);
          return (
            <button
              key={entry.id}
              type="button"
              className={`practice-topic practice-topic--${entry.course}`}
              onClick={() => onOpenTopic(entry.id)}
            >
              <span className="practice-topic-top">
                <span className="practice-topic-icon"><Icon size={21} strokeWidth={1.8} /></span>
                <span className="practice-topic-count">{entry.questionCount}+ {t('hub.questions')}</span>
              </span>
              <strong className="practice-topic-title">{t(entry.labelKey)}</strong>
              <span className="practice-topic-description">{t(entry.descriptionKey)}</span>
              <span className="practice-topic-progress" aria-hidden="true">
                <span style={{ width: `${accuracy}%` }} />
              </span>
              <span className="practice-topic-footer">
                <span>{score.total ? t('hub.attemptedCount', { count: score.total }) : t('hub.notStarted')}</span>
                <span className="practice-topic-go">{t('hub.practice')} <ArrowRight size={14} className="rtl-flip" /></span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
