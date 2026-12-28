import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { copyFileSync, mkdirSync } from 'node:fs'

export default defineConfig({
  root: 'site',
  base: './',
  server: { host: '127.0.0.1', port: 4173, fs: { allow: [process.cwd()] } },
  build: { outDir: '../preview', emptyOutDir: false },
  plugins: [
    react(),
    tailwind(),
    viteSingleFile(),
    {
      name: 'shulk-catalog',
      configureServer(server) {
        const dir = resolve('icons')
        server.watcher.add(dir)
        let timer
        server.watcher.on('all', (_, file) => {
          if (!resolve(file).startsWith(dir) || !file.endsWith('.svg')) return
          clearTimeout(timer)
          timer = setTimeout(() => {
            try {
              execFileSync(process.execPath, ['scripts/build.mjs'], {
                stdio: 'inherit',
              })
              server.ws.send({ type: 'full-reload' })
            } catch {
              server.config.logger.error('请修正 SVG 后保存')
            }
          }, 180)
        })
      },
    },
    {
      name: 'shulk-pages',
      apply: 'build',
      closeBundle() {
        mkdirSync('docs', { recursive: true })
        copyFileSync('preview/index.html', 'docs/index.html')
      },
    },
  ],
})
