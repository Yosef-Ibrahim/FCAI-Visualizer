// @ts-check

import { Check, RotateCcw, X } from 'lucide-react';
import { useT } from '@/hooks/useT';
import { optionText } from '../utils/topics.js';

export default function PracticeResults({
  answers,
  correctCount,
  onRetry,
  onBack,
}) {
  const t = useT('practice');
  const accuracy = answers.length ? Math.round((correctCount / answers.length) * 100) : 0;
  const missed = answers.filter((answer) => !answer.isCorrect);
  const tone = accuracy >= 80 ? 'excellent' : accuracy >= 50 ? 'good' : 'keepGoing';

  return (
    <div className="practice-page practice-page--narrow">
      <section className="practice-results">
        <span className="practice-eyebrow">{t('hub.results.kicker')}</span>
        <h1>{t('hub.results.title')}</h1>
        <p>{t(`hub.results.${tone}`)}</p>

        <div className="practice-score-ring" style={{ '--score': `${accuracy}%` }} role="img" aria-label={t('hub.results.accuracy')}>
          <div>
            <strong>{accuracy}%</strong>
            <span>{t('hub.results.accuracy')}</span>
          </div>
        </div>

        <div className="practice-result-stats">
          <div>
            <strong>{correctCount}</strong>
            <span>{t('hub.results.correct')}</span>
          </div>
          <div>
            <strong>{answers.length - correctCount}</strong>
            <span>{t('hub.results.incorrect')}</span>
          </div>
          <div>
            <strong>{answers.length}</strong>
            <span>{t('hub.results.answered')}</span>
          </div>
        </div>

        <div className="practice-result-actions">
          <button type="button" className="practice-primary" onClick={onRetry}>
            <RotateCcw size={16} /> {t('hub.results.retry')}
          </button>
          <button type="button" className="practice-secondary" onClick={onBack}>
            {t('hub.results.back')}
          </button>
        </div>

        <section className="practice-review">
          <h2>{t('hub.results.review')}</h2>
          {missed.length === 0 ? (
            <p className="practice-review-empty"><Check size={16} /> {t('hub.results.noMistakes')}</p>
          ) : (
            missed.map((answer) => {
              const correctOption = answer.question.options.find(
                (option) => option.charAt(0) === answer.question.correctAnswer,
              );
              return (
                <article key={`${answer.question.id}-${answer.selected}`} className="practice-review-item">
                  <p className="practice-review-question">{answer.question.question}</p>
                  <p className="practice-review-row practice-review-row--wrong">
                    <X size={15} /> {t('hub.results.yourAnswer')}: {optionText(
                      answer.question.options.find((option) => option.charAt(0) === answer.selected) ?? '',
                    )}
                  </p>
                  <p className="practice-review-row practice-review-row--right">
                    <Check size={15} /> {t('hub.results.correctAnswer')}: {optionText(correctOption ?? '')}
                  </p>
                  <p className="practice-review-explanation">{answer.question.explanation}</p>
                </article>
              );
            })
          )}
        </section>
      </section>
    </div>
  );
}
