import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'path';

export default defineConfig({
  plugins: [vue()],
  server: {
    host: '0.0.0.0', // 允许外部访问
    port: 5173,      // 端口号（可选）
    open: true,      // 自动打开浏览器（可选）
    cors: true       // 允许跨域（可选）
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  }
});