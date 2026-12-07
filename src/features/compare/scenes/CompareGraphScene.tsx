// @ts-check

import GraphScene from '../../graphs/components/GraphScene';
import { toGraphModel, toGraphSceneStep } from '../utils/adapters';

/**
 * Graph playback scene for one Compare panel. The registry engines name nodes
 * with strings; the shared scene works on numeric ids, so the adapter projects
 * both the model and the step.
 *
 * @param {{
 *   input: { nodes: string[], edges: [string, string, number][], start: string },
 *   step: any,
 * }} props
 */
export interface CompareGraphSceneProps {
  input: import('../utils/parsing').ParsedGraph;
  step: Record<string, unknown> | null | undefined;
}

export default function CompareGraphScene({ input, step }: CompareGraphSceneProps) {
  const { model, indexOf } = toGraphModel(input);
  return <GraphScene graph={model} step={toGraphSceneStep(step, indexOf)} interactive={false} />;
}
