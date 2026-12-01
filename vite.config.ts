import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-dom/client', 'react-router', 'motion/react', 'lenis', 'lucide-react', 'sonner'],
  },
  build: { chunkSizeWarningLimit: 700 },
})
