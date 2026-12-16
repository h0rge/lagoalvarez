import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import tailwind from '@tailwindcss/vite'
// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), tailwind()]
})
