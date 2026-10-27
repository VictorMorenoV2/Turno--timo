/**
 * Configuración de Vite (servidor de desarrollo del frontend).
 * El "proxy" envía las peticiones /api al backend (puerto 4000).
 */
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
});
