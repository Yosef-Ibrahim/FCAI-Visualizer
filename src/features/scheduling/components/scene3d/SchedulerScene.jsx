// @ts-check

import { useEffect, useMemo, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import CameraRig, { CAMERA_FOV } from './CameraRig.jsx';
import CpuPad from './CpuPad.jsx';
import FinishedShelf from './FinishedShelf.jsx';
import ReadyLane from './ReadyLane.jsx';
import TimelineLane from './TimelineLane.jsx';
import { scenePaletteFor } from './sceneTheme.js';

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
  const centerX = span / 2;
  const distance = Math.max(12, span * 0.95 + 6);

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
        distance={distance}
        followX={model.time}
        followTime={followTime}
        resetToken={resetToken}
        frameKey={frameKey}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
