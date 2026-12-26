import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // API errors can contain bearer headers and document URLs.
  build: {
    rolldownOptions: {
      output: { minify: { compress: { dropConsole: true } } },
    },
  },
  resolve: {
    alias: {
      '@app': path.resolve(import.meta.dirname, './src/app'),
      '@features': path.resolve(import.meta.dirname, './src/features'),
      '@shared': path.resolve(import.meta.dirname, './src/shared'),
      '@services': path.resolve(import.meta.dirname, './src/services'),
      '@assets': path.resolve(import.meta.dirname, './src/assets'),
      '@styles': path.resolve(import.meta.dirname, './src/styles'),
      '@': path.resolve(import.meta.dirname, './src')
    },
  },
})
