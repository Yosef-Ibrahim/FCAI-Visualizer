// @ts-check

import {
  ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, Check, X,
} from 'lucide-react';
import { useT } from '@/hooks/useT';
import {
  BACK_INLINE_CLASS,
  BTN_PRIMARY_CLASS,
  CARD_ACTIONS_CLASS,
  CARD_CLASS,
  CARD_META_CLASS,
  FEEDBACK_CLASS,
  FEEDBACK_TONES,
  FEEDBACK_WRAP_CLASS,
  KEYBOARD_HINT_CLASS,
  LEVEL_CLASS,
  LEVEL_TONES,
  LOADING_CLASS,
  OPTION_STATES,
  OPTIONS_CLASS,
  PAGE_NARROW_CLASS,
  PROGRESS_BAR_CLASS,
  PROGRESS_CLASS,
  QUESTION_CLASS,
  SAVE_BTN_CLASS,
  SESSION_BAR_CLASS,
  SESSION_SCORE_CLASS,
  SESSION_STEP_CLASS,
  SESSION_TOPIC_CLASS,
  SESSION_TOPIC_NAME_CLASS,
  TAG_CLASS,
} from '../practiceStyles';
import { optionText } from '../utils/topics';

import type { Question } from '../engine/question';

interface PracticeSessionProps {
  topic: { id: string; labelKey: string; [key: string]: unknown } | null;
  current: Question | null;
  index: number;
  poolLength: number;
  selected: string | null;
  checked: boolean;
  currentSaved: boolean;
  correctCount: number;
  answerCount: number;
  onSelect: (letter: string) => void;
  onSubmit: () => void;
  onNext: () => void;
  onExit: () => void;
  onToggleSaved: (question: Question) => void;
}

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
}: PracticeSessionProps) {
  const t = useT('practice');

  return (
    <div className={PAGE_NARROW_CLASS}>
      <div className={SESSION_BAR_CLASS}>
        <button type="button" className={BACK_INLINE_CLASS} onClick={onExit}>
          <ArrowLeft size={16} className="rtl-flip" /> {t('hub.session.exit')}
        </button>
        <div className={SESSION_TOPIC_CLASS}>
          <strong className={SESSION_TOPIC_NAME_CLASS}>{t(topic?.labelKey ?? '')}</strong>
          <span className={SESSION_STEP_CLASS}>{t('hub.session.question', { current: index + 1, total: poolLength })}</span>
        </div>
        <div className={SESSION_SCORE_CLASS}>
          <span>{t('hub.session.score')}</span>
          <strong>{correctCount}/{answerCount}</strong>
        </div>
      </div>

      <div className={PROGRESS_CLASS} aria-hidden="true">
        <span className={PROGRESS_BAR_CLASS} style={{ width: `${((index + (checked ? 1 : 0)) / Math.max(1, poolLength)) * 100}%` }} />
      </div>

      {!current ? (
        <p className={LOADING_CLASS}>{t('hub.loading')}</p>
      ) : (
        <section className={CARD_CLASS}>
          <div className={CARD_META_CLASS}>
            <span className={(LEVEL_TONES as Record<string, string>)[current.difficulty] ?? LEVEL_CLASS}>
              {t(`hub.levels.${current.difficulty}`)}
            </span>
            {current.subTopic && <span className={TAG_CLASS}>{current.subTopic}</span>}
            {current.algorithm && <span className={TAG_CLASS}>{current.algorithm}</span>}
            <button
              type="button"
              className={SAVE_BTN_CLASS}
              onClick={() => onToggleSaved(current)}
              aria-pressed={currentSaved}
              aria-label={currentSaved ? t('hub.session.unsave') : t('hub.session.save')}
              title={currentSaved ? t('hub.session.unsave') : t('hub.session.save')}
            >
              {currentSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
            </button>
          </div>

          <h2 className={QUESTION_CLASS}>{current.question}</h2>

          <div className={OPTIONS_CLASS}>
            {current.options.map((option) => {
              const letter = option.charAt(0);
              let state = 'idle';
              if (checked) {
                if (letter === current.correctAnswer) state = 'correct';
                else if (letter === selected) state = 'wrong';
              } else if (letter === selected) state = 'selected';
              return (
                <button
                  key={option}
                  type="button"
                  className={(OPTION_STATES as Record<string, string>)[state]}
                  onClick={() => !checked && onSelect(letter)}
                  aria-pressed={letter === selected}
                >
                  <span>{letter}</span>
                  <span>{optionText(option)}</span>
                  {checked && letter === current.correctAnswer && <Check size={17} />}
                  {checked && letter === selected && letter !== current.correctAnswer && <X size={17} />}
                </button>
              );
            })}
          </div>

          <div className={CARD_ACTIONS_CLASS}>
            <span className={KEYBOARD_HINT_CLASS}>{t('hub.session.keyboard')}</span>
            {checked ? (
              <button type="button" className={BTN_PRIMARY_CLASS} onClick={onNext}>
                {index + 1 >= poolLength ? t('hub.session.finish') : t('hub.session.next')}
                <ArrowRight size={16} className="rtl-flip" />
              </button>
            ) : (
              <button type="button" className={BTN_PRIMARY_CLASS} onClick={onSubmit} disabled={!selected}>
                {t('hub.session.submit')}
              </button>
            )}
          </div>

          <div className={FEEDBACK_WRAP_CLASS} aria-live="polite">
            {checked && (
              <div className={`${FEEDBACK_CLASS} ${selected === current.correctAnswer ? FEEDBACK_TONES.correct : FEEDBACK_TONES.wrong}`}>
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
