FROM node:24-bookworm-slim AS dependencies
RUN npm install --global pnpm@10.32.1

FROM dependencies AS frontend
WORKDIR /app/apps/web
COPY apps/web/package.json apps/web/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY apps/web/ ./
ARG GOOGLE_CLIENT_ID
ENV VITE_API_URL=/api VITE_GOOGLE_CLIENT_ID=${GOOGLE_CLIENT_ID}
RUN npm run build

FROM dependencies AS api-deps
WORKDIR /app/packages/database
COPY packages/database/package.json packages/database/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod
WORKDIR /app/apps/api
COPY apps/api/package.json apps/api/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod

FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends fonts-dejavu-core fonts-lohit-deva && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production STATIC_DIR=/app/public
WORKDIR /app/apps/api
COPY --from=api-deps /app/ /app/
COPY packages/database/ /app/packages/database/
COPY apps/api/ ./
COPY --from=frontend /app/apps/web/dist/ /app/public/
RUN install -d -o node -g node -m 0700 /app/state
USER node
EXPOSE 5000
CMD ["node", "--require", "./container-session.cjs", "server.js"]
