# Fractal Explorer

Interactive Mandelbrot and Julia set renderer. Every pixel of a 600×480
Canvas is computed in TypeScript with the escape-time algorithm — no WebGL,
no fractal library, and no runtime dependencies beyond React.

## How it works

For the Mandelbrot set, each pixel represents a complex number `c`. The
renderer repeatedly applies `z = z² + c` and counts how many iterations it
takes for `|z|²` to reach the escape radius (4). Points that never escape
within the iteration cap are in the set and drawn black; escaped points are
coloured by how quickly they escaped, which produces the gradient edge.

The Julia set uses the same iteration with a fixed `c` and a starting `z`
taken from each pixel, so changing `c` produces a completely different shape.

The math lives in [`src/fractal.ts`](src/fractal.ts) as pure functions
(escape iteration, pixel↔complex mapping, colour mapping) and is covered by
unit tests in [`src/fractal.test.ts`](src/fractal.test.ts). React only owns
the controls and paints the resulting `ImageData` to the canvas.

## Features

- Mandelbrot and Julia set renderers on a plain Canvas element
- Click to zoom in (×2.5, centred on the click), Shift+click to zoom out (×½)
- Reset button to return to the full view
- Iteration depth slider (20–300; more iterations = more edge detail,
  slower render)
- Numeric Julia parameter inputs (`c.real`, `c.imag`) that re-render live

## Run locally

```bash
npm ci
npm run dev
```

## Test and build

```bash
npm test        # Vitest unit tests for the fractal math
npm run build   # type-check (tsc) + production build into dist/
npm run preview # serve the production build locally
```

CI (`.github/workflows/ci.yml`) runs the tests and the build on every push
and pull request.

## Deployment

`.github/workflows/pages.yml` builds the site and deploys it to GitHub
Pages on every push to `main`. To enable it once: **Settings → Pages →
Build and deployment → Source: GitHub Actions**. The Vite `base` is set to
`./`, so the build also works under the project sub-path
(`https://<user>.github.io/fractal-explorer/`).

## Notes and limitations

- Rendering is CPU-bound: a full frame is 288,000 pixels, each iterated up
  to the cap on the main thread, so deep zooms and high iteration counts
  can take a noticeable moment. A Web Worker or WebGL shader would be the
  natural next step.
- There is no drag-to-pan or colour-palette picker; zooming is click-based
  and the palette is a single fixed hue cycle.
- Everything runs client-side. The app makes no network requests and
  stores nothing.

## License

MIT — see [LICENSE](LICENSE).
