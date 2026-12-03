use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;
use laravel::routing::resource;

use crate::http::handlers::{demos, posts, queue_demos, queue_runs, reverb_demos, reverb_pings, ssr_demos, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);

    resource!(posts);

    route.get("/demos", demos::index);
    route.get("/demos/ssr", ssr_demos::show);
    route.get("/demos/reverb", reverb_demos::show);
    route.post("/demos/reverb/pings", reverb_pings::store);
    route.get("/demos/queue", queue_demos::show);
    route.post("/demos/queue/runs", queue_runs::store);

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
