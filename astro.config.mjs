import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import siteConfig from './theme/config/site.json' with { type: 'json' };

// HennaGlow theme — Astro 5 + Tailwind CSS v4.
// Output is fully static (prerendered, no server code), so there is NO
// adapter: the Cloudflare adapter emitted a dist/_worker.js directory
// that Wrangler refuses to upload as a static asset
// ("Uploading a Pages _worker.js directory as an asset"), which broke
// every deploy. The Worker service serves ./dist as plain static assets
// via wrangler.toml instead. trailingSlash "always" matches the baseline spec.
export default defineConfig({
  site: siteConfig.url,
  trailingSlash: 'always',
  output: 'static',
  integrations: [
    mdx(),
    // Admin panel is noindex and must never appear in the XML sitemap.
    sitemap({ filter: (page) => !page.endsWith('/admin/') }),
  ],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '@theme': fileURLToPath(new URL('./theme', import.meta.url)),
      },
    },
  },
});
