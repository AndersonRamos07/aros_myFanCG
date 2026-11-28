import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' funciona no GitHub Pages, Netlify, Vercel e Cloudflare Pages
export default defineConfig({
    base: './',
    plugins: [react()],
});
