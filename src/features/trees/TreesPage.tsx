import { useEffect, useMemo } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useParams } from 'react-router';
import PlaybackDock from '@/components/shared/PlaybackDock';
import AdvancedCodeWorkbench from '@/components/shared/AdvancedCodeWorkbench';
import TreeCodeDrawer from './components/TreeCodeDrawer';
import TreeOperationsRail from './components/TreeOperationsRail';
import TreeStage from './components/TreeStage';
import TreesHeader from './components/TreesHeader';
import { trie as trieEngine } from './engine/index';
import { TREE_TYPES, useTreesStore } from './treesStore';
import { useTrees } from './useTrees';
import { layoutFor } from './utils/treeLayouts';
import { statsFor } from './utils/treeStats';
import { TX_MAIN_CLASS, TX_PAGE_CLASS, txBodyClass } from './txStyles';

const PARAM_TYPES = Object.freeze({
  bst: 'bst',
  avl: 'avl',
  rbt: 'red-black',
  'red-black': 'red-black',
  btree: 'btree',
  trie: 'trie',
  interval: 'interval',
});

export default function TreesPage({ fixedType }) {
  useTrees();
  const { type: routeType } = useParams();
  const reduceMotion = useReducedMotion();

  const type = useTreesStore((state) => state.type);
  const tree = useTreesStore((state) => state.tree);
  const steps = useTreesStore((state) => state.steps);
  const stepIdx = useTreesStore((state) => state.stepIdx);
  const playing = useTreesStore((state) => state.playing);
  const speed = useTreesStore((state) => state.speed);
  const lang = useTreesStore((state) => state.lang);
  const inputDraft = useTreesStore((state) => state.inputDraft);
  const operation = useTreesStore((state) => state.operation);
  const lastOp = useTreesStore((state) => state.lastOp);
  const bTreeOrder = useTreesStore((state) => state.bTreeOrder);
  const intervalStrategy = useTreesStore((state) => state.intervalStrategy);
  const intervalQueryMode = useTreesStore((state) => state.intervalQueryMode);
  const traversal = useTreesStore((state) => state.traversal);
  const codeOpen = useTreesStore((state) => state.codeOpen);
  const notice = useTreesStore((state) => state.notice);

  const requested = fixedType
    ? PARAM_TYPES[fixedType] ?? 'bst'
    : PARAM_TYPES[routeType] ?? (TREE_TYPES.includes(routeType) ? routeType : 'bst');

  useEffect(() => {
    useTreesStore.getState().setType(requested);
  }, [requested]);

  const step = stepIdx >= 0 && steps[stepIdx] ? steps[stepIdx] : null;
  const committed = useMemo(
    () => (type === 'trie' ? trieEngine.getSnapshot(tree) : tree),
    [type, tree],
  );
  const stepTree = step
    ? (type === 'interval' ? step.tree : step.tree ?? step.snapshot ?? null)
    : null;
  const displayed = useMemo(
    () => (type === 'trie'
      ? (stepTree ?? committed)
      : { root: stepTree ?? (committed as { root?: unknown } | null)?.root ?? null }),
    [type, stepTree, committed],
  );
  const layout = useMemo(() => layoutFor(type, displayed), [type, displayed]);
  const stats = useMemo(() => statsFor(type, displayed, traversal), [type, displayed, traversal]);

  const hasTree = type === 'trie'
    ? ((committed as { words?: string[] } | null)?.words?.length ?? 0) > 0
    : statsFor(type, committed, traversal).count > 0;
  const isInterval = type === 'interval';
  const isBinary = type !== 'btree' && type !== 'trie' && !isInterval;

  return (
    <div className={TX_PAGE_CLASS}>
      <TreesHeader
        type={type}
        fixed={Boolean(fixedType)}
        onTypeChange={(next) => useTreesStore.getState().setType(next)}
      />

      <PlaybackDock
        namespace="trees:visualizer"
        stepIndex={stepIdx}
        totalSteps={steps.length}
        isPlaying={playing}
        speed={speed}
        onToggle={() => useTreesStore.getState().togglePlay()}
        onPrev={() => useTreesStore.getState().prev()}
        onNext={() => useTreesStore.getState().next()}
        onSeek={(index) => useTreesStore.getState().seek(index)}
        onReset={() => useTreesStore.getState().resetPlayback()}
        onSpeedChange={(next) => useTreesStore.getState().setSpeed(next)}
      />

      <div className={txBodyClass((isBinary && codeOpen) || isInterval)}>
        <TreeOperationsRail
          type={type}
          operation={operation}
          draft={inputDraft}
          notice={notice}
          bTreeOrder={bTreeOrder}
          intervalStrategy={intervalStrategy}
          intervalQueryMode={intervalQueryMode}
          traversal={traversal}
          hasTree={hasTree}
          onOperationChange={(next) => useTreesStore.getState().setOperation(next)}
          onDraftChange={(next) => useTreesStore.getState().setDraft(next)}
          onRun={() => useTreesStore.getState().run()}
          onSample={() => useTreesStore.getState().runSample()}
          onOrderedSearch={(direction) => useTreesStore.getState().runOrdered(direction)}
          onClear={() => useTreesStore.getState().clearTree()}
          onOrderChange={(next) => useTreesStore.getState().setBTreeOrder(next)}
          onTraversalChange={(next) => useTreesStore.getState().setTraversal(next)}
          onIntervalStrategyChange={(next) => useTreesStore.getState().setIntervalStrategy(next)}
          onIntervalQueryModeChange={(next) => useTreesStore.getState().setIntervalQueryMode(next)}
        />

        <div className={TX_MAIN_CLASS}>
          <TreeStage
            type={type}
            layout={layout}
            displayed={displayed}
            step={step}
            stats={stats}
            traversal={traversal}
            codeOpen={codeOpen}
            onToggleCode={() => useTreesStore.getState().setCodeOpen(!codeOpen)}
            speed={speed}
            reduceMotion={Boolean(reduceMotion)}
          />
          {!isBinary && !isInterval && (
            <AdvancedCodeWorkbench
              structure={type}
              activeStep={step}
              executionSteps={steps}
              stepIndex={stepIdx}
            />
          )}
        </div>

        {isInterval && (
          <AdvancedCodeWorkbench
            structure={type}
            activeStep={step}
            executionSteps={steps}
            stepIndex={stepIdx}
          />
        )}

        {isBinary && codeOpen && (
          <TreeCodeDrawer
            type={type}
            lang={lang}
            onLangChange={(next) => useTreesStore.getState().setLang(next)}
            step={step}
            operation={lastOp}
            stepIndex={stepIdx}
            onClose={() => useTreesStore.getState().setCodeOpen(false)}
          />
        )}
      </div>
    </div>
  );
}
