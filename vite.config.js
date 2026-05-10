import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api/stock': {
        target: 'https://query1.finance.yahoo.com',
        changeOrigin: true,
        rewrite: () => '/v8/finance/chart/AUR?interval=1d&range=1d',
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; AUR-Tracker/1.0)',
        },
      },
    },
  },
})
