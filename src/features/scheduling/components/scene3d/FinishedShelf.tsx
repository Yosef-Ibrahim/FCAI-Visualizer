// @ts-check

import Label from './Label';
import { CUBE_SIZE } from '../../utils/toSceneModel';
import type { SceneModel } from '../../utils/toSceneModel';
import type { ScenePalette } from './sceneTheme';

export interface FinishedShelfProps {
  model: SceneModel;
  palette: ScenePalette;
  selectedPid: string | null;
  hoveredPid: string | null;
  onHover: (pid: string | null) => void;
  onSelect: (pid: string) => void;
}

/**
 * Completed processes stacked on a shelf past the end of the timeline. Hover
 * or selection reveals turnaround and waiting time.
 */
export default function FinishedShelf({
  model,
  palette,
  selectedPid,
  hoveredPid,
  onHover,
  onSelect,
}: FinishedShelfProps) {
  const finished = model.finished;
  if (finished.length === 0) return null;

  const shelfX = finished[0].x;
  const topY = finished[finished.length - 1].y;
  const focusPid = hoveredPid ?? selectedPid;
  const info = focusPid ? finished.find((cube) => cube.pid === focusPid) ?? null : null;

  return (
    <group>
      <mesh position={[shelfX, 0.05, 0]}>
        <boxGeometry args={[1.8, 0.1, 2.4]} />
        <meshStandardMaterial color={palette.shelf} roughness={0.9} />
      </mesh>

      {finished.map((cube) => {
        const isSelected = cube.pid === selectedPid;
        return (
          <mesh
            key={`finished-${cube.pid}`}
            position={[cube.x, cube.y, cube.z]}
            onClick={(event) => {
              event.stopPropagation();
              onSelect(cube.pid);
            }}
            onPointerMove={(event) => {
              event.stopPropagation();
              onHover(cube.pid);
            }}
            onPointerOut={() => onHover(null)}
          >
            <boxGeometry args={[CUBE_SIZE, CUBE_SIZE, CUBE_SIZE]} />
            <meshStandardMaterial
              color={cube.color}
              emissive={isSelected ? palette.accent : '#000000'}
              emissiveIntensity={isSelected ? 0.4 : 0}
              roughness={0.5}
            />
          </mesh>
        );
      })}

      {info && (
        <Label
          text={`${info.pid} · TAT ${info.turnaround ?? '—'} · WT ${info.waiting ?? '—'}`}
          position={[shelfX - 1.2, topY + 1.5, 0]}
          pixels={13}
          color={palette.text}
          anchorX="center"
          anchorY="bottom"
        />
      )}
    </group>
  );
}
