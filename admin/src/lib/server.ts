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
import type { Store } from './store.ts';

/** `npm run dev` edits the files on disk; everything else goes through GitHub. */
export const isLocal = import.meta.env.PUBLIC_LICHTVAL_STORAGE === 'local';

let localStore: LocalStore | undefined;

// A page with thirty thumbnails would otherwise ask GitHub thirty times
// whether this person may edit. Remember a yes for a minute.
const allowed = new Map<string, number>();
const ALLOWED_FOR_MS = 60_000;

function repoRoot() {
  // `npm run dev` starts in the repository root; fall back to its parent.
  const cwd = process.cwd();
  return fs.existsSync(path.join(cwd, 'lichtval.config.json')) ? cwd : path.dirname(cwd);
}

export function tokenFrom(request: Request): string {
  const cookies = request.headers.get('cookie') || '';
  const match = cookies.match(/(?:^|;\s*)keystatic-gh-access-token=([^;]+)/);
  if (!match) throw new AdminError(401, t('error.not_logged_in'));
  return decodeURIComponent(match[1]);
}

/** The store for this request, after checking the person may edit. */
export async function storeFor(request: Request): Promise<Store> {
  if (isLocal) return (localStore ??= new LocalStore(repoRoot()));
  const token = tokenFrom(request);
  const store = new GitHubStore(token, config.repo);
  if ((allowed.get(token) ?? 0) < Date.now()) {
    await store.assertCanWrite();
    if (allowed.size > 100) allowed.clear();
    allowed.set(token, Date.now() + ALLOWED_FOR_MS);
  }
  return store;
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
