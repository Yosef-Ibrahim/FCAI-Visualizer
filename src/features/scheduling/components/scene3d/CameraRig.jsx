// @ts-check

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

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
  const { camera, gl, invalidate } = useThree();

  const framing = useMemo(() => {
    const radius = Math.max(14, distance);
    return {
      position: [centerX + radius * 0.6, radius * 0.72, radius * 1.05],
      target: [centerX, 0, 0],
    };
  }, [centerX, distance]);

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
    const delta = followX - controls.target.x;
    if (Math.abs(delta) < 0.002) return;
    controls.target.x += reducedMotion ? delta : delta * 0.12;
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
      maxDistance={Math.max(40, distance * 3)}
      minPolarAngle={0.15}
      maxPolarAngle={Math.PI / 2.15}
    />
  );
}
