import type { APIRoute } from 'astro';
import { launch } from '../config/site';
export const GET: APIRoute = ({ site }) => new Response(
  launch ? `User-agent: *\nAllow: /\nSitemap: ${new URL('/sitemap-index.xml', site)}\n`
    : 'User-agent: *\nAllow: /\n',
  { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
);
