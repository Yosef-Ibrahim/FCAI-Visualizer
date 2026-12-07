// @ts-check

import { useParams } from 'react-router';
import PlaybackDock from '@/components/shared/PlaybackDock';
import { complexity as complexityData } from '../../data/algorithmData';
import { useT } from '../../hooks/useT';
import { VIZ_BODY_CLASS, VIZ_PAGE_CLASS } from '../../shared/styles/vizShell';
import CodeDrawer from './components/CodeDrawer';
import DsHeader from './components/DsHeader';
import OperationsRail from './components/OperationsRail';
import Stage from './components/Stage';
import {
  OPERATION_FIELDS,
  operationsFor,
  selectViewState,
  useDataStructuresStore,
} from './dataStructuresStore';
import { getStructureSpec, resolveStructure } from './engine/index';
import { useDataStructures } from './useDataStructures';

/**
 * Feature page for every data-structure visualizer.
 *
 * @param {{ fixedType?: string }} props
 */
export interface DataStructuresPageProps { fixedType?: string; }
export default function DataStructuresPage({ fixedType }: DataStructuresPageProps = {}) {
  const { type } = useParams();
  const t = useT();
  const raw = fixedType ?? type ?? 'array';
  const route = resolveStructure(raw);

  useDataStructures({ structureId: route.id ?? 'array', variant: route.variant ?? 'singly' });

  const structureId = useDataStructuresStore((state) => state.structureId);
  const variant = useDataStructuresStore((state) => state.variant);
  const operation = useDataStructuresStore((state) => state.operation);
  const drafts = useDataStructuresStore((state) => state.drafts);
  const notice = useDataStructuresStore((state) => state.notice);
  const stepIdx = useDataStructuresStore((state) => state.stepIdx);
  const steps = useDataStructuresStore((state) => state.steps);
  const step = useDataStructuresStore((state) =>
    state.stepIdx >= 0 && state.steps[state.stepIdx] ? state.steps[state.stepIdx] : null,
  );
  const values = useDataStructuresStore((state) => selectViewState(state).values);
  const playing = useDataStructuresStore((state) => state.playing);
  const speed = useDataStructuresStore((state) => state.speed);
  const lang = useDataStructuresStore((state) => state.lang);
  const code = useDataStructuresStore((state) => state.code);
  const codeOpen = useDataStructuresStore((state) => state.codeOpen);

  const { spec, algorithmId } = getStructureSpec(structureId, variant ?? undefined);
  const operations = operationsFor(structureId, variant);

  const stats: Array<{ label: string; value: string | number }> = [{ label: t('dataStructures:visualizer.statsLabels.size'), value: values.length }];
  if (spec.capacity) {
    stats.push({ label: t('dataStructures:visualizer.statsLabels.capacity'), value: spec.capacity });
  }
  if (structureId === 'stack' && values.length > 0) {
    stats.push({ label: t('dataStructures:visualizer.statsLabels.top'), value: values.length - 1 });
  }
  if (structureId === 'queue' && values.length > 0) {
    stats.push({ label: t('dataStructures:visualizer.statsLabels.front'), value: 0 });
    stats.push({ label: t('dataStructures:visualizer.statsLabels.rear'), value: values.length - 1 });
  }
  if (structureId === 'linked-list' && values.length > 0) {
    stats.push({ label: t('dataStructures:visualizer.statsLabels.head'), value: String(values[0]) });
    if (variant !== 'circular') {
      stats.push({ label: t('dataStructures:visualizer.statsLabels.tail'), value: String(values[values.length - 1]) });
    }
  }

  // The store keeps the last executed snippet; fall back to the active
  // operation's source so the drawer is never empty before the first run.
  const activeSnippets = (spec.code as Record<string, Record<string, string[]>>)[operation] ?? code ?? {};
  const codeByLang = Object.fromEntries(
    Object.entries(activeSnippets).map(([language, lines]) => [
      language,
      Array.isArray(lines) ? lines.join('\n') : String(lines),
    ]),
  );

  return (
    <div className={VIZ_PAGE_CLASS}>
      <DsHeader
        structureId={structureId}
        variant={variant}
        onVariantChange={(next) => useDataStructuresStore.getState().setVariant(next)}
        complexity={(complexityData as Record<string, Record<string, string>>)[algorithmId]}
        stats={stats}
      />

      <PlaybackDock
        stepIndex={stepIdx}
        totalSteps={steps.length}
        isPlaying={playing}
        speed={speed}
        onToggle={() => useDataStructuresStore.getState().togglePlay()}
        onPrev={() => useDataStructuresStore.getState().prev()}
        onNext={() => useDataStructuresStore.getState().next()}
        onSeek={(index) => useDataStructuresStore.getState().seek(index)}
        onReset={() => useDataStructuresStore.getState().reset()}
        onSpeedChange={(next) => useDataStructuresStore.getState().setSpeed(next)}
      />

      <div className={VIZ_BODY_CLASS}>
        <OperationsRail
          operations={operations}
          operation={operation}
          fields={(OPERATION_FIELDS as Record<string, { value?: boolean; index?: boolean }>)[operation]}
          drafts={drafts}
          notice={notice}
          onSelect={(next: string) => useDataStructuresStore.getState().selectOperation(next)}
          onDraftChange={(field: string, value: string) => useDataStructuresStore.getState().setDraft(field, value)}
          onSubmit={() => useDataStructuresStore.getState().runCommand()}
          onRandom={() => useDataStructuresStore.getState().randomFill()}
          onClear={() => useDataStructuresStore.getState().clear()}
        />

        <Stage
          structureId={structureId}
          variant={variant}
          values={values}
          step={step as import('./engine/trace').DsStep | null}
          capacity={spec.capacity ?? 0}
          onOpenCode={() => useDataStructuresStore.getState().setCodeOpen(true)}
        />
      </div>

      <CodeDrawer
        open={codeOpen}
        onOpenChange={(open: boolean) => useDataStructuresStore.getState().setCodeOpen(open)}
        codeByLang={codeByLang}
        activeLine={Number(step?.line ?? -1)}
        lang={lang}
        onLangChange={(next: string) => useDataStructuresStore.getState().setLang(next)}
      />
    </div>
  );
}
