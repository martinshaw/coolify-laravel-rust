use laravel::inertia::{self, Page, props};
use laravel::str;

/// Where `npm run ssr` serves the Inertia SSR bundle...
const SSR_URL: &str = "http://127.0.0.1:13714";

pub async fn show() -> Page {
    inertia::render(
        "Demos/Ssr",
        props! {
            ssrEnabled => laravel::config().inertia.ssr,
            ssrURL => SSR_URL,
            marker => format!("ssr-marker-{}", str::random(16)),
            renderedAt => laravel::now().timestamp(),
        },
    )
}
