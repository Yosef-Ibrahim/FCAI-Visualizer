// @ts-check

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

/**
 * PID / axis labels as canvas sprites. Drawing into a local canvas keeps the
 * 3D chunk free of remote font downloads (drei's Text would fetch one) and
 * costs one small texture per label.
 *
 * @param {{
 *   text: string,
 *   position: [number, number, number],
 *   size?: number,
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
  size = 0.34,
  color,
  anchorX = 'center',
  anchorY = 'bottom',
}) {
  const texture = useMemo(() => createTexture(text, color), [text, color]);

  useEffect(() => () => {
    texture.dispose();
  }, [texture]);

  const image = /** @type {HTMLCanvasElement} */ (texture.image);
  const height = size * 2;
  const width = height * (image.width / image.height);
  const [x, y, z] = position;

  const centerX = anchorX === 'right' ? x - width / 2 : anchorX === 'left' ? x + width / 2 : x;
  const centerY = anchorY === 'bottom' ? y + height / 2 : anchorY === 'top' ? y - height / 2 : y;

  return (
    <sprite position={[centerX, centerY, z]} scale={[width, height, 1]}>
      <spriteMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </sprite>
  );
}
