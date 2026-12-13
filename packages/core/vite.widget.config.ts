import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    emptyOutDir: false,
    lib: {
      entry: 'src/auto.ts',
      fileName: () => 'widget.js',
      formats: ['iife'],
      name: 'Context7WidgetLoader'
    },
    minify: 'terser',
    sourcemap: false,
    target: 'es2020',
    terserOptions: {
      compress: { passes: 3, pure_getters: true, toplevel: true },
      // Hosts without a UTF-8 charset must decode Markdown placeholders consistently.
      format: { ascii_only: true, comments: false },
      // Only the custom element's private members use this prefix. Keep public APIs and wire keys intact.
      mangle: { toplevel: true, properties: { regex: /^_[a-z]/ } }
    }
  }
});
