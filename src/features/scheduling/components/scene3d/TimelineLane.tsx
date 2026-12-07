// @ts-check

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import Label from './Label';
import type { ScenePalette } from './sceneTheme';
import { LANE_PITCH, SLICE_DEPTH } from '../../utils/toSceneModel';
import type { SceneModel } from '../../utils/toSceneModel';

export interface TimelineLaneProps {
  model: SceneModel;
  totalSpan: number;
  palette: ScenePalette;
  selectedPid: string | null;
  hoveredPid: string | null;
  onHover: (pid: string | null) => void;
  onSelect: (pid: string) => void;
}

/**
 * The 3D Gantt: a floor ruler along X, one strip per queue lane along Z and an
 * instanced block per executed slice. Block length is its duration, height is
 * the remaining burst at the slice start.
 */
export default function TimelineLane({
  model,
  totalSpan,
  palette,
  selectedPid,
  hoveredPid,
  onHover,
  onSelect,
}: TimelineLaneProps) {
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const { invalidate } = useThree();

  const geometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.08 }),
    [],
  );

  useEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);

  const slices = model.slices;
  const span = Math.max(model.totalEnd, totalSpan, 4);
  const centerX = span / 2;
  const floorWidth = Math.max(span + 6, 12);
  const floorDepth = Math.max(model.laneCount * LANE_PITCH + 6, 5);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const highlight = new THREE.Color(palette.accent);

    slices.forEach((slice, index) => {
      dummy.position.set(slice.x + slice.width / 2, slice.height / 2, slice.z);
      dummy.scale.set(Math.max(slice.width, 0.08), slice.height, SLICE_DEPTH);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);

      color.set(slice.color);
      if (!slice.idle && (slice.pid === selectedPid || slice.pid === hoveredPid)) {
        color.lerp(highlight, 0.35);
      }
      mesh.setColorAt(index, color);
    });

    mesh.count = slices.length;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    invalidate();
  }, [slices, selectedPid, hoveredPid, palette, invalidate]);

  const tickStep = Math.max(1, Math.ceil(span / 7));
  const ticks = [];
  for (let t = 0; t <= span; t += tickStep) ticks.push(t);
  if (ticks[ticks.length - 1] !== span) ticks.push(span);

  const frontZ = (model.lanes[0]?.z ?? 0) + 1.6;

  const labelled = useMemo(() => {
    const ids = new Set<string>();
    const firstByPid = new Set<string>();
    const allowAll = slices.length <= 24;
    for (const slice of slices) {
      if (slice.idle) continue;
      const mustLabel = allowAll
        || !firstByPid.has(slice.pid)
        || slice.pid === selectedPid
        || slice.pid === hoveredPid;
      if (mustLabel) {
        ids.add(slice.id);
        firstByPid.add(slice.pid);
      }
    }
    return ids;
  }, [slices, selectedPid, hoveredPid]);

  const selectedSlices = slices.filter(
    (slice) => !slice.idle && slice.pid === selectedPid,
  );

  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[centerX, -0.02, 0]}>
        <planeGeometry args={[floorWidth, floorDepth]} />
        <meshStandardMaterial color={palette.floor} roughness={0.95} metalness={0} />
      </mesh>

      {/* Lane strips */}
      {model.lanes.map((lane, index) => (
        <group key={`lane-${lane.level}`}>
          <mesh position={[centerX, 0, lane.z]}>
            <boxGeometry args={[Math.max(span + 2, 6), 0.04, 1.7]} />
            <meshStandardMaterial color={index % 2 === 0 ? palette.lane : palette.laneAlt} roughness={1} />
          </mesh>
          <Label
            text={lane.label}
            position={[0.2 + Math.min(index, 3) * Math.max(4, span * 0.2), 1.4, lane.z]}
            pixels={13}
            color={palette.text}
            anchorX="left"
            anchorY="middle"
          />
        </group>
      ))}

      {/* Time ruler */}
      <Line
        points={[[0, 0.06, frontZ], [span, 0.06, frontZ]]}
        color={palette.grid}
        lineWidth={1}
      />
      {ticks.map((tick) => (
        <group key={`tick-${tick}`}>
          <Line
            points={[[tick, 0.06, frontZ - 0.2], [tick, 0.06, frontZ + 0.2]]}
            color={palette.grid}
            lineWidth={1}
          />
          <Label
            text={`t=${tick}`}
            position={[tick, 0.12, frontZ + 0.62]}
            pixels={12}
            color={palette.text}
            anchorX="center"
            anchorY="middle"
          />
        </group>
      ))}

      {/* Executed slices */}
      <instancedMesh
        ref={meshRef}
        args={[geometry, material, Math.max(1, slices.length)]}
        onClick={(event) => {
          event.stopPropagation();
          const index = event.instanceId;
          if (typeof index !== 'number') return;
          const slice = slices[index];
          if (slice && !slice.idle) onSelect(slice.pid);
        }}
        onPointerMove={(event) => {
          event.stopPropagation();
          const index = event.instanceId;
          if (typeof index !== 'number') return;
          const slice = slices[index];
          onHover(slice && !slice.idle ? slice.pid : null);
        }}
        onPointerOut={() => onHover(null)}
      />

      {selectedSlices.map((slice) => (
        <mesh
          key={`outline-${slice.id}`}
          position={[slice.x + slice.width / 2, slice.height / 2, slice.z]}
        >
          <boxGeometry args={[slice.width + 0.1, slice.height + 0.1, SLICE_DEPTH + 0.1]} />
          <meshBasicMaterial color={palette.accent} wireframe />
        </mesh>
      ))}

      {slices.map((slice, index) => (labelled.has(slice.id) ? (
        <Label
          key={`label-${slice.id}`}
          text={slice.pid}
          position={[slice.x + slice.width / 2, slice.height + 0.28 + (index % 2) * 0.55, slice.z]}
          pixels={14}
          color={palette.text}
          anchorX="center"
          anchorY="bottom"
        />
      ) : null))}
    </group>
  );
}
