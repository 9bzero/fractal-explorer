import { useCallback, useEffect, useRef, useState } from 'react';
import {
  clickToCenter,
  colorForIteration,
  juliaIterations,
  mandelbrotIterations,
  pixelToComplex,
  type Complex,
} from './fractal';

type FractalType = 'mandelbrot' | 'julia';

const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 480;

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [type, setType] = useState<FractalType>('mandelbrot');
  const [maxIter, setMaxIter] = useState(100);
  const [juliaC, setJuliaC] = useState({ r: -0.7, i: 0.27 });
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState<Complex>({ x: 0, y: 0 });

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width: W, height: H } = canvas;
    const data = ctx.createImageData(W, H);

    for (let py = 0; py < H; py++) {
      for (let px = 0; px < W; px++) {
        const { x, y } = pixelToComplex(px, py, W, H, zoom, center);
        const iter =
          type === 'julia'
            ? juliaIterations(x, y, juliaC, maxIter)
            : mandelbrotIterations(x, y, maxIter);
        const [r, g, b] = colorForIteration(iter, maxIter);
        const idx = (py * W + px) * 4;
        data.data[idx] = r;
        data.data[idx + 1] = g;
        data.data[idx + 2] = b;
        data.data[idx + 3] = 255;
      }
    }

    ctx.putImageData(data, 0, 0);
  }, [type, maxIter, juliaC, zoom, center]);

  useEffect(() => {
    draw();
  }, [draw]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const W = e.currentTarget.width;
    const H = e.currentTarget.height;
    // The canvas may be CSS-scaled down on narrow screens; convert the
    // click position back into canvas pixels before mapping it.
    const offsetX = (e.clientX - rect.left) * (W / rect.width);
    const offsetY = (e.clientY - rect.top) * (H / rect.height);

    if (e.shiftKey) {
      setZoom((z) => z / 2);
    } else {
      setCenter(clickToCenter(offsetX, offsetY, W, H, zoom, center));
      setZoom((z) => z * 2.5);
    }
  };

  const resetView = () => {
    setZoom(1);
    setCenter({ x: 0, y: 0 });
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1rem',
        padding: '1.5rem',
      }}
    >
      <h1 style={{ fontWeight: 800, fontSize: '1.5rem', color: '#f8fafc' }}>
        🌀 Fractal Explorer
      </h1>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        {(['mandelbrot', 'julia'] as const).map((t) => (
          <button
            key={t}
            onClick={() => {
              setType(t);
              resetView();
            }}
            style={{
              padding: '0.3rem 1rem',
              background: type === t ? '#6366f1' : '#1e293b',
              color: type === t ? '#fff' : '#94a3b8',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.82rem',
              textTransform: 'capitalize',
            }}
          >
            {t}
          </button>
        ))}
        <button
          onClick={resetView}
          style={{
            padding: '0.3rem 0.8rem',
            background: '#1e293b',
            color: '#94a3b8',
            border: '1px solid #334155',
            borderRadius: 6,
            cursor: 'pointer',
            fontSize: '0.82rem',
          }}
        >
          Reset
        </button>
      </div>

      {type === 'julia' && (
        <div
          style={{
            display: 'flex',
            gap: '1rem',
            alignItems: 'center',
            fontSize: '0.82rem',
            color: '#94a3b8',
            flexWrap: 'wrap',
            justifyContent: 'center',
          }}
        >
          <label>
            C.real:{' '}
            <input
              type="number"
              step="0.01"
              value={juliaC.r}
              onChange={(e) => setJuliaC((j) => ({ ...j, r: +e.target.value }))}
              style={{
                width: 70,
                background: '#111827',
                border: '1px solid #334155',
                borderRadius: 4,
                padding: '0.2rem 0.4rem',
                color: '#e2e8f0',
                outline: 'none',
              }}
            />
          </label>
          <label>
            C.imag:{' '}
            <input
              type="number"
              step="0.01"
              value={juliaC.i}
              onChange={(e) => setJuliaC((j) => ({ ...j, i: +e.target.value }))}
              style={{
                width: 70,
                background: '#111827',
                border: '1px solid #334155',
                borderRadius: 4,
                padding: '0.2rem 0.4rem',
                color: '#e2e8f0',
                outline: 'none',
              }}
            />
          </label>
        </div>
      )}

      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', fontSize: '0.82rem', color: '#94a3b8' }}>
        <label>
          Iterations:{' '}
          <input
            type="range"
            min="20"
            max="300"
            value={maxIter}
            onChange={(e) => setMaxIter(+e.target.value)}
            style={{ accentColor: '#6366f1' }}
          />{' '}
          {maxIter}
        </label>
      </div>

      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        onClick={handleClick}
        aria-label={`${type} set rendering. Click to zoom in, shift-click to zoom out.`}
        style={{
          borderRadius: 10,
          border: '1px solid #1e293b',
          cursor: 'crosshair',
          maxWidth: '100%',
        }}
      />
      <p style={{ color: '#475569', fontSize: '0.73rem' }}>
        Click to zoom in · Shift+click to zoom out
      </p>
    </div>
  );
}
