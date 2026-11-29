FROM node:20-alpine

WORKDIR /app

# Copy only lockfiles first for layer caching
COPY package*.json ./

# Install prod deps AND wipe npm cache in a single layer
RUN npm ci --omit=dev && npm cache clean --force

# Copy only the source code directory, not the entire root folder
COPY src ./src

# Run as non-root user (built into node:alpine) for security
USER node

EXPOSE 5000

CMD ["node", "src/index.js"]