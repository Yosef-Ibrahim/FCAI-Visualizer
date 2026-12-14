// @ts-check

import { useMemo } from 'react';
import PlaybackDock from '@/components/shared/PlaybackDock';
import FileManagementCodeDrawer from './components/FileManagementCodeDrawer';
import FileManagementHeader from './components/FileManagementHeader';
import FileManagementRail from './components/FileManagementRail';
import UnifiedFileStage from './components/UnifiedFileStage';
import { FILE_CODE_LANGS, getFileCodeByLang } from './engine/index';
import { FMX_BODY_CLASS, FMX_PAGE_CLASS } from './fmxStyles';
import { useFileManagementStore } from './fileManagementStore';
import { useFileManagement } from './hooks/useFileManagement';

/**
 * Unified Linked File Management Workbench (IS321).
 * Thin route shell forwarding Zustand store slices and actions to props-only components.
 */
export default function FileManagementPage() {
  useFileManagement();

  const fileState = useFileManagementStore((state) => state.fileState);
  const selectedRowIdx = useFileManagementStore((state) => state.selectedRowIdx);
  const secondaryView = useFileManagementStore((state) => state.secondaryView);
  const railTab = useFileManagementStore((state) => state.railTab);
  const draftInsert = useFileManagementStore((state) => state.draftInsert);
  const draftUpdate = useFileManagementStore((state) => state.draftUpdate);
  const draftSearchPk = useFileManagementStore((state) => state.draftSearchPk);
  const draftSearchSec = useFileManagementStore((state) => state.draftSearchSec);
  const steps = useFileManagementStore((state) => state.steps);
  const stepIdx = useFileManagementStore((state) => state.stepIdx);
  const playing = useFileManagementStore((state) => state.playing);
  const speed = useFileManagementStore((state) => state.speed);
  const lang = useFileManagementStore((state) => state.lang);
  const lastOp = useFileManagementStore((state) => state.lastOp);
  const codeOpen = useFileManagementStore((state) => state.codeOpen);
  const notice = useFileManagementStore((state) => state.notice);

  const step = stepIdx >= 0 && steps[stepIdx] ? steps[stepIdx] : null;
  const activeSnapshot = step ?? fileState;
  // What the previous step left behind, so the stage can diff the operation it
  // is currently playing. Step 0 has no predecessor, so nothing is annotated.
  const prevSnapshot = stepIdx > 0 ? steps[stepIdx - 1] ?? null : null;
  const selectedSlot = activeSnapshot.slots[selectedRowIdx] ?? null;

  const activeOp = step?.op ?? lastOp;
  const codeByLang = useMemo(() => getFileCodeByLang(activeOp), [activeOp]);
  const effectiveLang = FILE_CODE_LANGS.includes(lang) ? lang : 'cpp';
  const activeLine = (step?.codeLines as Record<string, number> | undefined)?.[effectiveLang] ?? -1;

  const store = useFileManagementStore.getState;

  return (
    <div className={FMX_PAGE_CLASS}>
      <FileManagementHeader
        fieldMode={fileState.fieldMode}
        fitStrategy={fileState.fitStrategy}
        remainderPolicy={fileState.remainderPolicy}
        binding={fileState.binding}
        metrics={activeSnapshot.metrics}
        onFieldModeChange={(mode) => store().setFieldMode(mode)}
        onFitStrategyChange={(fit) => store().setFitStrategy(fit)}
        onRemainderPolicyChange={(policy) => store().setRemainderPolicy(policy)}
        onBindingChange={(binding) => store().setBinding(binding)}
        onOpenCode={() => store().setCodeOpen(true)}
        onResetPreset={() => store().resetPreset()}
      />

      <PlaybackDock
        namespace="fileManagement:visualizer"
        stepIndex={stepIdx}
        totalSteps={steps.length}
        isPlaying={playing}
        speed={speed}
        onToggle={() => store().togglePlay()}
        onPrev={() => store().prev()}
        onNext={() => store().next()}
        onSeek={(index) => store().seek(index)}
        onReset={() => store().resetPlayback()}
        onSpeedChange={(next) => store().setSpeed(next)}
      />

      <div className={FMX_BODY_CLASS}>
        <FileManagementRail
          railTab={railTab}
          onRailTabChange={(tab) => store().setRailTab(tab)}
          selectedRowIdx={selectedRowIdx}
          selectedSlot={selectedSlot}
          draftInsert={draftInsert}
          draftUpdate={draftUpdate}
          draftSearchPk={draftSearchPk}
          draftSearchSec={draftSearchSec}
          notice={notice}
          onInsertDraftChange={(field, val) => store().setInsertDraft(field, val)}
          onUpdateDraftChange={(field, val) => store().setUpdateDraft(field, val)}
          onSearchPkDraftChange={(val) => store().setSearchPkDraft(val)}
          onSearchSecDraftChange={(val) => store().setSearchSecDraft(val)}
          onInsert={() => store().runInsert()}
          onUpdate={() => store().runUpdateSelected()}
          onDeleteSelected={() => store().runDeleteSelected()}
          onSearchPk={() => store().runSearchPk()}
          onSearchSec={() => store().runSearchSec()}
          onSeqScan={() => store().runSeqScan()}
          onCoalesce={() => store().runCoalesce()}
          onCompact={() => store().runCompact()}
          onRebuildSec={() => store().runRebuildSec()}
          onRunDemo={(kind) => store().runDemo(kind)}
        />

        <UnifiedFileStage
          snapshot={activeSnapshot}
          step={step}
          prevSnapshot={prevSnapshot}
          fieldMode={fileState.fieldMode}
          binding={fileState.binding}
          secondaryView={secondaryView}
          selectedRowIdx={selectedRowIdx}
          speed={speed}
          onSecondaryViewChange={(view) => store().setSecondaryView(view)}
          onSelectRow={(idx) => store().selectRow(idx)}
          onSelectByPk={(pk) => store().selectByPk(pk)}
          onSelectByComposer={(comp) => store().selectByComposer(comp)}
        />
      </div>

      <FileManagementCodeDrawer
        open={codeOpen}
        onOpenChange={(open) => store().setCodeOpen(open)}
        codeByLang={codeByLang}
        activeLine={activeLine}
        lang={effectiveLang}
        onLangChange={(next) => store().setLang(next)}
      />
    </div>
  );
}
