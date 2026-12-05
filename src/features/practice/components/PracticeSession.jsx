// @ts-check

import {
  ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, Check, X,
} from 'lucide-react';
import { useT } from '@/hooks/useT';
import { optionText } from '../utils/topics.js';

export default function PracticeSession({
  topic,
  current,
  index,
  poolLength,
  selected,
  checked,
  currentSaved,
  correctCount,
  answerCount,
  onSelect,
  onSubmit,
  onNext,
  onExit,
  onToggleSaved,
}) {
  const t = useT('practice');

  return (
    <div className="practice-page practice-page--narrow practice-session">
      <div className="practice-session-bar">
        <button type="button" className="practice-back" onClick={onExit}>
          <ArrowLeft size={16} className="rtl-flip" /> {t('hub.session.exit')}
        </button>
        <div className="practice-session-topic">
          <strong>{t(topic.labelKey)}</strong>
          <span>{t('hub.session.question', { current: index + 1, total: poolLength })}</span>
        </div>
        <div className="practice-session-score">
          <span>{t('hub.session.score')}</span>
          <strong>{correctCount}/{answerCount}</strong>
        </div>
      </div>

      <div className="practice-progress" aria-hidden="true">
        <span style={{ width: `${((index + (checked ? 1 : 0)) / Math.max(1, poolLength)) * 100}%` }} />
      </div>

      {!current ? (
        <p className="practice-loading">{t('hub.loading')}</p>
      ) : (
        <section className="practice-card">
          <div className="practice-card-meta">
            <span className={`practice-level practice-level--${current.difficulty}`}>
              {t(`hub.levels.${current.difficulty}`)}
            </span>
            {current.subTopic && <span className="practice-tag">{current.subTopic}</span>}
            {current.algorithm && <span className="practice-tag">{current.algorithm}</span>}
            <button
              type="button"
              className={`practice-save${currentSaved ? ' is-saved' : ''}`}
              onClick={() => onToggleSaved(current)}
              aria-pressed={currentSaved}
              aria-label={currentSaved ? t('hub.session.unsave') : t('hub.session.save')}
              title={currentSaved ? t('hub.session.unsave') : t('hub.session.save')}
            >
              {currentSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
            </button>
          </div>

          <h2 className="practice-question">{current.question}</h2>

          <div className="practice-options">
            {current.options.map((option) => {
              const letter = option.charAt(0);
              let state = '';
              if (checked) {
                if (letter === current.correctAnswer) state = ' is-correct';
                else if (letter === selected) state = ' is-wrong';
              } else if (letter === selected) state = ' is-selected';
              return (
                <button
                  key={option}
                  type="button"
                  className={`practice-option${state}`}
                  onClick={() => !checked && onSelect(letter)}
                  aria-pressed={letter === selected}
                >
                  <span className="practice-option-letter">{letter}</span>
                  <span>{optionText(option)}</span>
                  {checked && letter === current.correctAnswer && <Check size={17} />}
                  {checked && letter === selected && letter !== current.correctAnswer && <X size={17} />}
                </button>
              );
            })}
          </div>

          <div className="practice-card-actions">
            <span className="practice-keyboard">{t('hub.session.keyboard')}</span>
            {checked ? (
              <button type="button" className="practice-primary" onClick={onNext}>
                {index + 1 >= poolLength ? t('hub.session.finish') : t('hub.session.next')}
                <ArrowRight size={16} className="rtl-flip" />
              </button>
            ) : (
              <button type="button" className="practice-primary" onClick={onSubmit} disabled={!selected}>
                {t('hub.session.submit')}
              </button>
            )}
          </div>

          <div className="practice-feedback" aria-live="polite">
            {checked && (
              <div className={`practice-feedback-inner ${selected === current.correctAnswer ? 'is-correct' : 'is-wrong'}`}>
                <strong>
                  {selected === current.correctAnswer ? (
                    <><Check size={16} /> {t('hub.session.correct')}</>
                  ) : (
                    <><X size={16} /> {t('hub.session.incorrect')}</>
                  )}
                </strong>
                <p>{current.explanation}</p>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
