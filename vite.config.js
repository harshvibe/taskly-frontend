import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// In development every request to /api is forwarded to the Spring Boot server,
// so the browser sees one origin and no CORS configuration is needed.
export default defineConfig(({ mode }) => {
  // loadEnv reads the .env files (process.env alone does not), '' = include non-VITE_ keys too
  const env = loadEnv(mode, process.cwd(), '')
  const backend = (env.VITE_PROXY_TARGET || process.env.VITE_PROXY_TARGET || 'http://localhost:8080').replace(/\/+$/, '')
  console.log(`[vite] proxying /api -> ${backend}`)

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      proxy: {
        '/api': { target: backend, changeOrigin: true, secure: true },
      },
    },
  }
})