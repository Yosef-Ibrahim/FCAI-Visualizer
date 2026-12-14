// Who is waiting for whom at the current step. A red, animated edge means the
// wait participates in a cycle, i.e. the deadlock detector could break it.

import { useT } from '../../../../hooks/useT';
import { useConcurrencyStore } from '../../store/concurrencyStore';
import { CARD_CLASS, NOTE_CLASS } from '../chipStyles';
import RelationGraph from './RelationGraph';

export default function WaitForGraphPanel() {
  const t = useT('concurrency');
  const { snapshots, stepIndex } = useConcurrencyStore();
  const edges = snapshots[stepIndex]?.waitFor ?? [];

  return (
    <section className={CARD_CLASS}>
      <header className="mb-2">
        <h2 className="font-head text-sm font-bold text-foreground">{t('graphs.waitFor')}</h2>
        <p className={NOTE_CLASS}>{t('graphs.waitForHint')}</p>
      </header>
      <RelationGraph edges={edges} empty={t('graphs.empty')} />
    </section>
  );
}
