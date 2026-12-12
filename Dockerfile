FROM node:24-bookworm-slim AS dependencies
RUN npm install --global pnpm@10.32.1

FROM dependencies AS frontend
WORKDIR /app/Frontend
COPY Frontend/package.json Frontend/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY Frontend/ ./
ARG GOOGLE_CLIENT_ID
ENV VITE_API_URL=/api VITE_GOOGLE_CLIENT_ID=${GOOGLE_CLIENT_ID}
RUN npm run build

FROM dependencies AS api-deps
WORKDIR /app/Database
COPY Database/package.json Database/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod
WORKDIR /app/Backend
COPY Backend/package.json Backend/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod

FROM node:24-bookworm-slim
ENV NODE_ENV=production STATIC_DIR=/app/public
WORKDIR /app/Backend
COPY --from=api-deps /app/ /app/
COPY Database/ /app/Database/
COPY Backend/ ./
COPY --from=frontend /app/Frontend/dist/ /app/public/
RUN install -d -o node -g node -m 0700 /app/state
USER node
EXPOSE 5000
CMD ["node", "--require", "./container-session.cjs", "server.js"]
