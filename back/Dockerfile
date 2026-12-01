FROM node:22-bookworm-slim

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci

COPY nest-cli.json tsconfig*.json ./
COPY prisma ./prisma
COPY src ./src

RUN npx prisma generate \
    && npm run build \
    && mkdir -p /app/storage/media \
    && chown -R node:node /app/storage

ENV NODE_ENV=production
EXPOSE 3010
USER node

CMD ["node", "dist/main"]
