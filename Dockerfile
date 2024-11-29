FROM node:18-alpine AS base
RUN npm install -g pnpm
WORKDIR /app

FROM base AS deps
RUN apk add --no-cache libc6-compat postgresql-client dos2unix
WORKDIR /app
COPY package.json pnpm-lock.yaml* ./
COPY prisma ./prisma
RUN pnpm install --frozen-lockfile

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm build

FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV DATABASE_URL="postgresql://postgres:postgres@db:5432/ecommerceafubra"

RUN apk add --no-cache postgresql-client dos2unix

RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

COPY --from=deps /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=deps /app/node_modules/@prisma ./node_modules/@prisma/client
COPY prisma ./prisma

# Simplificando o comando diretamente
USER nextjs
EXPOSE 3000

CMD ["sh", "-c", "while ! nc -z db 5432; do sleep 1; done && node server.js"]