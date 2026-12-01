import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { cloudflare } from '@cloudflare/vite-plugin'

export default defineConfig({
  // cloudflare() runs the Worker (API + database) inside the dev server, exactly like production
  plugins: [react(), tailwindcss(), cloudflare()],
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-dom/client', 'react-router', 'motion/react', 'lenis', 'lucide-react', 'sonner'],
  },
  build: { chunkSizeWarningLimit: 700 },
})
