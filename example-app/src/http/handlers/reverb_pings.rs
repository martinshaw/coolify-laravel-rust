use laravel::inertia;
use laravel::prelude::*;

use crate::events::DemoPing;
use crate::http::handlers::reverb_demos;

#[laravel::input]
#[validate(anyone)]
pub struct StorePing {
    #[validate(required, max_length(255))]
    pub message: String,
}

pub async fn store(Valid(input): Valid<StorePing>) -> laravel::Result<Redirect> {
    DemoPing {
        message: input.message,
        sent_at: laravel::now().timestamp(),
    }
    .dispatch()
    .await?;

    inertia::flash("toast", "Ping broadcast dispatched (queue delivers it to Reverb).")?;

    Ok(redirect!(reverb_demos::show))
}
