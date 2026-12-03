#!/usr/bin/env bash
set -euo pipefail

cd "${APP_BASE_PATH:-/app}"

mkdir -p \
  storage/app/public \
  storage/app/private \
  storage/framework/sessions \
  storage/logs \
  /var/log/supervisor \
  /etc/supervisor/conf.d

# Optional workers are copied in only when enabled so a single image covers
# Dockerfile-only and Compose deployments.
rm -f /etc/supervisor/conf.d/optional-*.conf

if [[ "${ENABLE_QUEUE:-true}" == "true" ]]; then
  cp /opt/coolify/supervisor/optional/queue.conf /etc/supervisor/conf.d/optional-queue.conf
fi

if [[ "${ENABLE_SCHEDULER:-true}" == "true" ]]; then
  cp /opt/coolify/supervisor/optional/scheduler.conf /etc/supervisor/conf.d/optional-scheduler.conf
fi

if [[ "${ENABLE_REVERB:-false}" == "true" ]]; then
  cp /opt/coolify/supervisor/optional/reverb.conf /etc/supervisor/conf.d/optional-reverb.conf
fi

if [[ "${INERTIA_SSR:-false}" == "true" ]]; then
  if [[ ! -f bootstrap/ssr/app.js ]]; then
    echo "INERTIA_SSR=true but bootstrap/ssr/app.js is missing. Rebuild with BUILD_SSR=true." >&2
    exit 1
  fi
  cp /opt/coolify/supervisor/optional/ssr.conf /etc/supervisor/conf.d/optional-ssr.conf
fi

if [[ "${RUN_MIGRATIONS:-true}" == "true" ]]; then
  echo "Running migrations..."
  ./app migrate --force
fi

exec supervisord -c /etc/supervisor/supervisord.conf -n
