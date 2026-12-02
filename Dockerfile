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

CMD ["node", "dist/server/index.js"]
