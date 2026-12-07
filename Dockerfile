FROM node:20-bookworm-slim

WORKDIR /app

COPY package.json ./
COPY prisma ./prisma
# Prisma validates DATABASE_URL while generating its client during postinstall.
# Use a build-only placeholder; the deployed container must provide its real URL.
RUN DATABASE_URL="postgresql://postgres:postgres@localhost:5432/build?schema=public" npm install

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

ENV NODE_ENV=production
EXPOSE 3000

# Apply migrations and seed the demo learner/cards before serving requests.
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/prisma/seed.js && npm start"]
