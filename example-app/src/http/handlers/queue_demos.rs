use laravel::broadcast::Channel;
use laravel::inertia::{self, Page, props};

use crate::events::QueueRunUpdated;
use crate::models::QueueRun;

pub async fn show() -> laravel::Result<Page> {
    let runs = QueueRun::query()
        .latest(QueueRun::created_at)
        .order_by(QueueRun::id.desc())
        .limit(20)
        .get()
        .await?;

    Ok(inertia::render(
        "Demos/Queue",
        props! {
            queueConnection => laravel::config().queue.default.clone(),
            runs => inertia::live(runs, inertia::on_channel::<QueueRunUpdated>(Channel::public("demo")?)),
        },
    ))
}
