// @ts-check

import { useMemo } from 'react';
import { useReducedMotion } from 'framer-motion';
import SvgCameraViewport from '../../../shared/components/SvgCameraViewport.jsx';
import BinaryScene from '../../trees/components/BinaryScene.jsx';
import { layoutBinary } from '../../trees/utils/treeLayouts.js';
import { treeRootOf } from '../utils/adapters.js';

/**
 * Binary-tree playback scene for one Compare panel.
 *
 * @param {{ step: any, type: string, ariaLabel: string }} props
 */
export default function CompareTreeScene({ step, type, ariaLabel }) {
  const root = treeRootOf(step);
  const reduceMotion = useReducedMotion();
  const layout = useMemo(() => layoutBinary(root), [root]);

  return (
    <SvgCameraViewport
      contentWidth={layout.width}
      contentHeight={layout.height}
      ariaLabel={ariaLabel}
      className="cmp-scene-viewport min-h-0 rounded-none border-0"
    >
      <BinaryScene
        root={root}
        layout={layout}
        step={step}
        type={type}
        speed={1}
        reduceMotion={reduceMotion}
      />
    </SvgCameraViewport>
  );
}
