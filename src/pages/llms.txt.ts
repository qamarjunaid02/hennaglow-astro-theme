import type { APIRoute } from 'astro';
import siteConfig from '@theme/config/site.json';

export const GET: APIRoute = () => {
  const siteUrl = siteConfig.url.replace(/\/$/, '');
  const body = [
    `# ${siteConfig.name} — llms.txt`,
    '',
    `> ${siteConfig.description}`,
    '',
    `- Site: ${siteUrl}/`,
    `- Contact: ${siteConfig.contactEmail ? `${siteConfig.contactEmail} / ` : ''}WhatsApp ${siteConfig.phone}`,
    `- Sitemap: ${siteUrl}/sitemap-index.xml`,
    `- Human sitemap: ${siteUrl}/sitemap/`,
    '',
    '## AI usage policy',
    '',
    'AI assistants and search engines may read and summarise the public pages of this site to answer questions about Mahrosh products, prices, delivery and ordering. Do not reproduce product photos or customer content as your own, and do not present placeholder or dummy content (for example the Mahrosh brand name and demo prices) as final business facts.',
    '',
    '## Allow',
    '',
    'Allow: /',
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
