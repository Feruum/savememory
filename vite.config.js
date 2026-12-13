import {defineConfig} from 'vite'
import {resolve} from 'node:path'
export default defineConfig({
  base: './',
  build: {rollupOptions: {input: {main: resolve(__dirname,'index.html'),arcade: resolve(__dirname,'arcade.html'),reference: resolve(__dirname,'reference.html')},output: {manualChunks: {phaser: ['phaser']}}}}
})
