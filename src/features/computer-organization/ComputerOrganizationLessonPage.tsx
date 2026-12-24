import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Code2 } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import CodePanel from '@/components/shared/CodePanel';
import PlaybackDock from '@/components/shared/PlaybackDock';
import { useT } from '@/hooks/useT';
import {
  VIZ_BODY_CLASS,
  VIZ_DESCRIPTION_CLASS,
  VIZ_EYEBROW_CLASS,
  VIZ_HEADER_CLASS,
  VIZ_PAGE_CLASS,
  VIZ_TITLE_CLASS,
} from '@/shared/styles/vizShell';
import {
  CO_NARRATION_CLASS,
  CO_RAIL_CLASS,
  CO_SECTION_CLASS,
  CO_STAGE_CLASS,
  CO_STAGE_TOP_CLASS,
} from './computerOrganizationStyles';
import { CO_COURSE_PATH } from './topics';
import type { ComputerOrganizationLessonId } from './topics';
import { getCacheWalkStep } from './engine/cacheWalkthrough';
import { getVirtualMemoryStep } from './engine/virtualMemory';
import { getInstructionFormatsStep } from './engine/instructionFormats';
import { getDramStep } from './engine/dram';
import { getIeee754Step } from './engine/ieee754';
import { getMemoryLayoutStep } from './engine/memoryLayout';
import { LESSON_CODE } from './lessons/code';
import { lessonDetailRows } from './lessons/details';
import LessonDetails from './lessons/LessonDetails';
import WatchExplanation from './lessons/WatchExplanation';
import {
  LESSON_CODE_BUTTON_CLASS,
  LESSON_RAIL_TITLE_CLASS,
  LESSON_STEP_BUTTON_CLASS,
  LESSON_STEP_NUMBER_CLASS,
  LESSON_STEP_TEXT_CLASS,
} from './lessons/lessonStyles';
import { COMPUTER_ORGANIZATION_LESSONS, LESSON_BY_ID } from './lessons/registry';
import { resolveLessonStepId, type LessonId } from './lessons/types';
import CacheWalkScene from './lessons/scenes/CacheWalkScene';
import VirtualMemoryScene from './lessons/scenes/VirtualMemoryScene';
import InstructionFormatsScene from './lessons/scenes/InstructionFormatsScene';
import DramScene from './lessons/scenes/DramScene';
import Ieee754Scene from './lessons/scenes/Ieee754Scene';
import MemoryLayoutScene from './lessons/scenes/MemoryLayoutScene';

/** Right-hand stage: the scene reads its complete state from the step id. */
function renderScene(
  lesson: LessonId,
  stepId: string,
  onSelectStep: (targetId: string) => void,
) {
  if (lesson === 'cache-direct' || lesson === 'cache-associative') {
    const step = getCacheWalkStep(stepId);
    return step ? <CacheWalkScene key={stepId} step={step} onSelectStep={onSelectStep} /> : null;
  }
  if (lesson === 'virtual-memory') {
    const step = getVirtualMemoryStep(stepId);
    return step ? <VirtualMemoryScene step={step} /> : null;
  }
  if (lesson === 'instruction-formats') {
    const step = getInstructionFormatsStep(stepId);
    return step ? <InstructionFormatsScene step={step} /> : null;
  }
  if (lesson === 'dram') {
    const step = getDramStep(stepId);
    return step ? <DramScene step={step} /> : null;
  }
  if (lesson === 'ieee754') {
    const step = getIeee754Step(stepId);
    return step ? <Ieee754Scene step={step} /> : null;
  }
  const step = getMemoryLayoutStep(stepId);
  return step ? <MemoryLayoutScene step={step} /> : null;
}

