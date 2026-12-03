import { defineMiddleware } from 'astro:middleware';
import { readSession } from './lib/auth.ts';
import { t } from './lib/i18n.ts';
import { isLocal, json } from './lib/server.ts';

// Reachable without logging in. Everything else needs a session.
const PUBLIC = [/^\/login(\/verify)?\/?$/, /^\/api\/auth\//, /^\/favicon\.svg$/, /^\/_astro\//, /^\/previews\//];

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname, search } = context.url;
  if (isLocal || PUBLIC.some((re) => re.test(pathname))) return next();

  const session = readSession(context.request);
  if (!session) {
    if (pathname.startsWith('/api/')) return json({ error: t('error.not_logged_in') }, 401);
    const back = encodeURIComponent(pathname + search);
    return new Response(null, { status: 302, headers: { Location: `/login?next=${back}` } });
  }
  context.locals.session = session;
  const response = await next();
  // Admin pages hold private drafts; keep them out of shared caches.
  if (!response.headers.has('cache-control')) response.headers.set('Cache-Control', 'private, no-store');
  return response;
});
