import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { sentryVitePlugin } from '@sentry/vite-plugin';

const isProdBuild = process.env.VERCEL_ENV === 'production';

export default defineConfig({
  plugins: [
    react(),
    isProdBuild &&
      sentryVitePlugin({
        // Vercel이 주입한 환경 변수를 그대로 사용
        org:    process.env.SENTRY_ORG,
        project:process.env.SENTRY_PROJECT,
        authToken: process.env.SENTRY_AUTH_TOKEN,
        release: process.env.VERCEL_GIT_COMMIT_SHA,
        sourcemaps: { assets: './build/assets/**' },
        cleanArtifacts: true          // 업로드 후 .map 파일 삭제
      }),
  ].filter(Boolean),
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@shared': path.resolve(__dirname, 'src/shared'),
    },
  },
  build: {
    outDir: 'build',
    sourcemap: isProdBuild ? 'hidden' : false,  // preview·dev에선 .map 생략
  },
  server: {
    port: 5173,
    open: true,
    fs: {
      allow: ['.'],
    },
    proxy: {
      // Avatar API만 로컬 Backend로 프록시
      '/api/v1/avatar': {
        target: 'http://localhost:3006',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/v1\/avatar/, '/api/v1/avatar'),
      },
    },
  },
});
