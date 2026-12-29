import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The browser sends /api requests to the same address as the page, and Vite passes them to FastAPI
const proxy = { '/api': 'http://127.0.0.1:8000' };

export default defineConfig({
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
});
