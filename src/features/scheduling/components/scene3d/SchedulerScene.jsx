// @ts-check

import { useEffect, useMemo, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import CameraRig, { CAMERA_FOV } from './CameraRig.jsx';
import CpuPad from './CpuPad.jsx';
import FinishedShelf from './FinishedShelf.jsx';
import ReadyLane from './ReadyLane.jsx';
import TimelineLane from './TimelineLane.jsx';
import { scenePaletteFor } from './sceneTheme.js';
import { CUBE_SIZE, QUEUE_GAP, SLICE_DEPTH } from '../../utils/toSceneModel.js';

// R3F drops the GL context on unmount, which also fires `webglcontextlost`.
// The listener lives in this effect so its cleanup runs before that teardown,
// keeping a deliberate switch to 2D from reporting a phantom GPU failure.
function ContextLossGuard({ onLost, ariaLabel }) {
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    const canvas = gl.domElement;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', ariaLabel);
    const onContextLost = (event) => {
      event.preventDefault();
      onLost();
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    return () => canvas.removeEventListener('webglcontextlost', onContextLost);
  }, [gl, onLost, ariaLabel]);

  return null;
}

/**
 * The scheduler bench: timeline lane, CPU pad, ready lane and finished shelf.
 * This module and everything it imports stay in the lazy 3D chunk.
 *
 * @param {{
 *   model: import('../../utils/toSceneModel.js').SceneModel,
 *   totalSpan: number,
 *   selectedPid: string|null,
 *   onSelectPid: (pid: string) => void,
 *   followTime: boolean,
 *   resetToken: number,
 *   frameKey: string,
 *   reducedMotion: boolean,
 *   active: boolean,
 *   theme: 'dark'|'light',
 *   ariaLabel: string,
 *   onContextLost: () => void,
 * }} props
 */
export default function SchedulerScene({
  model,
  totalSpan,
  selectedPid,
  onSelectPid,
  followTime,
  resetToken,
  frameKey,
  reducedMotion,
  active,
  theme,
  ariaLabel,
  onContextLost,
}) {
  const [hoveredPid, setHoveredPid] = useState(/** @type {string|null} */ (null));
  const palette = useMemo(() => scenePaletteFor(theme), [theme]);

  const span = Math.max(model.totalEnd, totalSpan, 4);

  // Bounding sphere of everything the bench draws (timeline, lanes, ready
  // lane, finished shelf). The camera fits this radius, so nothing clips on a
  // narrow phone or a short tablet viewport.
  const extent = useMemo(() => {
    const shelfX = model.finished.reduce((max, cube) => Math.max(max, cube.x), 0);
    const maxX = Math.max(span, shelfX) + 2;
    let halfDepth = 2;
    for (const lane of model.lanes) halfDepth = Math.max(halfDepth, Math.abs(lane.z));
    for (const slice of model.slices) halfDepth = Math.max(halfDepth, Math.abs(slice.z) + SLICE_DEPTH / 2);
    for (const cube of model.queue) halfDepth = Math.max(halfDepth, Math.abs(cube.z) + CUBE_SIZE / 2);
    halfDepth = Math.max(halfDepth, Math.abs((model.lanes[0]?.z ?? 0) + QUEUE_GAP) + 2);
    let maxHeight = 1;
    for (const slice of model.slices) maxHeight = Math.max(maxHeight, slice.height);
    for (const cube of model.finished) maxHeight = Math.max(maxHeight, cube.y);
    if (model.running) maxHeight = Math.max(maxHeight, model.running.height);
    return {
      centerX: maxX / 2,
      halfSpanX: maxX / 2,
      halfDepth: halfDepth + 1.5,
      halfHeight: (maxHeight + 1.5) / 2,
    };
  }, [model, span]);

  const centerX = extent.centerX;

  return (
    <Canvas
      frameloop={active ? 'demand' : 'never'}
      dpr={[1, 1.5]}
      camera={{ position: [18, 16, 24], fov: CAMERA_FOV, near: 0.1, far: 600 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      aria-label={ariaLabel}
      onPointerMissed={() => setHoveredPid(null)}
    >
      <ContextLossGuard onLost={onContextLost} ariaLabel={ariaLabel} />

      <ambientLight intensity={0.72} />
      <directionalLight position={[14, 22, 12]} intensity={1.15} />
      <directionalLight position={[-10, 8, -8]} intensity={0.35} />

      <TimelineLane
        model={model}
        totalSpan={span}
        palette={palette}
        selectedPid={selectedPid}
        hoveredPid={hoveredPid}
        onHover={setHoveredPid}
        onSelect={onSelectPid}
      />
      <ReadyLane
        model={model}
        palette={palette}
        selectedPid={selectedPid}
        hoveredPid={hoveredPid}
        onHover={setHoveredPid}
        onSelect={onSelectPid}
      />
      <CpuPad
        model={model}
        palette={palette}
        reducedMotion={reducedMotion}
        frameKey={frameKey}
      />
      <FinishedShelf
        model={model}
        palette={palette}
        selectedPid={selectedPid}
        hoveredPid={hoveredPid}
        onHover={setHoveredPid}
        onSelect={onSelectPid}
      />

      <CameraRig
        centerX={centerX}
        halfSpanX={extent.halfSpanX}
        halfDepth={extent.halfDepth}
        halfHeight={extent.halfHeight}
        followX={model.time}
        followTime={followTime}
        resetToken={resetToken}
        frameKey={frameKey}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
