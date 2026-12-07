// @ts-check

import AlgorithmDesignShell from './components/AlgorithmDesignShell';

/**
 * Route entry for one algorithm-design family.
 *
 * @param {{ family: 'dp' | 'greedy' }} props
 */
export default function AlgorithmDesignPage({ family }: { family: 'dp' | 'greedy' }) {
  return <AlgorithmDesignShell family={family} />;
}
