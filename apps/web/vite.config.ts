import { fileURLToPath, URL } from 'node:url'
import Components from 'unplugin-vue-components/vite'
import { defineConfig } from 'vite'
import ESLint from 'vite-plugin-eslint2'
import tailwindcss from '@tailwindcss/vite'
import Vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    Vue(),
    ESLint(),
    tailwindcss(),
    Components({
      dirs: [fileURLToPath(new URL('../../packages/primevue-volt/src/volt', import.meta.url))],
      dts: true,
    }),
  ],

  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
    extensions: [
      '.js',
      '.json',
      '.jsx',
      '.mjs',
      '.ts',
      '.tsx',
      '.vue',
    ]
  },

  define: {
    'process.env': {},
    'Bun.env': {}
  },

  server: {
    host: '0.0.0.0',
    port: 8080,
    strictPort: false,
    watch: {
      usePolling: true
    }
  }
})
