import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // Saat dev, /api dan /health diteruskan ke backend agar cookie sesi Better Auth
  // tetap first-party (tanpa masalah CORS/SameSite).
  const target = env.VITE_DEV_PROXY_TARGET || 'http://localhost:3000'
  return {
    plugins: [react(), tailwindcss()],
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/, priority: 20 },
              { name: 'vendor-motion', test: /node_modules[\\/](motion|framer-motion)[\\/]/, priority: 15 },
            ],
          },
        },
      },
    },
    server: {
      proxy: {
        '/api': { target, changeOrigin: false },
        '/health': { target, changeOrigin: false },
      },
    },
  }
})
