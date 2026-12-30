import { defineConfig } from 'vite';
import { renderColeccion } from './coleccion/render.js';

export default defineConfig({
  plugins: [
    {
      name: 'coleccion-html',
      transformIndexHtml: {
        order: 'pre',
        handler: (html, ctx) => (ctx.path.startsWith('/coleccion/') ? renderColeccion(html) : html),
      },
    },
  ],
  build: {
    rolldownOptions: { input: ['index.html', 'coleccion/index.html', 'coleccion/gracias/index.html'] },
  },
});
