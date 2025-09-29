# apps/api/Dockerfile
FROM node:20-alpine

# Create app directory
WORKDIR /app

# Install deps first (better layer caching)
COPY package.json tsconfig.json ./
# Use npm ci if you have a package-lock; otherwise fall back to npm install
RUN npm ci || npm install

# Copy source
COPY src ./src

# Seed vector store into src/data/vectorstore
# (seed script tolerates missing corpora/source_ids if you applied the robust version)
RUN node src/scripts/seed.mjs

# Build TypeScript -> dist/**
RUN npm run build

# Make sure runtime has data where the compiled code expects it (dist/data/**)
# The '|| true' keeps the build going if src/data is already empty
RUN mkdir -p dist/data && cp -r src/data/* dist/data/ || true

ENV NODE_ENV=production
ENV PORT_API=5057
EXPOSE 5057

# Start the server
CMD ["node", "dist/server.js"]
