import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { sentryVitePlugin } from '@sentry/vite-plugin';

export default defineConfig({
  plugins: [
    react(),
    sentryVitePlugin({
      // Vercel이 주입한 환경 변수를 그대로 사용
      org:    process.env.SENTRY_ORG,
      project:process.env.SENTRY_PROJECT,
      authToken: process.env.SENTRY_AUTH_TOKEN,
      release: process.env.VERCEL_GIT_COMMIT_SHA,
      sourcemaps: { assets: './build/assets/**' },
      cleanArtifacts: true          // 업로드 후 .map 파일 삭제
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    outDir: 'build',
    sourcemap: 'hidden',
  },
  server: {
    port: 5173,
    open: true,
    fs: {
      allow: ['.'],
    },
  },
});
