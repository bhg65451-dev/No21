FROM node:20-bookworm-slim

WORKDIR /app

COPY package.json ./
COPY prisma ./prisma
COPY scripts ./scripts
# The project postinstall runs Prisma generation with a build-only fallback URL.
RUN PRISMA_SKIP_POSTINSTALL_GENERATE=1 npm install

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

ENV NODE_ENV=production
EXPOSE 3000

# Apply migrations and seed the demo learner/cards before serving requests.
CMD ["npm", "start"]
