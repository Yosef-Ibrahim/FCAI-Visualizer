// @ts-check

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type * as THREE from 'three';
import type { SceneModel } from '../../utils/toSceneModel';
import Label from './Label';
import type { ScenePalette } from './sceneTheme';

export interface CpuPadProps {
  model: SceneModel;
  palette: ScenePalette;
  reducedMotion: boolean;
  frameKey: string;
}

/**
 * Raised platform at the current time marker. The running process sits on it
 * and glides in on a context switch; reduced motion snaps instead.
 */
export default function CpuPad({ model, palette, reducedMotion, frameKey }: CpuPadProps) {
  const blockRef = useRef<THREE.Mesh | null>(null);
  const { invalidate } = useThree();
  const running = model.running;
  const padZ = running ? running.z : (model.lanes[0]?.z ?? 0);

  const motion = useRef({
    x: model.time,
    z: running ? running.z : padZ,
    height: running ? running.height : 0.35,
  });

  useEffect(() => {
    motion.current = {
      x: model.time,
      z: running ? running.z : padZ,
      height: running ? running.height : 0.35,
    };
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reframe on algorithm switch only
  }, [frameKey, invalidate]);

  useFrame((_, delta) => {
    const mesh = blockRef.current;
    if (!mesh || !running) return;
    const lerp = reducedMotion ? 1 : Math.min(1, delta * 7);
    const next = motion.current;
    next.x += (running.x - next.x) * lerp;
    next.z += (running.z - next.z) * lerp;
    next.height += (running.height - next.height) * lerp;

    mesh.position.set(next.x, 0.34 + next.height / 2, next.z);
    mesh.scale.set(1.15, Math.max(next.height, 0.1), 1.15);

    if (
      Math.abs(running.x - next.x) > 0.01
      || Math.abs(running.z - next.z) > 0.01
      || Math.abs(running.height - next.height) > 0.01
    ) {
      invalidate();
    }
  });

  return (
    <group>
      <mesh position={[model.time, 0.16, padZ]}>
        <boxGeometry args={[1.7, 0.32, 1.7]} />
        <meshStandardMaterial
          color={running ? palette.accent : palette.pad}
          emissive={running ? palette.accent : '#000000'}
          emissiveIntensity={running ? 0.35 : 0}
          roughness={0.6}
        />
      </mesh>

      <mesh ref={blockRef} visible={Boolean(running)}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color={running ? running.color : palette.pad}
          emissive={running ? running.color : '#000000'}
          emissiveIntensity={running ? 0.45 : 0}
          roughness={0.45}
        />
      </mesh>

      {running && (
        <Label
          text={running.pid}
          position={[model.time, 0.34 + running.height + 0.35, running.z]}
          pixels={15}
          color={palette.text}
          anchorX="center"
          anchorY="bottom"
        />
      )}
    </group>
  );
}
