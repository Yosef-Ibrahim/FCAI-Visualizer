// @ts-check

import { ArrowRight, Bookmark, Check, RotateCcw, Shuffle, Sparkles } from 'lucide-react';
import { useT } from '@/hooks/useT';
import { useLocale } from '@/hooks/useLocale';
import { formatNumber, formatPercent } from '@/i18n/format';
import { MIXED_TOPIC, PRACTICE_TOPICS } from '../data/index';
import {
  COURSE_ORDER,
  TOPIC_ICONS,
  TOTAL_QUESTIONS,
  accuracyOf,
} from '../utils/topics';
import {
  CHIP_CLASS,
  EXAM_ANSWER_CORRECT_CLASS,
  EXAM_ANSWER_THREE_CLASS,
  EXAM_ANSWER_TWO_CLASS,
  EXAM_CHECK_CLASS,
  EXAM_LINE_CLASS,
  EXAM_LINE_LONG_CLASS,
  EXAM_PAPER_CLASS,
  EXAM_PAPER_HEAD_CLASS,
  EXAM_PROGRESS_BAR_CLASS,
  EXAM_PROGRESS_CLASS,
  EXAM_TIMER_CLASS,
  EXAM_TIMER_HAND_CLASS,
  EXAM_TIMER_SWEEP_CLASS,
  EXAM_TIMER_SVG_CLASS,
  EXAM_TIMER_TRACK_CLASS,
  EXAM_VISUAL_CLASS,
  EYEBROW_CLASS,
  FILTERS_CLASS,
  GRID_CLASS,
  HERO_CLASS,
  HERO_COPY_CLASS,
  HERO_TITLE_CLASS,
  PAGE_CLASS,
  RESET_CLASS,
  SAVED_COUNT_CLASS,
  STATS_CLASS,
  STAT_CLASS,
  STAT_LABEL_CLASS,
  STAT_VALUE_CLASS,
  TOOLBAR_ACTIONS_CLASS,
  TOOLBAR_CLASS,
  TOPIC_CLASS,
  TOPIC_COUNT_CLASS,
  TOPIC_DESCRIPTION_CLASS,
  TOPIC_FOOTER_CLASS,
  TOPIC_GO_CLASS,
  TOPIC_ICON_CLASS,
  TOPIC_MIXED_CLASS,
  TOPIC_PROGRESS_BAR_CLASS,
  TOPIC_PROGRESS_CLASS,
  TOPIC_TONES,
  TOPIC_TITLE_CLASS,
  TOPIC_TOP_CLASS,
} from '../practiceStyles';

import type { PracticeProgress } from '../utils/progressStorage';

interface PracticeTopicItem {
  id: string;
  course: string;
  icon: string;
  labelKey: string;
  descriptionKey: string;
  questionCount: number;
}

