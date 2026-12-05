// @ts-check

import { ArrowLeft, Bookmark, BookmarkCheck, Check, Loader2, Sparkles } from 'lucide-react';
import { useT } from '@/hooks/useT';
import { PRACTICE_TOPICS } from '../data/index.js';
import { optionText } from '../utils/topics.js';

export default function PracticeSaved({
  savedQuestions,
  savedLoading,
  loading,
  onStart,
  onRemove,
  onBack,
}) {
  const t = useT('practice');

  return (
    <div className="practice-page practice-page--narrow">
      <button type="button" className="practice-back" onClick={onBack}>
        <ArrowLeft size={16} className="rtl-flip" /> {t('hub.backToTopics')}
      </button>

      <section className="practice-saved">
        <span className="practice-eyebrow"><Bookmark size={14} /> {t('hub.saved.kicker')}</span>
        <h1>{t('hub.saved.title')}</h1>
        <p>{t('hub.saved.description')}</p>

        <div className="practice-result-actions">
          <button
            type="button"
            className="practice-primary"
            onClick={onStart}
            disabled={loading || savedLoading || savedQuestions.length === 0}
          >
            {loading ? <Loader2 size={17} className="practice-spin" /> : <Sparkles size={16} />}
            {loading ? t('hub.loading') : t('hub.saved.practice')}
          </button>
          <button type="button" className="practice-secondary" onClick={onBack}>
            {t('hub.results.back')}
          </button>
        </div>

        {savedLoading ? (
          <p className="practice-loading">{t('hub.loading')}</p>
        ) : savedQuestions.length === 0 ? (
          <p className="practice-review-empty"><Bookmark size={16} /> {t('hub.saved.empty')}</p>
        ) : (
          <div className="practice-saved-list">
            {savedQuestions.map((question) => {
              const correctOption = question.options.find(
                (option) => option.charAt(0) === question.correctAnswer,
              ) ?? '';
              const sourceTopic = PRACTICE_TOPICS.find((entry) => entry.id === question.topic);
              return (
                <article key={`${question.topic}-${question.id}`} className="practice-review-item practice-saved-item">
                  <div className="practice-card-meta">
                    <span className={`practice-level practice-level--${question.difficulty}`}>
                      {t(`hub.levels.${question.difficulty}`)}
                    </span>
                    {sourceTopic && <span className="practice-tag">{t(sourceTopic.labelKey)}</span>}
                    <button
                      type="button"
                      className="practice-save is-saved"
                      onClick={() => onRemove(question)}
                      aria-label={t('hub.saved.remove')}
                      title={t('hub.saved.remove')}
                    >
                      <BookmarkCheck size={16} />
                    </button>
                  </div>
                  <p className="practice-review-question">{question.question}</p>
                  <p className="practice-review-row practice-review-row--right">
                    <Check size={15} /> {t('hub.results.correctAnswer')}: {optionText(correctOption)}
                  </p>
                  <p className="practice-review-explanation">{question.explanation}</p>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
