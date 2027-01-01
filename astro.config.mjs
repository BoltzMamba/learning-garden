// @ts-check
import { syncCalendar } from './scripts/calendar-sync.ts';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { unified } from '@astrojs/markdown-remark';
import { markdownProcessorOptions, shikiConfig } from './src/lib/markdown.ts';

// Project site on GitHub Pages: https://boltzmamba.github.io/learning-garden/
export default defineConfig({
  site: 'https://boltzmamba.github.io',
  base: '/learning-garden',
  trailingSlash: 'always',
  output: 'static',
  build: { format: 'directory' },
  integrations: [{
    name: 'calendar-days',
    hooks: {
      'astro:config:setup': ({ command }) => {
        if (command === 'dev' || command === 'build') syncCalendar();
      },
      'astro:server:setup': ({ server }) => {
        const timer = setInterval(() => {
          try { syncCalendar(); } catch (error) { console.warn('Calendar sync failed', error); }
        }, 15000);
        server.httpServer?.once('close', () => clearInterval(timer));
      },
    },
  }],
  markdown: {
    // The unified (remark/rehype) processor: KaTeX math, colour marks and
    // [[wikilinks]] between notes (see src/lib/markdown.ts).
    processor: unified(markdownProcessorOptions),
    shikiConfig,
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
