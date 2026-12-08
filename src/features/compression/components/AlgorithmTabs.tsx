// @ts-check

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useT } from '@/hooks/useT';
import { ALGORITHM_GROUPS, ALGORITHMS } from '../engine/index';
import { ALGORITHM_COPY, GROUP_COPY } from '../utils/algorithmCopy';

/**
 * @param {object} props
 * @param {'lossless'|'lossy'} props.part
 * @param {string} props.algoId
 * @param {(groupId: string) => void} props.onGroupChange
 * @param {(algoId: string) => void} props.onAlgorithmChange
 */
interface AlgorithmTabsProps {
  part: string;
  algoId: string;
  onGroupChange: (groupId: string) => void;
  onAlgorithmChange: (id: string) => void;
}

export default function AlgorithmTabs({ part, algoId, onGroupChange, onAlgorithmChange }: AlgorithmTabsProps) {
  const t = useT();
  const groups = (ALGORITHM_GROUPS as Record<string, ReadonlyArray<{ id: string; algos: readonly string[] }>>)[part] ?? [];
  const current = (ALGORITHMS as Record<string, typeof ALGORITHMS[keyof typeof ALGORITHMS]>)[algoId];
  const activeGroup = current?.part === part ? current.group : groups[0]?.id;
  const algorithms = groups.find((group) => group.id === activeGroup)?.algos ?? [];
  const activeAlgo = algorithms.includes(algoId) ? algoId : (algorithms[0] ?? '');

  return (
    <div className="cx-algorithm-tabs">
      <Tabs value={activeGroup} onValueChange={onGroupChange} className="cx-tabs">
        <TabsList variant="line" aria-label={t('compression:visualizer.tabs.groups')} className="cx-tabs__list">
          {groups.map((group) => (
            <TabsTrigger key={group.id} value={group.id} className="cx-tab">
              {t((GROUP_COPY as Record<string, string>)[group.id])}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <Tabs value={activeAlgo} onValueChange={onAlgorithmChange} className="cx-tabs">
        <TabsList variant="line" aria-label={t('compression:visualizer.tabs.algorithms')} className="cx-tabs__list cx-tabs__list--wrap">
          {algorithms.map((id) => (
            <TabsTrigger key={id} value={id} className="cx-tab">
              {t((ALGORITHM_COPY as Record<string, { label: string; description: string }>)[id].label)}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  );
}
