import type { APIRoute } from 'astro';
import { readSettings, saveSettings, validateSettings } from '../../lib/content.ts';
import { assertSameOrigin, handle, readJson, storeFor } from '../../lib/server.ts';

export const GET: APIRoute = ({ request }) => handle(async () => readSettings(await storeFor(request)));

export const POST: APIRoute = ({ request }) =>
  handle(async () => {
    assertSameOrigin(request);
    const store = await storeFor(request);
    return saveSettings(store, validateSettings(await readJson(request)));
  });
