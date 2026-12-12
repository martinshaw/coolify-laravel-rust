# coolify-laravel-rust

Monorepo for Coolify + Laravel for Rust.

- App work lives under `example-app/` — load skills from `example-app/.agents/skills/` and prefer `example-app/AGENTS.md`.
- Coolify packaging lives under `coolify/` (Dockerfile, Compose, supervisord, deploy docs). Treat it as a **copy-out template** for other GitHub repos; document the flow in `coolify/README.md` and the root `README.md`.
- Standalone app: copy `coolify/`, connect Coolify to that repo. Monorepo demo: set `APP_PATH` to `example-app`.
- **Framework docs:** always prefer [https://laravel.com/rust](https://laravel.com/rust) and the version-matched Markdown under the installed `laravel-rust` crate (via `example-app/.agents/skills/writing-laravel-rust-apps/scripts/docs-path.sh`). Do not guess APIs from Laravel PHP or the Go sibling.
- **Release tags** must match the `laravel-rust` version resolved in `example-app/Cargo.lock` (currently `0.3.0`). Bump the crate, then tag the same version.
- Do not commit secrets (`.env`); keep placeholders in `.env.example` / `coolify/env.example` only.
