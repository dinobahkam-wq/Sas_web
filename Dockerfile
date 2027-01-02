FROM node:24-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS dependencies
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM base AS configured
ARG SITE_URL=http://localhost:3000
ARG SITE_INDEXABLE=false
ARG WP_API_BASE=https://www.sas-media.net/wp-json/wp/v2
ARG WP_PUBLIC_ORIGIN=https://www.sas-media.net
ENV SITE_URL=${SITE_URL} \
    SITE_INDEXABLE=${SITE_INDEXABLE} \
    WP_API_BASE=${WP_API_BASE} \
    WP_PUBLIC_ORIGIN=${WP_PUBLIC_ORIGIN}

FROM configured AS build
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .
RUN npm run build -- --webpack

FROM configured AS runtime
ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
RUN install -d -o node -g node .next/cache
USER node
EXPOSE 3000
CMD ["node", "server.js"]
