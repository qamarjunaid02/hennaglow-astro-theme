import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';
import siteConfig from './theme/config/site.json' with { type: 'json' };

// HennaGlow theme — Astro 5 + Tailwind CSS v4.
// Output is fully static (prerendered); the Cloudflare adapter is used for
// deployment on Cloudflare Pages. trailingSlash "always" matches the baseline spec.
export default defineConfig({
  site: siteConfig.url,
  trailingSlash: 'always',
  output: 'static',
  adapter: cloudflare(),
  integrations: [mdx(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '@theme': fileURLToPath(new URL('./theme', import.meta.url)),
      },
    },
  },
});
