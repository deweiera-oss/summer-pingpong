import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import fs from 'fs'

// 扫描 public 目录生成资源清单，通过虚拟模块 virtual:public-manifest 导出
function publicManifest() {
  const publicDir = path.resolve(__dirname, 'public')

  function scanDir(dir, base = '') {
    const result = []
    const entries = fs.readdirSync(dir, { withFileTypes: true })
    for (const entry of entries) {
      const relPath = base ? `${base}/${entry.name}` : entry.name
      if (entry.isDirectory()) {
        result.push(...scanDir(path.join(dir, entry.name), relPath))
      } else {
        result.push(relPath)
      }
    }
    return result
  }

  return {
    name: 'public-manifest',
    resolveId(id) {
      if (id === 'virtual:public-manifest') {
        return '\0virtual:public-manifest'
      }
    },
    load(id) {
      if (id === '\0virtual:public-manifest') {
        const files = scanDir(publicDir)
        return `export default ${JSON.stringify(files)}`
      }
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), publicManifest()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  }
})
