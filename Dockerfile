FROM node:22-alpine AS deps
RUN apk add --no-cache python3 make g++
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/core/package.json packages/core/
COPY src/presentation/web/package.json src/presentation/web/
RUN corepack enable && pnpm install --frozen-lockfile

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/packages/core/node_modules ./packages/core/node_modules
COPY . .
RUN corepack enable && pnpm generate && pnpm build:release
# Next.js standalone output
RUN cp -r src/presentation/web/.next/standalone ./standalone && \
    cp -r src/presentation/web/.next/static ./standalone/src/presentation/web/.next/static && \
    cp -r src/presentation/web/public ./standalone/src/presentation/web/public 2>/dev/null || true

FROM node:22-alpine AS runtime
RUN apk upgrade --no-cache
RUN addgroup -g 1001 -S app && adduser -S app -u 1001 -G app
WORKDIR /app
COPY --from=builder --chown=app:app /app/standalone ./
USER app
ENV NODE_ENV=production PORT=3000
EXPOSE 3000
CMD ["node", "src/presentation/web/server.js"]
