import { defineConfig } from 'vite';
import { seo } from './herramientas/seo.js';

export default defineConfig({
  plugins: [seo()],
  base: './', // rutas relativas: anda en GitHub Pages, Vercel o cualquier carpeta
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
  test: { environment: 'happy-dom', setupFiles: './pruebas/preparar.js' }
});
