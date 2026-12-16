import { defineConfig, loadEnv } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

/**
 * Билд кладём в build/web: docker-compose монтирует ./game/build/web в nginx
 * как /game/ — так клиент отдаётся без правок шлюза.
 * base = '/game/' только для продакшена: в dev сервер живёт на корне (:5173).
 */

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, '.', '');
  const apiTarget = env.VITE_API_TARGET ?? 'http://localhost:8080';

  return {
    plugins: [svelte()],
    base: command === 'build' ? '/game/' : '/',
    build: {
      outDir: 'build/web',
      emptyOutDir: true,
    },
    server: {
      port: 5173,
      // Шлюз (nginx) на :8080 раздаёт оба сервиса из одного origin — проксируем /api,
      // чтобы в dev не лечить CORS.
      proxy: {
        '/api': { target: apiTarget, changeOrigin: true },
      },
    },
  };
});

