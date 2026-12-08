// @ts-check

import { useEffect, useMemo, useRef } from 'react';
import type { ComponentRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

export const CAMERA_FOV = 42;
const CAMERA_DIRECTION = [0.3, 0.42, 1];
const DIRECTION_LENGTH = Math.hypot(...CAMERA_DIRECTION);
const DIRECTION = CAMERA_DIRECTION.map((value) => value / DIRECTION_LENGTH);

export interface CameraRigProps {
  centerX: number;
  halfSpanX: number;
  halfDepth: number;
  halfHeight: number;
  followX: number;
  followTime: boolean;
  resetToken: number;
  frameKey: string;
  reducedMotion: boolean;
}

/**
 * Fixed isometric framing with damped orbit, clamped zoom, keyboard access
 * and auto-follow of the time marker. Follow glides are skipped when the user
 * prefers reduced motion.
 */
export default function CameraRig({
  centerX,
  halfSpanX,
  halfDepth,
  halfHeight,
  followX,
  followTime,
  resetToken,
  frameKey,
  reducedMotion,
}: CameraRigProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls> | null>(null);
  const { camera, gl, invalidate, size } = useThree();

  const framing = useMemo(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const verticalFov = (CAMERA_FOV * Math.PI) / 180;
    const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * aspect);
    const tanV = Math.tan(verticalFov / 2);
    const tanH = Math.tan(horizontalFov / 2);

    // Camera basis: the rig looks from `center + DIRECTION * distance` toward
    // the content box centre, so every corner must sit inside both FOVs.
    const forward = DIRECTION.map((value) => -value);
    const rightRaw = [-forward[2], 0, forward[0]];
    const rightLength = Math.hypot(...rightRaw);
    const right = rightRaw.map((value) => value / rightLength);
    const up = [
      right[1] * forward[2] - right[2] * forward[1],
      right[2] * forward[0] - right[0] * forward[2],
      right[0] * forward[1] - right[1] * forward[0],
    ];

    let distance = 10;
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const q = [sx * halfSpanX, sy * halfHeight, sz * halfDepth];
          const depthOffset = q[0] * forward[0] + q[1] * forward[1] + q[2] * forward[2];
          const x = Math.abs(q[0] * right[0] + q[1] * right[1] + q[2] * right[2]);
          const y = Math.abs(q[0] * up[0] + q[1] * up[1] + q[2] * up[2]);
          distance = Math.max(distance, x / tanH - depthOffset, y / tanV - depthOffset);
        }
      }
    }
    distance *= 1.06;

    const xAxisProjection = Math.abs(right[0]);
    const visibleHalfSpan = (distance * tanH) / Math.max(xAxisProjection, 0.2);
    const fitsWholeSpan = visibleHalfSpan >= centerX + 2;
    const horizontalMargin = 4;
    const minFollowX = fitsWholeSpan ? centerX : visibleHalfSpan - horizontalMargin;
    const maxFollowX = fitsWholeSpan ? centerX : centerX * 2 - visibleHalfSpan + horizontalMargin;

    const position: [number, number, number] = [
      centerX + DIRECTION[0] * distance,
      halfHeight + DIRECTION[1] * distance,
      DIRECTION[2] * distance,
    ];
    const target: [number, number, number] = [centerX, halfHeight, 0];

    return {
      distance,
      minFollowX,
      maxFollowX,
      maxDistance: Math.max(60, distance * 2.4),
      position,
      target,
    };
  }, [centerX, halfSpanX, halfDepth, halfHeight, size.width, size.height]);

  useEffect(() => {
    camera.position.set(...framing.position);
    if (controlsRef.current) {
      controlsRef.current.target.set(...framing.target);
      controlsRef.current.update();
    }
    invalidate();
  }, [camera, framing, resetToken, frameKey, invalidate]);

  useEffect(() => {
    const canvas = gl.domElement;
    const controls = controlsRef.current;
    canvas.setAttribute('tabindex', '0');
    controls?.listenToKeyEvents(canvas);

    const releaseFocus = (event: KeyboardEvent) => {
      if (event.key === 'Escape') canvas.blur();
    };
    canvas.addEventListener('keydown', releaseFocus);

    return () => {
      canvas.removeEventListener('keydown', releaseFocus);
      controls?.stopListenToKeyEvents();
    };
  }, [gl]);

  useFrame(() => {
    const controls = controlsRef.current;
    if (!controls || !followTime) return;
    const targetX = framing.minFollowX <= framing.maxFollowX
      ? Math.min(framing.maxFollowX, Math.max(framing.minFollowX, followX))
      : centerX;
    const delta = targetX - controls.target.x;
    if (Math.abs(delta) < 0.002) return;
    const movement = reducedMotion ? delta : delta * 0.12;
    controls.target.x += movement;
    controls.object.position.x += movement;
    controls.update();
    invalidate();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping={!reducedMotion}
      dampingFactor={0.08}
      enablePan
      minDistance={5}
      maxDistance={framing.maxDistance}
      minPolarAngle={0.15}
      maxPolarAngle={Math.PI / 2.15}
    />
  );
}
