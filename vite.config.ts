import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // 👇 新增这一行：'/<你的仓库名>/'
  // 注意：如果你的仓库是 <用户名>.github.io，则 base 应设为 '/'
  base: '/common-tools-it/', 
  optimizeDeps: {
    exclude: ['@imgly/background-removal'],
  },
})