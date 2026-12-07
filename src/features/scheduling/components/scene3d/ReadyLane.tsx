// @ts-check

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import Label from './Label';
import type { ScenePalette } from './sceneTheme';
import { CUBE_SIZE, QUEUE_GAP } from '../../utils/toSceneModel';
import type { SceneModel } from '../../utils/toSceneModel';

export interface ReadyLaneProps {
  model: SceneModel;
  palette: ScenePalette;
  selectedPid: string | null;
  hoveredPid: string | null;
  onHover: (pid: string | null) => void;
  onSelect: (pid: string) => void;
}

/**
 * Small waiting cubes in dispatch order in front of the CPU pad.
 */
export default function ReadyLane({
  model,
  palette,
  selectedPid,
  hoveredPid,
  onHover,
  onSelect,
}: ReadyLaneProps) {
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const { invalidate } = useThree();

  const geometry = useMemo(() => new THREE.BoxGeometry(CUBE_SIZE, CUBE_SIZE, CUBE_SIZE), []);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.05 }),
    [],
  );

  useEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);

  const queue = model.queue;
  const frontZ = (model.lanes[0]?.z ?? 0) + QUEUE_GAP;

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const highlight = new THREE.Color(palette.accent);

    queue.forEach((cube, index) => {
      dummy.position.set(cube.x, CUBE_SIZE / 2 + 0.02, cube.z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);

      color.set(cube.color);
      if (cube.pid === selectedPid || cube.pid === hoveredPid) color.lerp(highlight, 0.4);
      mesh.setColorAt(index, color);
    });

    mesh.count = queue.length;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    invalidate();
  }, [queue, selectedPid, hoveredPid, palette, invalidate]);

  return (
    <group>
      <mesh position={[model.time + 2.2, 0.005, frontZ]}>
        <boxGeometry args={[Math.max(queue.length * 1.15 + 2, 4), 0.02, 1.5]} />
        <meshStandardMaterial color={palette.laneAlt} roughness={1} />
      </mesh>

      <instancedMesh
        ref={meshRef}
        args={[geometry, material, Math.max(1, queue.length)]}
        onClick={(event) => {
          event.stopPropagation();
          const index = event.instanceId;
          if (typeof index !== 'number') return;
          const cube = queue[index];
          if (cube) onSelect(cube.pid);
        }}
        onPointerMove={(event) => {
          event.stopPropagation();
          const index = event.instanceId;
          if (typeof index !== 'number') return;
          const cube = queue[index];
          onHover(cube ? cube.pid : null);
        }}
        onPointerOut={() => onHover(null)}
      />

      {queue.map((cube) => (
        <Label
          key={`queue-label-${cube.pid}-${cube.index}`}
          text={cube.pid}
          position={[cube.x, CUBE_SIZE + 0.28 + (cube.index % 2) * 0.5, cube.z]}
          pixels={13}
          color={palette.text}
          anchorX="center"
          anchorY="bottom"
        />
      ))}

      {queue.filter((cube) => cube.pid === selectedPid).map((cube) => (
        <mesh key={`queue-outline-${cube.pid}`} position={[cube.x, CUBE_SIZE / 2 + 0.02, cube.z]}>
          <boxGeometry args={[CUBE_SIZE + 0.12, CUBE_SIZE + 0.12, CUBE_SIZE + 0.12]} />
          <meshBasicMaterial color={palette.accent} wireframe />
        </mesh>
      ))}
    </group>
  );
}
