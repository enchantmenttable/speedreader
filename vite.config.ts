import { defineConfig } from 'vite';
import { resolve } from 'path';
import react from '@vitejs/plugin-react';
import { crx } from '@crxjs/vite-plugin';
import { build } from 'vite';
import manifest from './manifest.json';

// Custom plugin to build content script as IIFE for programmatic injection
function contentScriptPlugin() {
  return {
    name: 'content-script-builder',
    async writeBundle() {
      await build({
        configFile: false,
        build: {
          emptyOutDir: false,
          outDir: 'dist',
          lib: {
            entry: resolve(__dirname, 'src/content/index.tsx'),
            name: 'WarpReaderContent',
            formats: ['iife'],
            fileName: () => 'content.js',
          },
          rollupOptions: {
            external: [],
          },
        },
        plugins: [react()],
        define: {
          'process.env.NODE_ENV': JSON.stringify('production'),
        },
      });
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    crx({ manifest }),
    contentScriptPlugin(),
  ],
});
