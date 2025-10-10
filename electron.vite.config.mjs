import { resolve } from 'path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()]
  },
  preload: {
    plugins: [externalizeDepsPlugin()]
  },
  renderer: {
    resolve: {
      alias: {
        '@': resolve('src/renderer/src')
      }
    },
    plugins: [vue()],
    define: {
      'import.meta.env.VITE_WS': JSON.stringify('ws://localhost:6061/ws?token='),
      'import.meta.env.VITE_WS_CHECK': JSON.stringify('false'),
      'import.meta.env.VITE_DOMAIN': JSON.stringify('http://localhost:6060')
    },
    server:{
      historyApiFallback:true,
      hmr:true,
      port:6001,
      proxy:{
        '/api': {
          target: 'http://localhost:6060',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, '/api'),
        }
      }
    }
  }
})
