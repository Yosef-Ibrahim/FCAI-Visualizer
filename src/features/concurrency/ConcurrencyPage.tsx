// The playground page: header, control bar, the verdict badges, the three
// regions (timeline, narration, tables), then the two relation graphs and the
// comparison view. Above `lg` the tables sit beside the timeline; below it they
// become a tab stack so a phone never has to scroll sideways twice. The graph
// chunk is lazy so `@xyflow/react` is only downloaded when the page is opened.

import { lazy, Suspense } from 'react';
import { cn } from '../../lib/utils';
import { useT } from '../../hooks/useT';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import CompareTimelines from './components/CompareTimelines';
import ControlBar from './components/ControlBar';
import LockTablePanel from './components/panels/LockTablePanel';
import NarrationStrip from './components/NarrationStrip';
import ResultBadges from './components/ResultBadges';
import SwimLanes from './components/SwimLanes';
import TimestampTablePanel from './components/panels/TimestampTablePanel';
import { CARD_CLASS, EYEBROW_CLASS, NOTE_CLASS } from './components/chipStyles';
import { getProtocol } from './engine/protocols';
import { useConcurrency, useIsWide } from './hooks/useConcurrency';

const GraphBoards = lazy(() => import('./components/GraphBoards'));

export default function ConcurrencyPage() {
  const t = useT('concurrency');
  const state = useConcurrency();
  const wide = useIsWide();
  const showTimestamps = getProtocol(state.protocol).family === 'timestamp';

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1600px] flex-col p-6 text-foreground max-[600px]:p-3">
      <header className="mb-5">
        <span className={EYEBROW_CLASS}>{t('page.eyebrow')}</span>
        <h1 className="font-head text-[clamp(24px,2.9vw,34px)] font-extrabold leading-[1.15] tracking-[-.04em] text-foreground">
          {t('page.title')}
        </h1>
        <p className="mt-2 max-w-[720px] text-[13px] leading-[1.75] text-text-muted">{t('page.subtitle')}</p>
      </header>

      <ControlBar />
      <ResultBadges />

      {wide ? (
        <div className="grid items-start gap-4 grid-cols-[minmax(0,1fr)_minmax(280px,360px)]">
          <div className="flex min-w-0 flex-col gap-4">
            <SwimLanes />
            <NarrationStrip />
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <LockTablePanel />
            {showTimestamps && <TimestampTablePanel />}
          </div>
        </div>
      ) : (
        <Tabs defaultValue="timeline">
          <TabsList>
            <TabsTrigger value="timeline">{t('tabs.timeline')}</TabsTrigger>
            <TabsTrigger value="locks">{t('tabs.locks')}</TabsTrigger>
            {showTimestamps && <TabsTrigger value="timestamps">{t('tabs.timestamps')}</TabsTrigger>}
          </TabsList>
          <TabsContent value="timeline" className="flex flex-col gap-4 pt-2">
            <SwimLanes />
            <NarrationStrip />
          </TabsContent>
          <TabsContent value="locks" className="pt-2">
            <LockTablePanel />
          </TabsContent>
          {showTimestamps && (
            <TabsContent value="timestamps" className="pt-2">
              <TimestampTablePanel />
            </TabsContent>
          )}
        </Tabs>
      )}

      <Suspense
        fallback={(
          <p className={cn(CARD_CLASS, 'mb-4 py-6 text-center', NOTE_CLASS)}>{t('graphs.loading')}</p>
        )}
      >
        <GraphBoards />
      </Suspense>

      <CompareTimelines />
    </div>
  );
}
