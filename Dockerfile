FROM mirror.gcr.io/library/node:20-alpine

# Stamped into the page title so the running build is visible in the browser tab.
# The workflow passes the commit sha; local builds default to "dev".
ARG BUILD_ID=dev

# Links the GHCR package to the repo (and lets it inherit the repo's visibility).
LABEL org.opencontainers.image.source="https://github.com/coffee-pub-studio/coffee-pub-nowplaying"
LABEL org.opencontainers.image.description="Plex now-playing shelf display for one user"
LABEL org.opencontainers.image.licenses="MIT"

WORKDIR /app
COPY package.json ./
COPY server.js calendar.js photos.js art.js themes.js audiobookshelf.js plexauth.js feeds.js speakers.js ./
COPY themes/examples ./themes/examples
COPY public ./public
# Raspberry Pi helper scripts: Pis running an older helper download these to update themselves.
COPY kiosk ./kiosk

# Print what's baked in, and REFUSE to build an image missing the page assets.
RUN echo "=== /app/public ===" && ls -la /app/public \
    && test -f /app/public/config.html \
    && grep -q __BUILD__ /app/public/index.html

ENV PORT=8097
ENV BUILD_ID=$BUILD_ID
EXPOSE 8097

# Liveness: /healthz returns "ok" even before Plex is reachable.
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s \
  CMD wget -qO- "http://127.0.0.1:${PORT}/healthz" >/dev/null 2>&1 || exit 1

CMD ["node", "server.js"]
