import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // Pour Vite, le fallback est automatique pour les projets React,
    // mais si tu veux forcer, utilise cette option :
    fs: {
      strict: false
    }
  }
});