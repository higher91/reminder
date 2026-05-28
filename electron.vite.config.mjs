import { resolve } from 'path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'

const rootDir = resolve(process.cwd())

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    build: {
      lib: {
        entry: resolve(rootDir, 'electron/main/index.js')
      }
    }
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    build: {
      lib: {
        entry: resolve(rootDir, 'electron/preload/index.js')
      }
    }
  },
  renderer: {
    root: resolve(rootDir),
    build: {
      rollupOptions: {
        input: resolve(rootDir, 'index.html')
      }
    },
    resolve: {
      alias: {
        '@': resolve(rootDir, 'src')
      }
    },
    plugins: [react()]
  }
})