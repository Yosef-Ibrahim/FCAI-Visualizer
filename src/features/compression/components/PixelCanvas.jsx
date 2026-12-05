// @ts-check

import { useEffect, useRef } from 'react';
import { drawError, drawGrayscale } from '../utils/canvas.js';

/**
 * Draws a grayscale image or an absolute-error image into a canvas at one
 * device pixel per sample. CSS scales it up with `image-rendering: pixelated`.
 *
 * @param {object} props
 * @param {number} props.width
 * @param {number} props.height
 * @param {ArrayLike<number>} props.data
 * @param {'grayscale'|'error'} [props.kind]
 * @param {number} [props.maxError]
 * @param {string} props.label
 */
export default function PixelCanvas({ width, height, data, kind = 'grayscale', maxError = 0, label }) {
  const canvasRef = useRef(/** @type {HTMLCanvasElement|null} */ (null));

  useEffect(() => {
    const context = canvasRef.current?.getContext('2d');
    if (!context) return;
    if (kind === 'error') {
      drawError(context, { width, height, error: data, maxError });
    } else {
      drawGrayscale(context, { width, height, data });
    }
  }, [width, height, data, kind, maxError]);

  return (
    <canvas
      ref={canvasRef}
      className="cx-dct__canvas"
      width={width}
      height={height}
      role="img"
      aria-label={label}
    />
  );
}