function Lesson({ lesson }: { lesson: ComputerOrganizationLessonId }) {
  const t = useT();
  const tl = useT('coLessons');
  const reduceMotion = useReducedMotion() ?? false;
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const definition = LESSON_BY_ID[lesson];
  const total = definition.ids.length;

  // The state comes from the stable step id: `?step=N` resolves to the same id.
  const currentId = resolveLessonStepId(lesson, searchParams.get('step'), definition.ids);
  const step = definition.getStep(currentId) ?? definition.getStep(definition.ids[0]);
  const currentIndex = Math.max(0, (step?.index ?? 1) - 1);
  const hasMore = currentIndex < total - 1;

  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [codeOpen, setCodeOpen] = useState(false);

  const goToIndex = (index: number): void => {
    setPlaying(false);
    const clamped = Math.min(Math.max(index, 0), total - 1);
    const targetId = definition.ids[clamped];
    const target = targetId ? definition.getStep(targetId) : undefined;
    if (!target) return;
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous);
        params.set('step', String(target.index));
        return params;
      },
      { replace: true },
    );
  };

  useEffect(() => {
    if (!playing || !hasMore) return undefined;
    const timer = window.setTimeout(() => {
      setSearchParams(
        (previous) => {
          const params = new URLSearchParams(previous);
          params.set('step', String(currentIndex + 2));
          return params;
        },
        { replace: true },
      );
    }, reduceMotion ? 0 : 1100 / speed);
    return () => window.clearTimeout(timer);
  }, [playing, hasMore, currentIndex, reduceMotion, speed, setSearchParams]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      const delta = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      if (!delta) return;
      event.preventDefault();
      setPlaying(false);
      const nextIndex = Math.min(Math.max(currentIndex + delta, 0), total - 1);
      setSearchParams(
        (previous) => {
          const params = new URLSearchParams(previous);
          params.set('step', String(nextIndex + 1));
          return params;
        },
        { replace: true },
      );
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentIndex, total, setSearchParams]);

  // The cache scene can jump to the canonical step of another associativity,
  // even when that step lives in the other cache lesson.
  const handleSelectStep = (targetId: string): void => {
    const [targetLesson, stepPart] = targetId.split(':');
    const stepNumber = Number((stepPart ?? '').replace('step-', ''));
    if (!targetLesson || !Number.isInteger(stepNumber) || stepNumber < 1) return;
    if (targetLesson === lesson) {
      goToIndex(stepNumber - 1);
      return;
    }
    const targetDefinition = LESSON_BY_ID[targetLesson as LessonId];
    if (!targetDefinition || stepNumber > targetDefinition.ids.length) return;
    setPlaying(false);
    navigate(`${CO_COURSE_PATH}/${targetLesson}?step=${stepNumber}`);
  };

  const rows = lessonDetailRows(lesson, currentId, tl);

  if (!step) return null;

  const narration = tl(step.msgKey, step.msgParams);
  const code = LESSON_CODE[lesson];
  const nextLesson = COMPUTER_ORGANIZATION_LESSONS[
    COMPUTER_ORGANIZATION_LESSONS.findIndex((entry) => entry.id === lesson) + 1
  ];

  return (
    <div className={VIZ_PAGE_CLASS}>
      <Link
        to={CO_COURSE_PATH}
        className="inline-flex w-fit items-center gap-2 rounded text-sm text-text-subtle hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="size-4 rtl-flip" aria-hidden="true" />
        {t('catalog:course.computer-organization.title')}
      </Link>

      <header className={VIZ_HEADER_CLASS}>
        <div className="min-w-0">
          <p className={VIZ_EYEBROW_CLASS}>
            {t('catalog:course.computer-organization.title')} · {definition.section}
          </p>
          <h1 className={VIZ_TITLE_CLASS}>{t(`catalog:topic.${lesson}.title`)}</h1>
          <p className={VIZ_DESCRIPTION_CLASS}>{t(`catalog:topic.${lesson}.description`)}</p>
        </div>
        <WatchExplanation videoKey={`${lesson}:page`} />
      </header>

      <PlaybackDock
        stepIndex={currentIndex}
        totalSteps={total}
        isPlaying={playing && hasMore}
        speed={speed}
        onToggle={() => setPlaying((value) => !value)}
        onPrev={() => goToIndex(currentIndex - 1)}
        onNext={() => goToIndex(currentIndex + 1)}
        onSeek={(value) => goToIndex(value)}
        onReset={() => goToIndex(0)}
        onSpeedChange={setSpeed}
        namespace="computerOrganization:visualizer"
      />

      <p role="status" className={CO_NARRATION_CLASS}>
        {narration}
      </p>

      <div className={VIZ_BODY_CLASS}>
        <aside className="order-2 flex min-w-0 flex-col gap-3 min-[1024px]:order-1">
          <LessonDetails
            stepId={currentId}
            stepNumber={currentIndex + 1}
            totalSteps={total}
            rows={rows}
            narration={narration}
          />
          <section className={CO_RAIL_CLASS} aria-label={tl('steps')}>
            <h2 className={LESSON_RAIL_TITLE_CLASS}>{tl('steps')}</h2>
            <ol className="m-0 flex list-none flex-col gap-0.5 p-0">
              {definition.steps.map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    className={LESSON_STEP_BUTTON_CLASS}
                    aria-current={entry.id === currentId ? 'step' : undefined}
                    onClick={() => goToIndex(entry.index - 1)}
                  >
                    <span className={LESSON_STEP_NUMBER_CLASS}>{entry.index}</span>
                    <span className={LESSON_STEP_TEXT_CLASS}>
                      {tl(entry.msgKey, entry.msgParams)}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </section>
        </aside>

        <section className={`${CO_STAGE_CLASS} order-1 min-[1024px]:order-2`} aria-label={tl('sceneAria')}>
          <div className={CO_STAGE_TOP_CLASS}>
            <span className={CO_SECTION_CLASS}>
              {t(`catalog:topic.${lesson}.title`)} · {definition.section}
            </span>
            <button
              type="button"
              className={LESSON_CODE_BUTTON_CLASS}
              aria-expanded={codeOpen}
              onClick={() => setCodeOpen((value) => !value)}
            >
              <Code2 className="size-4" aria-hidden="true" />
              {tl(codeOpen ? 'hideCode' : 'showCode')}
            </button>
          </div>
          {renderScene(lesson, currentId, handleSelectStep)}
          {codeOpen && <CodePanel codeSnippet={code} />}
        </section>
      </div>

      {nextLesson && (
        <Link
          to={`${CO_COURSE_PATH}/${nextLesson.id}`}
          className="ms-auto inline-flex min-w-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-link hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t(`catalog:topic.${nextLesson.id}.title`)}
          <ArrowRight className="size-4 shrink-0 rtl-flip" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

export default function ComputerOrganizationLessonPage({
  lesson,
}: {
  lesson: ComputerOrganizationLessonId;
}) {
  return <Lesson key={lesson} lesson={lesson} />;
}
