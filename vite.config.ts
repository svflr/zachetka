import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build:offline` — автономная сборка; scripts/copy-offline.mjs создаёт dist-offline/Zachetka-offline.html.
const offline = process.env.OFFLINE === '1'

export default defineConfig({
  plugins: [vue(), ...(offline ? [viteSingleFile()] : [])],
  base: offline ? './' : '/',
  build: offline ? { outDir: 'dist-offline', assetsInlineLimit: 100000000 } : {},
  server: { port: 5173 },
})
