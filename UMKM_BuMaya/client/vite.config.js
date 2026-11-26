<<<<<<< HEAD
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
=======
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
>>>>>>> 95034dd9f0f7ac1e9b245255c11fde17c96f2869

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
<<<<<<< HEAD
})
=======
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
>>>>>>> 95034dd9f0f7ac1e9b245255c11fde17c96f2869
