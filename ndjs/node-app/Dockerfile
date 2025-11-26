# Use a slim Node base
FROM node:20-alpine

WORKDIR /usr/src/app

# Copy package.json first
COPY package.json ./

# Install dependencies (no lockfile required)
RUN npm install --omit=dev

# Copy source
COPY server.js ./

# Run as non-root for better security
USER node

EXPOSE 3000

CMD ["npm", "start"]
