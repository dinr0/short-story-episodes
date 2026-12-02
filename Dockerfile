# Short Story Episodes — standalone Node + Postgres web app.
FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json ./
# Full install first: the build needs devDependencies (tsc, vite).
RUN npm ci

COPY . .
RUN npm run build && npm prune --omit=dev

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

# SnapDeploy runs this CMD on every container start (incl. every wake from sleep),
# so migrate+seed must be in the chain — both are idempotent (seed re-run is a no-op).
CMD ["sh", "-c", "node dist/server/migrate.js && node dist/server/seed.js && node dist/server/index.js"]
