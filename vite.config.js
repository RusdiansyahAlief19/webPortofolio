import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Every picture, photo and document the site shows lives in elements/files.
// That folder is not in git: the repo only holds the encrypted elements/elements.vault,
// which `node scripts/elements.mjs unlock` opens (with ELEMENTS_KEY) before dev and build.
export default defineConfig({
  plugins: [react()],
  publicDir: 'elements/files/public',
  resolve: { alias: { '@content': fileURLToPath(new URL('./src/content/data.js', import.meta.url)) } },
})
