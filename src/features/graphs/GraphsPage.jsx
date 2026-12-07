// @ts-check

import { useMemo } from 'react';
import { useParams } from 'react-router';
import PlaybackDock from '@/components/shared/PlaybackDock';
import { codeSnippets, complexity } from '../../data/algorithmData.js';
import { VIZ_BODY_CLASS, VIZ_PAGE_CLASS } from '../../shared/styles/vizShell.js';
import GraphCodeDrawer from './components/GraphCodeDrawer.jsx';
import GraphSetupRail from './components/GraphSetupRail.jsx';
import GraphStage from './components/GraphStage.jsx';
import GraphsHeader from './components/GraphsHeader.jsx';
import { selectStep, useGraphsStore } from './graphsStore.js';
import { useGraphs } from './useGraphs.js';

/** Languages the graph snippets ship with; anything else falls back to JS. */
const CODE_LANGS = Object.freeze(['js', 'python', 'cpp', 'java', 'csharp']);

/**
 * Feature page for BFS, DFS and Dijkstra. All data and playback state lives in
 * the store; this page selects it and forwards callbacks.
 */
export default function GraphsPage() {
  const { algo: routeAlgo } = useParams();
  const { goToAlgo } = useGraphs({ algo: routeAlgo });

  const algo = useGraphsStore((state) => state.algo);
  const graph = useGraphsStore((state) => state.graph);
  const nodeCount = useGraphsStore((state) => state.nodeCount);
  const weight = useGraphsStore((state) => state.weight);
  const start = useGraphsStore((state) => state.start);
  const pendingSource = useGraphsStore((state) => state.pendingSource);
  const steps = useGraphsStore((state) => state.steps);
  const stepIdx = useGraphsStore((state) => state.stepIdx);
  const playing = useGraphsStore((state) => state.playing);
  const speed = useGraphsStore((state) => state.speed);
  const lang = useGraphsStore((state) => state.lang);
  const codeOpen = useGraphsStore((state) => state.codeOpen);
  const notice = useGraphsStore((state) => state.notice);

  const step = useGraphsStore(selectStep);

  const codeByLang = useMemo(() => {
    const snippets = codeSnippets[algo] ?? {};
    return Object.fromEntries(
      Object.entries(snippets).map(([language, lines]) => [language, lines.join('\n')]),
    );
  }, [algo]);

  const effectiveLang = CODE_LANGS.includes(lang) ? lang : 'js';
  const activeLine = step?.codeLines?.[effectiveLang] ?? -1;

  return (
    <div className={VIZ_PAGE_CLASS}>
      <GraphsHeader
        algo={algo}
        onAlgoChange={goToAlgo}
        complexity={complexity[algo]}
        nodeCount={nodeCount}
        edgeCount={graph.edges.length}
        start={start}
      />

      <PlaybackDock
        namespace="graphs:visualizer"
        stepIndex={stepIdx}
        totalSteps={steps.length}
        isPlaying={playing}
        speed={speed}
        onToggle={() => useGraphsStore.getState().togglePlay()}
        onPrev={() => useGraphsStore.getState().prev()}
        onNext={() => useGraphsStore.getState().next()}
        onSeek={(index) => useGraphsStore.getState().seek(index)}
        onReset={() => useGraphsStore.getState().resetPlayback()}
        onSpeedChange={(next) => useGraphsStore.getState().setSpeed(next)}
      />

      <div className={VIZ_BODY_CLASS}>
        <GraphSetupRail
          nodeCount={nodeCount}
          onNodeCountChange={(count) => useGraphsStore.getState().setNodeCount(count)}
          onCreate={() => useGraphsStore.getState().createNewGraph()}
          onRandom={() => useGraphsStore.getState().randomize()}
          directed={graph.directed}
          onDirectedChange={(directed) => useGraphsStore.getState().setDirected(directed)}
          weight={weight}
          onWeightChange={(next) => useGraphsStore.getState().setWeight(next)}
          start={start}
          nodeIds={graph.nodes.map((node) => node.id)}
          onStartChange={(id) => useGraphsStore.getState().setStart(id)}
          onRun={() => useGraphsStore.getState().run()}
          onResetEdges={() => useGraphsStore.getState().clearAllEdges()}
          onClear={() => useGraphsStore.getState().createNewGraph()}
          pendingSource={pendingSource}
          notice={notice}
        />

        <GraphStage
          algo={algo}
          graph={graph}
          step={step}
          pendingSource={pendingSource}
          onNodeClick={(id) => useGraphsStore.getState().selectNode(id)}
          onOpenCode={() => useGraphsStore.getState().setCodeOpen(true)}
        />
      </div>

      <GraphCodeDrawer
        open={codeOpen}
        onOpenChange={(open) => useGraphsStore.getState().setCodeOpen(open)}
        codeByLang={codeByLang}
        activeLine={activeLine}
        lang={effectiveLang}
        onLangChange={(next) => useGraphsStore.getState().setLang(next)}
      />
    </div>
  );
}
