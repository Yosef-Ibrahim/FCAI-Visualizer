// @ts-check

import { Check, RotateCcw, X } from 'lucide-react';
import { useT } from '@/hooks/useT';
import {
  BTN_PRIMARY_CLASS,
  BTN_SECONDARY_CLASS,
  EYEBROW_CLASS,
  PAGE_NARROW_CLASS,
  RESULT_ACTIONS_CLASS,
  RESULT_STATS_CLASS,
  RESULTS_CLASS,
  RESULTS_COPY_CLASS,
  RESULTS_TITLE_CLASS,
  REVIEW_CLASS,
  REVIEW_EMPTY_CLASS,
  REVIEW_EXPLANATION_CLASS,
  REVIEW_ITEM_CLASS,
  REVIEW_QUESTION_CLASS,
  REVIEW_ROW_CLASS,
  REVIEW_ROW_TONES,
  REVIEW_TITLE_CLASS,
  SCORE_RING_CLASS,
} from '../practiceStyles';
import { optionText } from '../utils/topics';

import type { Question } from '../engine/question';

interface PracticeAnswerRecord {
  question?: Question;
  selected?: string;
  isCorrect: boolean;
}

interface PracticeResultsProps {
  answers: readonly PracticeAnswerRecord[];
  correctCount: number;
  onRetry: () => void;
  onBack: () => void;
}

export default function PracticeResults({
  answers,
  correctCount,
  onRetry,
  onBack,
}: PracticeResultsProps) {
  const t = useT('practice');
  const accuracy = answers.length ? Math.round((correctCount / answers.length) * 100) : 0;
  const missed = answers.filter((answer) => !answer.isCorrect);
  const tone = accuracy >= 80 ? 'excellent' : accuracy >= 50 ? 'good' : 'keepGoing';

  return (
    <div className={PAGE_NARROW_CLASS}>
      <section className={RESULTS_CLASS}>
        <span className={EYEBROW_CLASS}>{t('hub.results.kicker')}</span>
        <h1 className={RESULTS_TITLE_CLASS}>{t('hub.results.title')}</h1>
        <p className={RESULTS_COPY_CLASS}>{t(`hub.results.${tone}`)}</p>

        <div className={SCORE_RING_CLASS} style={{ '--score': `${accuracy}%` }} role="img" aria-label={t('hub.results.accuracy')}>
          <div>
            <strong>{accuracy}%</strong>
            <span>{t('hub.results.accuracy')}</span>
          </div>
        </div>

        <div className={RESULT_STATS_CLASS}>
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

        <div className={RESULT_ACTIONS_CLASS}>
          <button type="button" className={`${BTN_PRIMARY_CLASS} mt-5`} onClick={onRetry}>
            <RotateCcw size={16} /> {t('hub.results.retry')}
          </button>
          <button type="button" className={`${BTN_SECONDARY_CLASS} mt-5`} onClick={onBack}>
            {t('hub.results.back')}
          </button>
        </div>

        <section className={REVIEW_CLASS}>
          <h2 className={REVIEW_TITLE_CLASS}>{t('hub.results.review')}</h2>
          {missed.length === 0 ? (
            <p className={REVIEW_EMPTY_CLASS}><Check size={16} /> {t('hub.results.noMistakes')}</p>
          ) : (
            missed.map((answer) => {
              const correctOption = (answer.question?.options ?? []).find(
                (option) => option.charAt(0) === answer.question?.correctAnswer,
              );
              return (
                <article key={`${answer.question?.id}-${answer.selected}`} className={REVIEW_ITEM_CLASS}>
                  <p className={REVIEW_QUESTION_CLASS}>{answer.question?.question}</p>
                  <p className={`${REVIEW_ROW_CLASS} ${REVIEW_ROW_TONES.wrong}`}>
                    <X size={15} /> {t('hub.results.yourAnswer')}: {optionText(
                      answer.question?.options.find((option) => option.charAt(0) === answer.selected) ?? '',
                    )}
                  </p>
                  <p className={`${REVIEW_ROW_CLASS} ${REVIEW_ROW_TONES.right}`}>
                    <Check size={15} /> {t('hub.results.correctAnswer')}: {optionText(correctOption ?? '')}
                  </p>
                  <p className={REVIEW_EXPLANATION_CLASS}>{answer.question?.explanation}</p>
                </article>
              );
            })
          )}
        </section>
      </section>
    </div>
  );
}
