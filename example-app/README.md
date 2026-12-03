# example-app

Laravel for Rust demo app inside the `coolify-laravel-rust` monorepo. Public Posts/Stack demos built on [Laravel for Rust](https://laravel.com/rust) (beta) to validate a Coolify template and explore the framework: queues, broadcasting/WebSockets, Inertia navigation, optional SSR, events, listeners, and console commands.

Docs used while building: https://laravel.com/rust

## Quick start (local)

1. Copy env and set secrets locally (never commit `.env`):

   ```sh
   cp .env.example .env
   # set APP_KEY (laravel key:generate), DATABASE_URL, and optional Reverb values
   ```

2. Install and migrate:

   ```sh
   cargo fetch
   npm install
   laravel migrate
   # or: cargo run -- migrate
   ```

3. Run the app (HTTP + queue worker + Vite):

   ```sh
   laravel dev
   # or: npm run dev
   ```

4. Open `http://localhost:8000`, then **Stack demos**.

Prefer the [Laravel CLI](https://laravel.com/rust) at `~/.laravel/bin/laravel` if Herd’s older installer shadows `laravel` on your `PATH`.

### Dedicated stack demos

| Demo | URL | What it proves |
| --- | --- | --- |
| CRUD app | `/posts` | Inertia CRUD, validation, events/listeners, queued `ProcessPost` |
| SSR | `/demos/ssr` | `INERTIA_SSR` flag, SSR URL, unique marker for View Source checks |
| Reverb | `/demos/reverb` | Broadcast ping on public `demo` channel; Echo receives `.demo.ping` |
| Queue | `/demos/queue` | Dispatches `CompleteQueueRun`; status pending → running → completed (~2s) |

Hub page: `/demos`.

### Optional realtime (Reverb)

Enable the `reverb` feature on `laravel-rust` in `Cargo.toml` (already on in this demo), then:

```ini
BROADCAST_CONNECTION=reverb
REVERB_APP_ID=...
REVERB_APP_KEY=...
REVERB_APP_SECRET=...
```

```sh
laravel reverb:start
# or: cargo run -- reverb:start
```

Keep `laravel dev` / `npm run dev` running so the **queue worker** can deliver broadcasts. Then open `/demos/reverb` (two tabs) and click **Broadcast ping**.

### Optional Inertia SSR

```ini
INERTIA_SSR=true
```

```sh
npm run build:ssr
npm run ssr   # node bootstrap/ssr/app.js
```

Open `/demos/ssr`, hard-refresh, and View Source for the `ssr-marker-…` string in the HTML.

## What to exercise (Coolify / manual checklist)

| Capability | How to verify |
| --- | --- |
| Health | `GET /up` returns OK |
| Dedicated SSR demo | `/demos/ssr` — enable SSR process; marker present in View Source |
| Dedicated Reverb demo | `/demos/reverb` — `laravel reverb:start` + broadcast ping appears live |
| Dedicated queue demo | `/demos/queue` — dispatch run; status completes while worker is up |
| Inertia navigation | Welcome → Stack demos → CRUD / SSR / Reverb / Queue without full page reloads |
| CRUD + validation | Stack demos → CRUD app; create/update/delete posts; empty create form shows field errors |
| Events + listeners | Creating a post logs `post created` (listener `log_post_created`) |
| Queues (Posts) | New posts start with `processed_at` empty; after worker runs, Show/Index show **Processed by queue** |
| Broadcasting (Posts) | With Reverb: two Posts tabs; create a post — live Echo notice + prop refresh |
| Commands | `laravel posts:stats` prints `total` / `processed` / `pending` |
| Schedule | `posts:stats` is scheduled hourly (`src/console/mod.rs`); run `laravel schedule:list` / `schedule:run` as needed |
| API smoke | `GET /api/version` returns JSON with the framework version |

## Coolify / production process contract

Packaging lives in [`../coolify`](../coolify). This `example-app` is the **validation target** for that template inside the monorepo.

**Own site:** copy `coolify/` into your repo → [Use with a separate GitHub repo](../coolify/README.md#use-with-a-separate-github-repo).

**This demo:** set `APP_PATH: example-app` → [Deploy this monorepo](../coolify/README.md#deploy-this-monorepo-example-app).

| Process | Command / notes |
| --- | --- |
| Web | `./app serve` with `SERVER_HOST=0.0.0.0` (health path `/up`) |
| Queue worker | `./app queue:work` (broadcasts are queued by default) |
| Scheduler | `./app schedule:work` |
| Reverb (optional) | `./app reverb:start` when `ENABLE_REVERB=true` / `BROADCAST_CONNECTION=reverb` |
| SSR (optional) | `node bootstrap/ssr/app.js` after image build with `BUILD_SSR=true` |
| Release | `./app migrate --force` (and `npm run build` / `build:ssr` in the image) |

Required env names are listed in [`.env.example`](.env.example) and [`../coolify/env.example`](../coolify/env.example). Inject secrets in Coolify; do not bake them into the image or git.

## Tests

```sh
cargo test
# or
cargo test posts
```

Needs a reachable Postgres (`DATABASE_URL`); feature tests refresh the database between cases.

Coverage includes Posts CRUD, validation, queue dispatch + `ProcessPost` / `CompleteQueueRun` jobs, demo Reverb pings, `PostCreated` / `PostProcessed` events, the listener, `posts:stats`, and the `/demos/*` pages.

CI runs the same Rust suite (plus `cargo clippy` and `npm run types:check`) via [`.github/workflows/test.yml`](../.github/workflows/test.yml).

## Agent / Cursor helpers

- [`AGENTS.md`](AGENTS.md) — project layout and conventions
- [`.agents/skills/`](.agents/skills/) — task-specific skills (prefer these over guessing APIs)
- Prefer [https://laravel.com/rust](https://laravel.com/rust) and the installed crate docs over the Go sibling

## License

MIT — see [LICENSE.md](LICENSE.md).
