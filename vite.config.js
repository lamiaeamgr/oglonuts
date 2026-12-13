import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // GitHub Pages project site needs a subpath (e.g. /oglonuts/); local/dev stays /
  base: process.env.VITE_BASE || '/',
})
