import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// base: './' — sayt istalgan manzilda (GitHub Pages, o‘z serveringiz) ishlaydi.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { target: 'es2022' },
});
