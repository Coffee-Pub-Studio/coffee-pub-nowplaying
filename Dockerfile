FROM node:20-alpine

# Links the GHCR package to the repo (and lets it inherit the repo's visibility).
LABEL org.opencontainers.image.source="https://github.com/coffee-pub-studio/coffee-pub-nowplaying"
LABEL org.opencontainers.image.description="Plex now-playing shelf display for one user"
LABEL org.opencontainers.image.licenses="MIT"

WORKDIR /app
COPY package.json ./
COPY server.js ./
COPY public ./public

ENV PORT=8097
EXPOSE 8097

# Liveness: /healthz returns "ok" even before Plex is reachable.
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s \
  CMD wget -qO- "http://127.0.0.1:${PORT}/healthz" >/dev/null 2>&1 || exit 1

CMD ["node", "server.js"]
