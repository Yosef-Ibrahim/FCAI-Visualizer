// @ts-check

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

export const CAMERA_FOV = 42;
const CAMERA_DIRECTION = [0.6, 0.72, 1.05];

/**
 * Fixed isometric framing with damped orbit, clamped zoom, keyboard access
 * and auto-follow of the time marker. Follow glides are skipped when the user
 * prefers reduced motion.
 *
 * @param {{
 *   centerX: number,
 *   distance: number,
 *   followX: number,
 *   followTime: boolean,
 *   resetToken: number,
 *   frameKey: string,
 *   reducedMotion: boolean,
 * }} props
 */
export default function CameraRig({
  centerX,
  distance,
  followX,
  followTime,
  resetToken,
  frameKey,
  reducedMotion,
}) {
  const controlsRef = useRef(/** @type {any} */ (null));
  const { camera, gl, invalidate, size } = useThree();

  const framing = useMemo(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const zoom = Math.min(1.1, Math.max(0.8, aspect / 2));
    const radius = Math.max(14, distance / zoom);
    const cameraDistance = radius * Math.hypot(...CAMERA_DIRECTION);
    const horizontalHalfWidth = cameraDistance * Math.tan((CAMERA_FOV * Math.PI) / 360) * aspect;
    const xAxisProjection = CAMERA_DIRECTION[2]
      / Math.hypot(CAMERA_DIRECTION[0], CAMERA_DIRECTION[2]);
    const visibleHalfSpan = horizontalHalfWidth / xAxisProjection;
    const horizontalMargin = 4;
    const minFollowX = centerX * 2 + 3 + horizontalMargin - visibleHalfSpan;
    const maxFollowX = -5 - horizontalMargin + visibleHalfSpan;
    return {
      radius,
      minFollowX,
      maxFollowX,
      position: [
        centerX + radius * CAMERA_DIRECTION[0],
        radius * CAMERA_DIRECTION[1],
        radius * CAMERA_DIRECTION[2],
      ],
      target: [centerX, 0, 0],
    };
  }, [centerX, distance, size.width, size.height]);

  useEffect(() => {
    camera.position.set(.../** @type {[number, number, number]} */ (framing.position));
    if (controlsRef.current) {
      controlsRef.current.target.set(.../** @type {[number, number, number]} */ (framing.target));
      controlsRef.current.update();
    }
    invalidate();
  }, [camera, framing, resetToken, frameKey, invalidate]);

  useEffect(() => {
    const canvas = gl.domElement;
    const controls = controlsRef.current;
    canvas.setAttribute('tabindex', '0');
    controls?.listenToKeyEvents(canvas);

    const releaseFocus = (/** @type {KeyboardEvent} */ event) => {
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
      maxDistance={Math.max(40, distance * 3, framing.radius * 1.5)}
      minPolarAngle={0.15}
      maxPolarAngle={Math.PI / 2.15}
    />
  );
}
