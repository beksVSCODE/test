# Salon — TanStack Start (SSR) landing. Сборка через bun, рантайм — Node.
#
# Приложение по умолчанию (lovable-конфиг) таргетит Cloudflare Workers через
# nitro. Для запуска в k3s-поде на Node переопределяем пресет переменной
# NITRO_PRESET=node_server на этапе сборки — она имеет приоритет над
# defaultPreset из @lovable.dev/vite-tanstack-config, поэтому vite.config.ts
# (синхронизируется с Lovable) трогать не нужно. Nitro собирает self-contained
# бандл в .output, рантайму node_modules не требуется.
FROM oven/bun:1 AS build
WORKDIR /app

# Слой зависимостей кешируется, пока lockfile не меняется.
COPY package.json bun.lock bunfig.toml ./
RUN bun install --frozen-lockfile

COPY . .
ENV NITRO_PRESET=node_server
RUN bun run build

# --- Рантайм: лёгкий Node-образ, в нём только готовый .output ---
FROM node:22-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production \
    PORT=3000 \
    HOST=0.0.0.0

COPY --from=build /app/.output ./.output

EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]
