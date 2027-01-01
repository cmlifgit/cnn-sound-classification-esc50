import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

// Local preview: `npm run dev`. GitHub Pages build: `npm run build` (the workflow sets BASE to /<repository name>/).
export default defineConfig({plugins: [react()], base: process.env.BASE || '/'});
