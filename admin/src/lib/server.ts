/**
 * Request handling for the admin's API: which store to use, who is asking,
 * and JSON responses with readable errors.
 */

import fs from 'node:fs';
import path from 'node:path';
import { config } from './config.ts';
import { AdminError } from './errors.ts';
import { GitHubStore } from './github-store.ts';
import { LocalStore } from './local-store.ts';
import { t } from './i18n.ts';
import { authConfig, readSession } from './auth.ts';
import type { Store } from './store.ts';

/** `npm run dev` edits the files on disk; everything else goes through GitHub. */
export const isLocal = import.meta.env.PUBLIC_LICHTVAL_STORAGE === 'local';

let localStore: LocalStore | undefined;

function repoRoot() {
  // `npm run dev` starts in admin/; the content is one level up.
  const cwd = process.cwd();
  return fs.existsSync(path.join(cwd, 'lichtval.config.json')) ? cwd : path.dirname(cwd);
}

/**
 * The store for this request. Online, the admin writes with its own GitHub
 * token; the person logged in is named as the author of each commit.
 */
export async function storeFor(request: Request): Promise<Store> {
  if (isLocal) return (localStore ??= new LocalStore(repoRoot()));
  const session = readSession(request);
  if (!session) throw new AdminError(401, t('error.not_logged_in'));
  const { token } = authConfig();
  if (!token) throw new AdminError(500, t('error.no_token'));
  return new GitHubStore(token, config.repo, undefined, session.email ? { name: session.name, email: session.email } : undefined);
}

// Cookies are SameSite=Lax and writes only take JSON or JPEG bodies, which
// already rules out cross-site posts; this is a second check.
export function assertSameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin) return;
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (new URL(origin).host !== host) throw new AdminError(403, t('error.other_site'));
}

export function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

export async function handle(run: () => Promise<unknown>) {
  try {
    return json(await run());
  } catch (err) {
    if (err instanceof AdminError) return json({ error: err.message }, err.status);
    console.error('lichtval-admin:', err);
    return json({ error: t('error.server') }, 500);
  }
}

export async function readJson(request: Request) {
  try {
    return await request.json();
  } catch {
    throw new AdminError(400, t('error.bad_request'));
  }
}
