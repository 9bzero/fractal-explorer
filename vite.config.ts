import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base so the build works both locally and under a GitHub Pages
// project path (https://<user>.github.io/fractal-explorer/).
export default defineConfig({
  base: './',
  plugins: [react()],
});
