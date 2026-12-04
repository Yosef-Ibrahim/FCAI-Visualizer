// @ts-check

import { useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import CameraRig from './CameraRig.jsx';
import CpuPad from './CpuPad.jsx';
import FinishedShelf from './FinishedShelf.jsx';
import ReadyLane from './ReadyLane.jsx';
import TimelineLane from './TimelineLane.jsx';
import { scenePaletteFor } from './sceneTheme.js';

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
      camera={{ position: [18, 16, 24], fov: 42, near: 0.1, far: 600 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      aria-label={ariaLabel}
      onCreated={({ gl }) => {
        const canvas = gl.domElement;
        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', ariaLabel);
        canvas.addEventListener('webglcontextlost', (event) => {
          event.preventDefault();
          onContextLost();
        }, { once: true });
      }}
      onPointerMissed={() => setHoveredPid(null)}
    >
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
