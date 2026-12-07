// @ts-check

import { ArrowLeft, Bookmark, BookmarkCheck, Check, Loader2, Sparkles } from 'lucide-react';
import { useT } from '@/hooks/useT';
import { PRACTICE_TOPICS } from '../data/index';
import {
  BACK_CLASS,
  BTN_PRIMARY_CLASS,
  BTN_SECONDARY_CLASS,
  EYEBROW_CLASS,
  LEVEL_CLASS,
  LEVEL_TONES,
  LOADING_CLASS,
  PAGE_NARROW_CLASS,
  RESULT_ACTIONS_CLASS,
  REVIEW_EMPTY_CLASS,
  REVIEW_EXPLANATION_CLASS,
  REVIEW_QUESTION_CLASS,
  REVIEW_ROW_CLASS,
  REVIEW_ROW_TONES,
  SAVE_BTN_CLASS,
  SAVED_CLASS,
  SAVED_COPY_CLASS,
  SAVED_ITEM_CLASS,
  SAVED_LIST_CLASS,
  SAVED_META_CLASS,
  SAVED_TITLE_CLASS,
  SPIN_CLASS,
  TAG_CLASS,
} from '../practiceStyles';
import { optionText } from '../utils/topics';

import type { Question } from '../engine/question';

interface PracticeSavedProps {
  savedQuestions: readonly Question[];
  savedLoading: boolean;
  loading: boolean;
  onStart: () => void;
  onRemove: (question: Question) => void;
  onBack: () => void;
}

export default function PracticeSaved({
  savedQuestions,
  savedLoading,
  loading,
  onStart,
  onRemove,
  onBack,
}: PracticeSavedProps) {
  const t = useT('practice');

  return (
    <div className={PAGE_NARROW_CLASS}>
      <button type="button" className={BACK_CLASS} onClick={onBack}>
        <ArrowLeft size={16} className="rtl-flip" /> {t('hub.backToTopics')}
      </button>

      <section className={SAVED_CLASS}>
        <span className={EYEBROW_CLASS}><Bookmark size={14} /> {t('hub.saved.kicker')}</span>
        <h1 className={SAVED_TITLE_CLASS}>{t('hub.saved.title')}</h1>
        <p className={SAVED_COPY_CLASS}>{t('hub.saved.description')}</p>

        <div className={RESULT_ACTIONS_CLASS}>
          <button
            type="button"
            className={`${BTN_PRIMARY_CLASS} mt-5`}
            onClick={onStart}
            disabled={loading || savedLoading || savedQuestions.length === 0}
          >
            {loading ? <Loader2 size={17} className={SPIN_CLASS} /> : <Sparkles size={16} />}
            {loading ? t('hub.loading') : t('hub.saved.practice')}
          </button>
          <button type="button" className={`${BTN_SECONDARY_CLASS} mt-5`} onClick={onBack}>
            {t('hub.results.back')}
          </button>
        </div>

        {savedLoading ? (
          <p className={LOADING_CLASS}>{t('hub.loading')}</p>
        ) : savedQuestions.length === 0 ? (
          <p className={REVIEW_EMPTY_CLASS}><Bookmark size={16} /> {t('hub.saved.empty')}</p>
        ) : (
          <div className={SAVED_LIST_CLASS}>
            {savedQuestions.map((question) => {
              const correctOption = question.options.find(
                (option) => option.charAt(0) === question.correctAnswer,
              ) ?? '';
              const sourceTopic = PRACTICE_TOPICS.find((entry) => entry.id === question.topic);
              return (
                <article key={`${question.topic}-${question.id}`} className={SAVED_ITEM_CLASS}>
                  <div className={SAVED_META_CLASS}>
                    <span className={(LEVEL_TONES as Record<string, string>)[question.difficulty] ?? LEVEL_CLASS}>
                      {t(`hub.levels.${question.difficulty}`)}
                    </span>
                    {sourceTopic && <span className={TAG_CLASS}>{t(sourceTopic.labelKey)}</span>}
                    <button
                      type="button"
                      className={SAVE_BTN_CLASS}
                      onClick={() => onRemove(question)}
                      aria-pressed="true"
                      aria-label={t('hub.saved.remove')}
                      title={t('hub.saved.remove')}
                    >
                      <BookmarkCheck size={16} />
                    </button>
                  </div>
                  <p className={REVIEW_QUESTION_CLASS}>{question.question}</p>
                  <p className={`${REVIEW_ROW_CLASS} ${REVIEW_ROW_TONES.right}`}>
                    <Check size={15} /> {t('hub.results.correctAnswer')}: {optionText(correctOption)}
                  </p>
                  <p className={REVIEW_EXPLANATION_CLASS}>{question.explanation}</p>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
