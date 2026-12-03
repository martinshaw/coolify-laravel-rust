# Coolify + Laravel for Rust

Deploy packaging for [Laravel for Rust](https://laravel.com/rust) on [Coolify](https://coolify.io), inspired by Coolify’s [Laravel (PHP) guide](https://coolify.io/docs/applications/framework-examples/php/laravel).

This directory is a **reusable template**. Copy it into any Laravel for Rust GitHub repo and point Coolify at **that** repo. The demo that validates the template lives in [`../example-app`](../example-app) inside this monorepo.

| You want to… | Do this |
| --- | --- |
| Host your own Laravel for Rust site | [Use with a separate GitHub repo](#use-with-a-separate-github-repo) |
| Validate packaging via `example-app` | [Deploy this monorepo](#deploy-this-monorepo-example-app) |

## What you get

| Piece | Role |
| --- | --- |
| [`Dockerfile`](Dockerfile) | Multi-stage build: Vite assets → Rust release binary → runtime with supervisord + Node (SSR) |
| [`docker-compose.yml`](docker-compose.yml) | **Recommended** all-in-one app container + Postgres + Redis |
| [`docker-compose.split.yml`](docker-compose.split.yml) | Optional: web / queue / scheduler / reverb / ssr as separate services |
| [`supervisor/`](supervisor/) | Process definitions for web, queue, scheduler, Reverb, Inertia SSR |
| [`scripts/start.sh`](scripts/start.sh) | Migrations + enable optional workers from env flags |
| [`env.example`](env.example) | Coolify environment variable checklist |

### Processes (all-in-one)

| Process | Command | Default |
| --- | --- | --- |
| Web | `./app serve` (`SERVER_HOST=0.0.0.0`, port `8000`) | always on |
| Queue | `./app queue:work` | `ENABLE_QUEUE=true` |
| Scheduler | `./app schedule:work` | `ENABLE_SCHEDULER=true` |
| Reverb | `./app reverb:start` (port `8080`) | `ENABLE_REVERB=false` |
| Inertia SSR | `node bootstrap/ssr/app.js` | `INERTIA_SSR=false` (build with `BUILD_SSR=true`) |
| Migrate | `./app migrate --force` on boot | `RUN_MIGRATIONS=true` |

Health check: `GET /up`.

The image normalizes the Cargo package binary to `/app/app` and ships `public/`, `resources/views/`, `storage/`, and optional `bootstrap/ssr/` beside it ([deployment guide](https://laravel.com/rust)).

---

## Use with a separate GitHub repo

### 1. Copy the template

```sh
cp -R coolify /path/to/your-laravel-rust-repo/coolify
cd /path/to/your-laravel-rust-repo
git add coolify && git commit -m "Add Coolify Laravel for Rust deploy packaging" && git push
```

### 2. Prepare the application

1. Trust Coolify/Docker proxies in `src/app.rs` — [Listening and proxies behind Coolify](#listening-and-proxies-behind-coolify).
2. Generate an app key and keep it for Coolify (do not commit `.env`):

   ```sh
   cargo run -- key:generate --show
   # or: laravel key:generate --show
   ```

### 3. Create the Coolify application from *your* repo

1. Coolify → **New Resource → Resource from a Git repository** → **your** app repo.
2. Build strategy: **Docker Compose**.
3. **Base Directory**: `/`
4. **Docker Compose Location**: `/coolify/docker-compose.yml`
5. Set env from [`env.example`](env.example) — at least `APP_KEY` (and `APP_URL` if not using `SERVICE_URL_APP_8000`).
6. **Domains**: service **`app`**, port **`8000`** (Reverb: second domain on **`8080`**).
7. Deploy.

## Listening and proxies behind Coolify

Two separate networking concerns often get mixed together. Only one of them is a change you make in application code when using this template.

### Bind address (`SERVER_HOST`) — already handled

Laravel for Rust’s HTTP server defaults to listening on loopback (`127.0.0.1`). Inside a Docker container that means **only processes in that container** can connect. Coolify’s reverse proxy runs in another container, so it would get a bad gateway.

This template already sets:

```ini
SERVER_HOST=0.0.0.0
SERVER_PORT=8000
```

in the Dockerfile and Compose files so the app accepts connections on all interfaces inside the container. **You do not need to set `SERVER_HOST` in the Coolify UI** when deploying with this packaging, unless you intentionally override it.

### Trusted proxies — you add this in Rust

Coolify terminates HTTPS and forwards HTTP to your app with `X-Forwarded-*` headers (original scheme, client IP, etc.). Laravel for Rust **ignores** those headers unless the request came through a proxy you list — otherwise any client could spoof them.

If you skip this:

- Generated URLs / redirects may stay on `http://` (mixed content, wrong links)
- `request.ip()` may show the proxy’s address instead of the visitor’s

**What to do:** in your app’s `src/app.rs`, inside `.with_middleware(...)`, trust Docker/Coolify private networks:

```rust
.with_middleware(|middleware, _| {
    middleware.trust_proxies([
        "10.0.0.0/8",
        "172.16.0.0/12",
        "192.168.0.0/16",
        "fc00::/7",
    ]);
    // ...web middleware
})
```

`example-app` already includes this. Copy the same into a standalone Laravel for Rust site before deploying behind Coolify.

---

## Deploy this monorepo (`example-app`)

1. Set `APP_PATH: example-app` in `coolify/docker-compose.yml` (and `docker-compose.split.yml` / Dockerfile build args if used).
2. Coolify → Git resource → **this** `coolify-laravel-rust` repository.
3. Build strategy: **Docker Compose**.
4. **Base Directory**: `/`
5. **Docker Compose Location**: `/coolify/docker-compose.yml`
6. Set `APP_KEY`, domain → service **`app`** port **`8000`**.
7. Deploy — [verification checklist](#verification-checklist-example-app).

---

## Deploy with Docker Compose (details)

Mirrors Coolify’s “all-in-one container” Laravel PHP approach, with Compose supplying database and Redis.

Coolify generates `SERVICE_USER_POSTGRES` / `SERVICE_PASSWORD_POSTGRES` from the Compose file. The app’s `DATABASE_URL` points at the bundled `postgres` service by default.

### Optional: Reverb

Enable the `reverb` Cargo feature on `laravel-rust` so `reverb:start` is compiled into the binary, then:

```ini
ENABLE_REVERB=true
BROADCAST_CONNECTION=reverb
REVERB_APP_ID=...
REVERB_APP_KEY=...
REVERB_APP_SECRET=...
REVERB_HOST=<reverb public hostname>
REVERB_PORT=443
REVERB_SCHEME=https
```

Set matching **build args** so Echo is compiled correctly (Vite inlines `VITE_*` at build time):

```ini
VITE_REVERB_APP_KEY=<same as REVERB_APP_KEY>
VITE_REVERB_HOST=<same as REVERB_HOST>
VITE_REVERB_PORT=443
VITE_REVERB_SCHEME=https
BUILD_SSR=false
```

Redeploy after changing `VITE_*` so the frontend rebuilds.

### Optional: Inertia SSR

```ini
BUILD_SSR=true
INERTIA_SSR=true
INERTIA_SSR_URL=http://127.0.0.1:13714
```

`BUILD_SSR` must be `true` at image build time so `bootstrap/ssr/` is produced. At runtime, supervisord starts `node bootstrap/ssr/app.js` when `INERTIA_SSR=true`.

### Cache / queue / database knobs

| Concern | Default in Compose | How to change |
| --- | --- | --- |
| Database | Bundled Postgres 17 via `DATABASE_URL` | Edit Compose to `${DATABASE_URL}` and point at a Coolify Postgres/MySQL resource |
| Cache | `CACHE_STORE=redis` → bundled Redis | Set `CACHE_STORE=database` (or another supported store) |
| Queue | `QUEUE_CONNECTION=redis` | Set `QUEUE_CONNECTION=database` or external Redis `REDIS_URL` |
| Session | `SESSION_DRIVER=database` | Or `redis` when sharing Redis |

Redis URL defaults to `redis://redis:6379`. Override with `REDIS_URL` for an external Coolify Redis/KeyDB resource.

## Deploy with Dockerfile only

Use this when Postgres and Redis are **separate Coolify resources** (same pattern as the PHP Laravel env section).

1. New Git resource → **your** app repo → Build strategy **Dockerfile**.
2. **Base Directory**: `/`
3. **Dockerfile Location**: `/coolify/Dockerfile`
4. **Ports Exposes**: `8000` (add `8080` when Reverb is enabled)
5. Build args as needed: `BUILD_SSR`, `VITE_REVERB_*` (and `APP_PATH=example-app` only for this monorepo)
6. Environment (minimum):

```bash
APP_ENV=production
APP_DEBUG=false
APP_KEY=
APP_URL=https://your-domain
SERVER_HOST=0.0.0.0
SERVER_PORT=8000

DATABASE_URL=postgres://user:pass@host:5432/laravel
REDIS_URL=redis://host:6379

CACHE_STORE=redis
QUEUE_CONNECTION=redis
SESSION_DRIVER=database

RUN_MIGRATIONS=true
ENABLE_QUEUE=true
ENABLE_SCHEDULER=true
ENABLE_REVERB=false
INERTIA_SSR=false
```

Create the database and Redis resources in Coolify first, then paste their connection strings.

## Split process Compose

[`docker-compose.split.yml`](docker-compose.split.yml) runs web, queue, scheduler, reverb, and SSR as separate services from the same image. Use it when you want to scale workers independently. Point Coolify’s Compose location at `/coolify/docker-compose.split.yml`, domain → service **`web`** port `8000`, and Reverb domain → service **`reverb`** port `8080`.

When SSR is a separate service, set:

```ini
INERTIA_SSR=true
INERTIA_SSR_URL=http://ssr:13714
BUILD_SSR=true
```

## Local image smoke test

Standalone app repo (after copying `coolify/`):

```sh
docker build -f coolify/Dockerfile --build-arg BUILD_SSR=false -t my-laravel-rust:local .
docker compose -f coolify/docker-compose.yml up --build
```

This monorepo:

```sh
docker build -f coolify/Dockerfile --build-arg APP_PATH=example-app --build-arg BUILD_SSR=false -t coolify-laravel-rust:local .
docker compose -f coolify/docker-compose.yml up --build
```

Generate an `APP_KEY` before the app container will boot cleanly:

```sh
cargo run -- key:generate --show
```

## Verification checklist (`example-app`)

| Check | Expect |
| --- | --- |
| `GET /up` | 200 |
| `/demos/queue` | Job completes while queue worker runs |
| `/demos/reverb` | Live ping when Reverb + `BROADCAST_CONNECTION=reverb` |
| `/demos/ssr` | SSR marker in View Source when SSR enabled |
| `/posts` | CRUD + queued `ProcessPost` |
| Logs | `posts:stats` hourly via `schedule:work` |

For your own site, replace demo URLs with your health check, queue, and realtime smoke tests.
