/**
 * Pure fractal math, kept separate from React/Canvas so it can be unit-tested.
 *
 * Both sets iterate z = z² + c and count how many steps it takes for |z|²
 * to reach the escape radius (4):
 * - Mandelbrot: z and c both start at the pixel's complex coordinate.
 * - Julia: z starts at the pixel's coordinate, c is a fixed parameter.
 */

export type Complex = { x: number; y: number };

export function escapeIterations(
  zr: number,
  zi: number,
  cr: number,
  ci: number,
  maxIter: number,
): number {
  let iter = 0;
  while (zr * zr + zi * zi < 4 && iter < maxIter) {
    const tmp = zr * zr - zi * zi + cr;
    zi = 2 * zr * zi + ci;
    zr = tmp;
    iter++;
  }
  return iter;
}

export function mandelbrotIterations(x: number, y: number, maxIter: number): number {
  return escapeIterations(x, y, x, y, maxIter);
}

export function juliaIterations(
  x: number,
  y: number,
  c: { r: number; i: number },
  maxIter: number,
): number {
  return escapeIterations(x, y, c.r, c.i, maxIter);
}

/** Complex-plane units per pixel for a given canvas size and zoom level. */
export function viewScale(width: number, height: number, zoom: number): number {
  return 3.5 / (Math.min(width, height) * zoom);
}

/**
 * Map a canvas pixel to its complex coordinate.
 * Note the centre's y is subtracted (screen y grows downward), which is
 * why {@link clickToCenter} negates its y term.
 */
export function pixelToComplex(
  px: number,
  py: number,
  width: number,
  height: number,
  zoom: number,
  center: Complex,
): Complex {
  const scale = viewScale(width, height, zoom);
  return {
    x: (px - width / 2) * scale + center.x,
    y: (py - height / 2) * scale - center.y,
  };
}

/** New view centre after clicking at canvas-pixel offset (offsetX, offsetY). */
export function clickToCenter(
  offsetX: number,
  offsetY: number,
  width: number,
  height: number,
  zoom: number,
  center: Complex,
): Complex {
  const scale = viewScale(width, height, zoom);
  return {
    x: (offsetX - width / 2) * scale + center.x,
    y: -(offsetY - height / 2) * scale + center.y,
  };
}

/**
 * Colour for a pixel that escaped after `iter` steps.
 * Points that never escape (iter === maxIter) are black; escaped points
 * cycle through hues starting at 200° (blue) as iter approaches maxIter.
 */
export function colorForIteration(
  iter: number,
  maxIter: number,
): [number, number, number] {
  if (iter === maxIter) return [0, 0, 0];

  const h = ((iter / maxIter) * 360 + 200) % 360;
  const s = 0.8;
  const l = 0.5;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }

  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}
