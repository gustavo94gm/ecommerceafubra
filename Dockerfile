# Base image
FROM node:18-alpine AS base

# Install necessary packages
RUN apk add --no-cache g++ make py3-pip libc6-compat

WORKDIR /app

# Copy package files and install pnpm
COPY package*.json ./ 
RUN npm install -g pnpm

# Expose the application port
EXPOSE 3000

# Install dependencies only when needed
FROM base AS deps
WORKDIR /app

# Copy the Prisma schema
COPY prisma ./prisma

# Install dependencies based on the preferred package manager
COPY package.json pnpm-lock.yaml* ./
RUN pnpm install --frozen-lockfile

# Rebuild the source code only when needed
FROM base AS build-stage
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN ./node_modules/.bin/next build  # <-- usa o next build local

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=build-stage /app/public ./public/

RUN mkdir .next
RUN chown nextjs:nodejs .next

COPY --from=build-stage --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=build-stage --chown=nextjs:nodejs /app/.next/static ./.next/static/

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["pnpm", "next", "start"]
