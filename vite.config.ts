import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const headers = {
  'X-Robots-Tag': 'noindex, nofollow, noarchive, noimageindex',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'Cache-Control': 'private, no-store',
}

export default defineConfig({
  base: './',
  plugins: [react()],
  server: { headers, fs: { deny: ['**/owner/**', '.env', '.env.*', '*.{crt,pem}', '**/.git/**'] } },
  preview: { headers },
})
