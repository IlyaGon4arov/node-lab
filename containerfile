ARG NODE_VERSION=26

# Stage #1: base
FROM node:${NODE_VERSION} as base
RUN npm install -g corepack && corepack enable
WORKDIR /app

# Stage #2: build
FROM base as build
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm run build

# Stage #3: install only prod deps
FROM base AS prod-deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --prod --frozen-lockfile

# Stage #4: run
FROM node:${NODE_VERSION}-slim AS runtime
WORKDIR /app

ARG GIT_SHA=unknown
ENV NODE_ENV=production
ENV GIT_SHA=${GIT_SHA}

COPY --chown=node:node package.json ./
COPY --from=prod-deps --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/migrations ./migrations

USER node
EXPOSE 3000

CMD ["sh", "-c", "node dist/database/migrate.js && (node dist/database/indexes.js &) && exec node dist/main.js"]