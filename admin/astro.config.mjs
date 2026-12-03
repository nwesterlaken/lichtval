import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

// Optional at build time: the public address of the admin, e.g.
// https://admin.example.com, so Astro trusts the forwarded host behind a proxy.
// Login links use ADMIN_URL at runtime and work without this.
const adminUrl = process.env.ADMIN_URL ? new URL(process.env.ADMIN_URL) : null;

export default defineConfig({
  ...(adminUrl ? { site: adminUrl.origin } : {}),
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  server: { host: '0.0.0.0', port: 4321 },
  devToolbar: { enabled: false },
  ...(adminUrl
    ? { security: { allowedDomains: [{ hostname: adminUrl.hostname, protocol: adminUrl.protocol.replace(':', '') }] } }
    : {}),
});
