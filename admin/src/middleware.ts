import { defineMiddleware } from 'astro:middleware';
import { config } from './lib/config.ts';
import { t } from './lib/i18n.ts';

// Labels for public/lichtval-extras.js, as JSON with only ASCII characters.
const extras = JSON.stringify({
  series: { href: '/series', label: t('nav.series') },
  settings: { href: '/settings', label: t('nav.settings') },
  branch: config.repo.branch,
}).replace(/[\u007f-￿]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);

// Keystatic's pages get the admin's own menu items (see public/lichtval-extras.js).
export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  const isKeystaticPage = context.url.pathname.startsWith('/keystatic');
  if (!isKeystaticPage || !response.headers.get('content-type')?.includes('text/html')) return response;

  const html = await response.text();
  const script =
    `<script>window.__lichtval=${extras}</script>` +
    '<script src="/lichtval-extras.js" charset="utf-8" defer></script>';
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  // Keystatic's page declares no charset; without one, browsers may read it as Windows-1252.
  headers.set('content-type', 'text/html; charset=utf-8');
  const withScript = html.includes('</body>') ? html.replace('</body>', `${script}</body>`) : html + script;
  return new Response(withScript, { status: response.status, statusText: response.statusText, headers });
});
