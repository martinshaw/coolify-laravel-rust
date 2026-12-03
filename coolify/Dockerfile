# syntax=docker/dockerfile:1
#
# Production image for a Laravel for Rust application (Coolify-friendly).
# Build context: repository root. Default APP_PATH=. (app at repo root).
# This monorepo's demo lives under example-app/ — pass APP_PATH=example-app.
#
#   docker build -f coolify/Dockerfile -t laravel-rust .
#   docker build -f coolify/Dockerfile --build-arg APP_PATH=example-app -t laravel-rust .
#
# Runtime runs supervisord: web + queue + scheduler, with optional Reverb / Inertia SSR.
# Framework deploy notes: https://laravel.com/rust

ARG RUST_VERSION=1.100
ARG NODE_VERSION=22

# -----------------------------------------------------------------------------
# Frontend assets
# -----------------------------------------------------------------------------
FROM node:${NODE_VERSION}-bookworm AS assets

ARG APP_PATH=.
ARG BUILD_SSR=false
ARG VITE_REVERB_APP_KEY=
ARG VITE_REVERB_HOST=
ARG VITE_REVERB_PORT=443
ARG VITE_REVERB_SCHEME=https

WORKDIR /src
COPY ${APP_PATH}/package.json ${APP_PATH}/package-lock.json ./
RUN npm ci

COPY ${APP_PATH}/ ./

ENV VITE_REVERB_APP_KEY=$VITE_REVERB_APP_KEY \
    VITE_REVERB_HOST=$VITE_REVERB_HOST \
    VITE_REVERB_PORT=$VITE_REVERB_PORT \
    VITE_REVERB_SCHEME=$VITE_REVERB_SCHEME

RUN if [ "$BUILD_SSR" = "true" ]; then npm run build:ssr; else npm run build; fi \
    && mkdir -p bootstrap/ssr

# -----------------------------------------------------------------------------
# Rust binary
# -----------------------------------------------------------------------------
FROM rust:${RUST_VERSION}-bookworm AS binary

ARG APP_PATH=.

WORKDIR /src
COPY ${APP_PATH}/ ./
COPY --from=assets /src/public/build ./public/build
# SSR bundle only exists when BUILD_SSR=true during the assets stage.
RUN mkdir -p bootstrap/ssr
COPY --from=assets /src/bootstrap/ssr/ ./bootstrap/ssr/

RUN cargo build --release --locked \
    && BIN="$(find target/release -maxdepth 1 -type f -executable ! -name '*.d' | head -n 1)" \
    && test -n "$BIN" \
    && cp "$BIN" /out-app \
    && chmod +x /out-app

# -----------------------------------------------------------------------------
# Runtime
# -----------------------------------------------------------------------------
FROM node:${NODE_VERSION}-bookworm-slim AS runtime

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        ca-certificates \
        curl \
        supervisor \
        tini \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY --from=binary /out-app /app/app
COPY --from=binary /src/public /app/public
COPY --from=binary /src/resources/views /app/resources/views
COPY --from=binary /src/bootstrap/ssr/ /app/bootstrap/ssr/
COPY --from=binary /src/storage /app/storage

COPY coolify/supervisor/supervisord.conf /etc/supervisor/supervisord.conf
COPY coolify/supervisor/conf.d/ /etc/supervisor/conf.d/
COPY coolify/supervisor/optional/ /opt/coolify/supervisor/optional/
COPY coolify/scripts/start.sh /usr/local/bin/start-laravel-rust

RUN chmod +x /app/app /usr/local/bin/start-laravel-rust \
    && mkdir -p \
        /app/storage/app/public \
        /app/storage/app/private \
        /app/storage/framework/sessions \
        /app/storage/logs \
        /var/log/supervisor \
    && chmod -R 775 /app/storage

ENV APP_BASE_PATH=/app \
    APP_ENV=production \
    APP_DEBUG=false \
    LOG_CHANNEL=stderr \
    SERVER_HOST=0.0.0.0 \
    SERVER_PORT=8000 \
    REVERB_SERVER_HOST=0.0.0.0 \
    REVERB_SERVER_PORT=8080 \
    RUN_MIGRATIONS=true \
    ENABLE_QUEUE=true \
    ENABLE_SCHEDULER=true \
    ENABLE_REVERB=false \
    INERTIA_SSR=false \
    BUILD_SSR=false

EXPOSE 8000 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
    CMD curl -fsS "http://127.0.0.1:${SERVER_PORT:-8000}/up" || exit 1

ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["start-laravel-rust"]
