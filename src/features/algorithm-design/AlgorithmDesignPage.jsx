// @ts-check

import AlgorithmDesignShell from './components/AlgorithmDesignShell.jsx';

/**
 * Route entry for one algorithm-design family.
 *
 * @param {{ family: 'dp' | 'greedy' }} props
 */
export default function AlgorithmDesignPage({ family }) {
  return <AlgorithmDesignShell family={family} />;
}
