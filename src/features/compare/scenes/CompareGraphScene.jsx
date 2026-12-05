// @ts-check

import GraphScene from '../../graphs/components/GraphScene.jsx';
import { toGraphModel, toGraphSceneStep } from '../utils/adapters.js';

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
export default function CompareGraphScene({ input, step }) {
  const { model, indexOf } = toGraphModel(input);
  return <GraphScene graph={model} step={toGraphSceneStep(step, indexOf)} interactive={false} />;
}
