# syntax=docker/dockerfile:1
# The admin: a small Node server. Build from the repository root:
#   docker build -f admin/Dockerfile .

FROM node:24-alpine AS deps
WORKDIR /app/admin
# The site configuration (address, language, repository) is built into the admin.
COPY lichtval.config.json /app/
COPY admin/package.json admin/package-lock.json ./
RUN --mount=type=cache,target=/root/.npm,id=npm-admin npm ci

FROM deps AS build
# Optional: the admin's public address, so Astro trusts the forwarded host.
ARG ADMIN_URL
COPY admin/ ./
RUN npm run build && npm prune --omit=dev

FROM node:24-alpine
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4321
WORKDIR /app/admin
COPY --from=build /app/admin/dist ./dist
COPY --from=build /app/admin/node_modules ./node_modules
COPY admin/package.json ./
USER node
EXPOSE 4321
# Set at runtime, never in the image (see docs/setup.md):
#   GITHUB_TOKEN, and ADMIN_PASSWORD or SMTP_URL + EDITORS + ADMIN_URL
CMD ["node", "./dist/server/entry.mjs"]
