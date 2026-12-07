// @ts-check

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * PID / axis labels as canvas sprites. Drawing into a local canvas keeps the
 * 3D chunk free of remote font downloads (drei's Text would fetch one) and
 * costs one small texture per label.
 *
 * Sprites keep a fixed on-screen height (`pixels`) by rescaling against the
 * camera distance every frame, so framing the whole timeline never turns the
 * labels into unreadable specks on a phone.
 *
 * @param {{
 *   text: string,
 *   position: [number, number, number],
 *   pixels?: number,
 *   minSize?: number,
 *   maxSize?: number,
 *   color: string,
 *   anchorX?: 'left'|'center'|'right',
 *   anchorY?: 'top'|'middle'|'bottom',
 * }} props
 */

const FONT_SIZE = 48;
const PADDING = 10;

/** @param {string} text @param {string} color */
function createTexture(text, color) {
  const measure = document.createElement('canvas').getContext('2d');
  const font = `700 ${FONT_SIZE}px system-ui, "Segoe UI", sans-serif`;
  if (measure) measure.font = font;
  const width = Math.ceil((measure?.measureText(text).width ?? FONT_SIZE * text.length * 0.6)) + PADDING * 2;
  const height = FONT_SIZE + PADDING * 2;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, width / 2, height / 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export default function Label({
  text,
  position,
  pixels = 13,
  minSize = 0.16,
  maxSize = 1.8,
  color,
  anchorX = 'center',
  anchorY = 'bottom',
}) {
  const texture = useMemo(() => createTexture(text, color), [text, color]);
  const spriteRef = useRef(/** @type {THREE.Sprite|null} */ (null));
  const worldPosition = useMemo(() => new THREE.Vector3(), []);
  const { camera, size } = useThree();

  useEffect(() => () => {
    texture.dispose();
  }, [texture]);

  const image = /** @type {HTMLCanvasElement} */ (texture.image);
  const ratio = image.width / image.height;
  // The canvas carries vertical padding; scale so `pixels` is the glyph height.
  const glyphScale = image.height / FONT_SIZE;
  const [x, y, z] = position;

  const anchorXOffset = anchorX === 'right' ? -1 : anchorX === 'left' ? 1 : 0;
  const anchorYOffset = anchorY === 'bottom' ? 1 : anchorY === 'top' ? -1 : 0;

  useFrame(() => {
    const sprite = spriteRef.current;
    if (!sprite) return;
    sprite.getWorldPosition(worldPosition);
    const distance = camera.position.distanceTo(worldPosition);
    const visibleHeight = 2 * distance * Math.tan((((camera as { fov?: number }).fov ?? 50) * Math.PI) / 360);
    const height = THREE.MathUtils.clamp(
      (visibleHeight / Math.max(size.height, 1)) * pixels * glyphScale,
      minSize,
      maxSize,
    );
    const width = height * ratio;
    sprite.scale.set(width, height, 1);
    sprite.position.set(
      x + anchorXOffset * width / 2,
      y + anchorYOffset * height / 2,
      z,
    );
  });

  return (
    <sprite ref={spriteRef} position={[x, y, z]} renderOrder={10}>
      <spriteMaterial map={texture} transparent depthWrite={false} depthTest={false} toneMapped={false} />
    </sprite>
  );
}
