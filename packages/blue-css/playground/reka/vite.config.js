import vue from '@vitejs/plugin-vue'
import blue from '@razcue/blue-css/vite'
import { defineConfig } from 'vite'
import reka from '@razcue/blue-css/preset-reka'

export default defineConfig({
  plugins: [vue(), blue({ presets: [reka] })],
})
