import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// In development the API runs on :5000; proxy so the client can use relative URLs.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
      '/uploads': 'http://localhost:5000',
    },
  },
});
