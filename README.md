# Coolify + Laravel for Rust

Monorepo for [Coolify](https://coolify.io) packaging + a demo [Laravel for Rust](https://laravel.com/rust) app.

| Path | Purpose |
| --- | --- |
| [`coolify/`](coolify/) | **Reusable** Docker / Compose / supervisord template to host any Laravel for Rust site on Coolify |
| [`example-app/`](example-app/) | Demo app used to develop and validate that template |

**Releases:** tags match the targeted `laravel-rust` crate version in `example-app/Cargo.toml` / `Cargo.lock` (currently `0.3.0`).

Coolify should usually point at **your application’s GitHub repo** (after you copy `coolify/` into it), not at this monorepo. Use this repo to try the stack and to copy the template from.

Framework reference: **[https://laravel.com/rust](https://laravel.com/rust)**.

## Use `coolify/` on a separate Laravel for Rust repo

Full steps: **[`coolify/README.md`](coolify/README.md#use-with-a-separate-github-repo)**.

Short version:

1. Copy the `coolify/` directory into your app’s repo and commit it:

   ```sh
   cp -R coolify /path/to/your-app/coolify
   ```

2. In your app’s `src/app.rs`, trust Coolify/Docker proxies ([why / what to paste](coolify/README.md#listening-and-proxies-behind-coolify)).

3. In Coolify, create a resource from **your** GitHub repository (not this monorepo):
   - Build strategy: **Docker Compose**
   - Base Directory: `/`
   - Compose file: `/coolify/docker-compose.yml`
   - Set `APP_KEY`, domain → service `app` port `8000`
   - Deploy

Env checklist: [`coolify/env.example`](coolify/env.example).

## Deploy *this* monorepo (template validation)

1. Set `APP_PATH: example-app` in `coolify/docker-compose.yml` (and `docker-compose.split.yml` if used).
2. Git resource → this repo → **Docker Compose**
3. Base Directory `/`, Compose file `/coolify/docker-compose.yml`
4. Set `APP_KEY`, domain → service `app` port `8000`
5. Deploy and hit `/up`, `/demos/*`, `/posts`

Details, Reverb/SSR toggles, Dockerfile-only and split Compose: [`coolify/README.md`](coolify/README.md).

## CI

GitHub Actions [`.github/workflows/test.yml`](.github/workflows/test.yml) runs on pushes and PRs to `main`:

- `example-app`: `cargo clippy` and `cargo test` (Postgres service)
- `example-app`: `npm ci` + `npm run types:check`

## Local development (example-app)

```sh
cd example-app
cp .env.example .env   # if needed
# Install Rust via rustup if needed: https://laravel.com/rust
cargo fetch
npm install
laravel key:generate   # or: cargo run -- key:generate
laravel migrate        # Postgres recommended
laravel dev            # server + queue + Vite
# optional: laravel reverb:start
```

Prefer the [Laravel CLI](https://laravel.com/rust) (`~/.laravel/bin/laravel`) over Herd’s older `laravel` installer when scaffolding or running commands.
