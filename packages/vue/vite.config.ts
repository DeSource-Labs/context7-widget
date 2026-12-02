import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

export default defineConfig({
  build: {
    lib: {
      entry: { index: 'src/index.ts', lazy: 'src/lazy.ts', runtime: 'src/runtime.ts' },
      fileName: (_format, entryName) => `${entryName}.js`,
      formats: ['es']
    },
    rollupOptions: {
      external: ['@desource/context7-widget/kit', 'vue']
    },
    minify: 'terser',
    sourcemap: false,
    target: 'es2020'
  },
  plugins: [
    vue(),
    dts({
      bundleTypes: true,
      entryRoot: 'src',
      include: ['src'],
      outDirs: 'dist',
      pathsToAliases: false,
      tsconfigPath: 'tsconfig.json'
    })
  ]
});
