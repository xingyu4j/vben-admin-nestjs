import { defineConfig } from '@vben/vite-config';

export default defineConfig(async () => {
  return {
    application: {},
    vite: {
      server: {
        proxy: {
          '/api': {
            changeOrigin: true,
            // NestJS 后端地址（后端已带 /api 全局前缀，故不 rewrite）
            target: 'http://localhost:3000',
            ws: true,
            // mock 模式（backend-mock）时改用：
            // rewrite: (path) => path.replace(/^\/api/, ''),
            // target: 'http://localhost:5320/api',
          },
        },
      },
    },
  };
});
