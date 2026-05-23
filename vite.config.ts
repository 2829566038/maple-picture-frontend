// import { fileURLToPath, URL } from 'node:url'
//
// import { defineConfig } from 'vite'
// import vue from '@vitejs/plugin-vue'
// import vueDevTools from 'vite-plugin-vue-devtools'
//
// // https://vite.dev/config/
// export default defineConfig({
//   // server: {
//   //   proxy: {
//   //     '/api': 'http://localhost:8123',
//   //   },
//   // },
//   plugins: [vue(), vueDevTools()],
//   resolve: {
//     alias: {
//       '@': fileURLToPath(new URL('./src', import.meta.url)),
//     },
//   },
// })

import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueDevTools()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // 【关键配置】本地开发服务器代理
  server: {
    port: 5173, // 确保端口与你平时启动的一致
    proxy: {
      '/api': {
        target: 'http://localhost:8123', // 指向你本地的 Spring Boot 后端
        changeOrigin: true, // 允许跨域，欺骗后端这是同源请求
        // rewrite: (path) => path.replace(/^\/api/, '') // 如果你的后端没有 context-path 才需要这行，你有 /api 前缀所以不需要
      },
    },
  },
})
