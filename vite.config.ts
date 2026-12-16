import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(() => {
    const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1];
    const isUserSite = repoName?.endsWith('.github.io');
    const base = process.env.GITHUB_ACTIONS && repoName && !isUserSite ? `/${repoName}/` : '/';

    return {
      base: '/Listen-/'
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
