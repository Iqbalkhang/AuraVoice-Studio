# AuraVoice Studio — production image (Render / Fly.io / Cloud Run)
FROM node:20-slim

# ffmpeg is required by the voice-effect and audio-conversion endpoints
RUN apt-get update \
 && apt-get install -y --no-install-recommends ffmpeg python3 \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install --no-audit --no-fund

COPY . .
RUN npm run build

ENV NODE_ENV=production
EXPOSE 3000

# Render / Fly.io / Cloud Run inject PORT; server.ts listens on $PORT (default 3000)
CMD ["node", "dist/server.cjs"]
