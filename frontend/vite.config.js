import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from 'tailwindcss'
import autoprefixer from 'autoprefixer'

export default defineConfig({
  plugins: [react()],
  css: {
    postcss: {
      plugins: [tailwindcss(), autoprefixer()],
    },
  },
  server: {
    // Redirige las llamadas /api al backend (carpeta backend/, puerto 4000)
    proxy: {
      '/api': 'http://localhost:4000',
      // Imágenes subidas desde el panel, servidas por el backend
      '/uploads': 'http://localhost:4000',
    },
  },
})
