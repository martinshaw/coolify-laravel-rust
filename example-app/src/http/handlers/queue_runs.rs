use laravel::inertia;
use laravel::model::create;
use laravel::prelude::*;

use crate::http::handlers::queue_demos;
use crate::jobs::CompleteQueueRun;
use crate::models::QueueRun;

#[laravel::input(fills = QueueRun)]
#[validate(anyone)]
pub struct StoreQueueRun {
    #[validate(required, max_length(255))]
    pub message: String,
}

pub async fn store(Valid(input): Valid<StoreQueueRun>) -> laravel::Result<Redirect> {
    let run = create!(QueueRun {
        status: "pending",
        ..input
    })
    .await?;

    CompleteQueueRun { queue_run_id: run.id }.dispatch().await?;

    inertia::flash(
        "toast",
        "Queue run dispatched. Watch status move pending → running → completed.",
    )?;

    Ok(redirect!(queue_demos::show))
}
