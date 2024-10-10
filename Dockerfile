FROM node:18-alpine

RUN npm install -g pnpm

WORKDIR /app

COPY package.json pnpm-lock.yaml ./

RUN pnpm install

COPY . .

ARG OPENAI_API_KEY
ENV OPENAI_API_KEY=${OPENAI_API_KEY}
ENV GUMGA_TOKEN=${GUMGA_TOKEN}
ENV API_KEY=${API_KEY}
ENV VTEX_API_APPKEY=${VTEX_API_APPTOKEN}
ENV VTEX_API_APPTOKEN=${VTEX_API_APPTOKEN}

RUN pnpm prisma generate

RUN pnpm build

EXPOSE 3000

CMD ["pnpm", "start"]