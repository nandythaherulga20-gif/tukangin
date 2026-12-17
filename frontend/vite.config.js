import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Alamat backend untuk proxy dev. Ubah lewat VITE_API_TARGET di frontend/.env bila port backend berbeda.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.VITE_API_TARGET || 'http://localhost:8080';
  return {
    plugins: [react()],
    server: {
      port: 3000,
      proxy: {
        '/api': { target, changeOrigin: true },
        '/uploads': { target, changeOrigin: true },
      },
    },
  };
});
