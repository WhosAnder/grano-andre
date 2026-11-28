import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// El front habla con /api; Vite lo reenvía al json-server local.
// scripts/dev.mjs elige un puerto libre y lo pasa en GRANO_API_PORT (4310 por defecto).
const apiPort = process.env.GRANO_API_PORT ?? '4310';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: `http://localhost:${apiPort}`,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
});