interface PracticeHubProps {
  filter: string;
  onFilter: (course: string) => void;
  stats: { totalQuestions: number; totalCorrect: number; accuracy: number; bestStreak: number; totalXp: number; savedCount: number; [key: string]: unknown };
  progress: PracticeProgress;
  topics: readonly PracticeTopicItem[];
  resetArmed: boolean;
  onReset: () => void;
  onOpenSaved: () => void;
  onOpenTopic: (topicId: string) => void;
}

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
}: PracticeHubProps) {
  const t = useT('practice');
  const { locale } = useLocale();

  return (
    <div className={PAGE_CLASS}>
      <section className={HERO_CLASS}>
        <div>
          <span className={EYEBROW_CLASS}><Sparkles size={14} /> {t('hub.eyebrow')}</span>
          <h1 className={HERO_TITLE_CLASS}>{t('hub.title')}</h1>
          <p className={HERO_COPY_CLASS}>{t('hub.subtitle', { count: TOTAL_QUESTIONS })}</p>
          <div className={STATS_CLASS}>
            <div className={STAT_CLASS}>
              <strong className={STAT_VALUE_CLASS}>{formatNumber(TOTAL_QUESTIONS, locale)}+</strong>
              <span className={STAT_LABEL_CLASS}>{t('hub.available')}</span>
            </div>
            <div className={STAT_CLASS}>
              <strong className={STAT_VALUE_CLASS}>{formatNumber(stats.totalQuestions, locale)}</strong>
              <span className={STAT_LABEL_CLASS}>{t('hub.attempted')}</span>
            </div>
            <div className={STAT_CLASS}>
              <strong className={STAT_VALUE_CLASS}>{formatPercent(stats.accuracy / 100, locale)}</strong>
              <span className={STAT_LABEL_CLASS}>{t('hub.accuracy')}</span>
            </div>
            <div className={STAT_CLASS}>
              <strong className={STAT_VALUE_CLASS}>{formatNumber(stats.bestStreak, locale)}</strong>
              <span className={STAT_LABEL_CLASS}>{t('hub.streak')}</span>
            </div>
          </div>
        </div>
        <div className={EXAM_VISUAL_CLASS} aria-hidden="true">
          <div className={EXAM_PAPER_CLASS}>
            <div className={EXAM_PAPER_HEAD_CLASS}>
              <span>QUIZ 03</span>
              <span>00:45</span>
            </div>
            <div className={`${EXAM_LINE_CLASS} ${EXAM_LINE_LONG_CLASS}`} />
            <div className={EXAM_LINE_CLASS} />
            <div className={EXAM_ANSWER_CORRECT_CLASS}>
              <i>A</i><span /><Check size={12} />
            </div>
            <div className={EXAM_ANSWER_TWO_CLASS}>
              <i>B</i><span />
            </div>
            <div className={EXAM_ANSWER_THREE_CLASS}>
              <i>C</i><span />
            </div>
            <div className={EXAM_PROGRESS_CLASS}><span className={EXAM_PROGRESS_BAR_CLASS} /></div>
          </div>
          <div className={EXAM_TIMER_CLASS}>
            <svg viewBox="0 0 42 42" aria-hidden="true" className={EXAM_TIMER_SVG_CLASS}>
              <circle className={EXAM_TIMER_TRACK_CLASS} cx="21" cy="21" r="17" />
              <circle className={EXAM_TIMER_SWEEP_CLASS} cx="21" cy="21" r="17" />
            </svg>
            <span className={EXAM_TIMER_HAND_CLASS} />
          </div>
          <div className={EXAM_CHECK_CLASS}><Check size={17} /></div>
        </div>
      </section>

      <div className={TOOLBAR_CLASS}>
        <div className={FILTERS_CLASS} role="group" aria-label={t('hub.filterLabel')}>
          {['all', ...COURSE_ORDER].map((course) => (
            <button
              key={course}
              type="button"
              className={CHIP_CLASS}
              onClick={() => onFilter(course)}
              aria-pressed={filter === course}
            >
              {course === 'all' ? t('hub.allCourses') : t(`catalog:course.${course}.title`)}
            </button>
          ))}
        </div>
        <div className={TOOLBAR_ACTIONS_CLASS}>
          <button type="button" className={RESET_CLASS} onClick={onOpenSaved}>
            <Bookmark size={15} />
            {t('hub.saved.open')}
            {stats.savedCount > 0 && <span className={SAVED_COUNT_CLASS}>{stats.savedCount}</span>}
          </button>
          <button type="button" className={RESET_CLASS} onClick={onReset}>
            <RotateCcw size={15} />
            {resetArmed ? t('hub.confirmReset') : t('hub.reset')}
          </button>
        </div>
      </div>

      <div className={GRID_CLASS}>
        {filter === 'all' && (
          <button
            type="button"
            className={TOPIC_MIXED_CLASS}
            onClick={() => onOpenTopic(MIXED_TOPIC.id)}
          >
            <span className={TOPIC_TOP_CLASS}>
              <span className={TOPIC_ICON_CLASS}><Shuffle size={21} strokeWidth={1.8} /></span>
              <span className={TOPIC_COUNT_CLASS}>{t('hub.mixed.badge')}</span>
            </span>
            <strong className={TOPIC_TITLE_CLASS}>{t(MIXED_TOPIC.labelKey)}</strong>
            <span className={TOPIC_DESCRIPTION_CLASS}>{t(MIXED_TOPIC.descriptionKey)}</span>
            <span className={TOPIC_FOOTER_CLASS}>
              <span>{t('hub.mixed.topics', { count: PRACTICE_TOPICS.length })}</span>
              <span className={TOPIC_GO_CLASS}>{t('hub.practice')} <ArrowRight size={14} className="rtl-flip" /></span>
            </span>
          </button>
        )}
        {topics.map((entry) => {
          const Icon = (TOPIC_ICONS as Record<string, typeof TOPIC_ICONS.fallback>)[entry.icon] ?? TOPIC_ICONS.fallback;
          const score = progress.scores[entry.id] ?? { total: 0, correct: 0 };
          const accuracy = accuracyOf(score);
          return (
            <button
              key={entry.id}
              type="button"
              className={`${TOPIC_CLASS} ${(TOPIC_TONES as Record<string, string>)[entry.course] ?? ''}`}
              onClick={() => onOpenTopic(entry.id)}
            >
              <span className={TOPIC_TOP_CLASS}>
                <span className={TOPIC_ICON_CLASS}><Icon size={21} strokeWidth={1.8} /></span>
                <span className={TOPIC_COUNT_CLASS}>{entry.questionCount}+ {t('hub.questions')}</span>
              </span>
              <strong className={TOPIC_TITLE_CLASS}>{t(entry.labelKey)}</strong>
              <span className={TOPIC_DESCRIPTION_CLASS}>{t(entry.descriptionKey)}</span>
              <span className={TOPIC_PROGRESS_CLASS} aria-hidden="true">
                <span className={TOPIC_PROGRESS_BAR_CLASS} style={{ width: `${accuracy}%` }} />
              </span>
              <span className={TOPIC_FOOTER_CLASS}>
                <span>{score.total ? t('hub.attemptedCount', { count: score.total }) : t('hub.notStarted')}</span>
                <span className={TOPIC_GO_CLASS}>{t('hub.practice')} <ArrowRight size={14} className="rtl-flip" /></span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
