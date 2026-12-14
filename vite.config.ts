import { defineConfig } from 'vite';
import glsl from 'vite-plugin-glsl';

export default defineConfig({
  // Relative base so the build works on GitHub Pages under /<repo-name>/.
  base: './',
  root: 'src/',
  build: {
    target: 'es2022',
    sourcemap: true,
    // Three.js alone is ~550 kB minified; that is expected for a 3D app.
    chunkSizeWarningLimit: 800,
  },
  plugins: [
    glsl()
  ]
});
