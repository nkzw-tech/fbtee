import fbtee from '@nkzw/vite-plugin-fbtee';
import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    fbtee(),
    babel({
      presets: [reactCompilerPreset()],
    }),
    react(),
  ],
  resolve: { dedupe: ['react', 'react-dom'] },
});
