# syntax=docker/dockerfile:1
# The admin: a small Node server. Build from the repository root:
#   docker build -f admin/Dockerfile --build-arg ADMIN_URL=https://admin.example.com .

FROM node:25-alpine AS deps
WORKDIR /app/admin
# The site configuration is read at install (Dutch Keystatic texts) and build time.
COPY lichtval.config.json /app/
COPY admin/package.json admin/package-lock.json ./
COPY admin/scripts ./scripts
RUN --mount=type=cache,target=/root/.npm,id=npm-admin npm ci

FROM deps AS build
# The public address of the admin, needed behind a proxy for the GitHub login.
ARG ADMIN_URL
COPY admin/ ./
RUN npm run build && npm prune --omit=dev

FROM node:25-alpine
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4321
WORKDIR /app/admin
COPY --from=build /app/admin/dist ./dist
COPY --from=build /app/admin/node_modules ./node_modules
COPY admin/package.json ./
USER node
EXPOSE 4321
# Set at runtime, never in the image:
#   KEYSTATIC_GITHUB_CLIENT_ID, KEYSTATIC_GITHUB_CLIENT_SECRET, KEYSTATIC_SECRET
CMD ["node", "./dist/server/entry.mjs"]
