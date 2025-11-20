# Étape 1 : Base
FROM node:20.12.1-alpine3.18 AS base
WORKDIR /app
# Étape 2 : Installation des dépendances
FROM base AS deps
RUN apk add --no-cache libc6-compat
COPY package.json yarn.lock* package-lock.json* pnpm-lock.yaml* .npmrc* ./
RUN npm install -g pm2
RUN rm -rf node_modules yarn.lock
RUN yarn install 
RUN yarn remove medusa-plugin-file-cloud-storage
COPY . .
RUN chmod +x ./src/scripts/setup.sh

CMD ["./src/scripts/setup.sh"]