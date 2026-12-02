import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';

// The public address of the admin, e.g. https://admin.example.com. Behind a
// proxy (Coolify, Traefik, nginx) Astro only trusts the forwarded host when
// it is listed here; Keystatic needs it for the GitHub login redirect.
const adminUrl = process.env.ADMIN_URL ? new URL(process.env.ADMIN_URL) : null;

export default defineConfig({
  ...(adminUrl ? { site: adminUrl.origin } : {}),
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  integrations: [react(), keystatic()],
  server: { host: '0.0.0.0', port: 4321 },
  devToolbar: { enabled: false },
  ...(adminUrl
    ? { security: { allowedDomains: [{ hostname: adminUrl.hostname, protocol: adminUrl.protocol.replace(':', '') }] } }
    : {}),
});
