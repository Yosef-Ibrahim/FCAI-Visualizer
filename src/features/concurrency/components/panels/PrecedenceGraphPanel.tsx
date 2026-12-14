// The precedence graph of the whole run, drawn from the same edges the
// serializable badge uses, so the picture and the badge can never disagree.
// Only committed transactions appear: a rolled-back transaction leaves no
// trace in the database.

import { useMemo } from 'react';
import { useT } from '../../../../hooks/useT';
import { precedenceEdges } from '../../engine/classify';
import { useConcurrencyStore } from '../../store/concurrencyStore';
import { CARD_CLASS, NOTE_CLASS } from '../chipStyles';
import RelationGraph from './RelationGraph';

export default function PrecedenceGraphPanel() {
  const t = useT('concurrency');
  const { snapshots } = useConcurrencyStore();
  const edges = useMemo(() => precedenceEdges(snapshots), [snapshots]);

  return (
    <section className={CARD_CLASS}>
      <header className="mb-2">
        <h2 className="font-head text-sm font-bold text-foreground">{t('graphs.precedence')}</h2>
        <p className={NOTE_CLASS}>{t('graphs.precedenceHint')}</p>
      </header>
      <RelationGraph edges={edges} empty={t('graphs.empty')} />
    </section>
  );
}
