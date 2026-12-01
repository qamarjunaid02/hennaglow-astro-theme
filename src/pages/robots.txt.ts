import type { APIRoute } from 'astro';
import siteConfig from '@theme/config/site.json';

export const GET: APIRoute = () => {
  const siteUrl = siteConfig.url.replace(/\/$/, '');
  const body = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin/',
    '',
    `Sitemap: ${siteUrl}/sitemap-index.xml`,
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
