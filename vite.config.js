import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Relatieve base: de build werkt dan ook in een submap (bijv. GitHub Pages).
export default defineConfig({ base: './', plugins: [vue()] })
