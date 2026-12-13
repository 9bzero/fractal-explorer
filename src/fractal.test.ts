import { describe, expect, it } from 'vitest';
import {
  clickToCenter,
  colorForIteration,
  juliaIterations,
  mandelbrotIterations,
  pixelToComplex,
} from './fractal';

describe('mandelbrotIterations', () => {
  it('never escapes at the origin', () => {
    expect(mandelbrotIterations(0, 0, 100)).toBe(100);
  });

  it('escapes immediately far outside the set', () => {
    expect(mandelbrotIterations(2, 0, 100)).toBe(0);
    expect(mandelbrotIterations(-2.5, 1.5, 100)).toBe(0);
  });

  it('escapes after one step at c = 1', () => {
    // z starts at 1, next z = 1² + 1 = 2, and |2|² is not < 4.
    expect(mandelbrotIterations(1, 0, 100)).toBe(1);
  });

  it('respects the iteration cap inside the set', () => {
    expect(mandelbrotIterations(-0.5, 0, 20)).toBe(20);
  });
});

describe('juliaIterations', () => {
  it('never escapes at the origin when c = 0', () => {
    expect(juliaIterations(0, 0, { r: 0, i: 0 }, 100)).toBe(100);
  });

  it('converges toward 0 inside the unit circle when c = 0', () => {
    expect(juliaIterations(0.5, 0, { r: 0, i: 0 }, 100)).toBe(100);
  });

  it('escapes immediately outside the escape radius', () => {
    expect(juliaIterations(2, 0, { r: -0.7, i: 0.27 }, 100)).toBe(0);
  });
});

describe('pixelToComplex / clickToCenter', () => {
  it('maps the centre pixel to the view centre at the origin', () => {
    expect(pixelToComplex(300, 240, 600, 480, 1, { x: 0, y: 0 })).toEqual({ x: 0, y: 0 });
  });

  it('halves the complex offset when zoom doubles', () => {
    const zoomedOut = pixelToComplex(360, 240, 600, 480, 1, { x: 0, y: 0 });
    const zoomedIn = pixelToComplex(360, 240, 600, 480, 2, { x: 0, y: 0 });
    expect(zoomedIn.x).toBeCloseTo(zoomedOut.x / 2);
  });

  it('clicking the centre keeps the centre unchanged', () => {
    const center = { x: -0.5, y: 0.25 };
    expect(clickToCenter(300, 240, 600, 480, 4, center)).toEqual(center);
  });

  it('clicking right of centre moves the centre right', () => {
    const next = clickToCenter(420, 240, 600, 480, 1, { x: 0, y: 0 });
    expect(next.x).toBeGreaterThan(0);
    expect(next.y).toBe(0);
  });
});

describe('colorForIteration', () => {
  it('colours points inside the set black', () => {
    expect(colorForIteration(100, 100)).toEqual([0, 0, 0]);
  });

  it('returns in-range RGB channels for escaped points', () => {
    for (const iter of [0, 1, 25, 50, 99]) {
      const [r, g, b] = colorForIteration(iter, 100);
      for (const channel of [r, g, b]) {
        expect(channel).toBeGreaterThanOrEqual(0);
        expect(channel).toBeLessThanOrEqual(255);
      }
    }
  });
});
