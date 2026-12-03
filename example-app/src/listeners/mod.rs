use laravel::event::{Event, listener};

use crate::events::PostCreated;

#[listener]
pub async fn log_post_created(event: Event<PostCreated>) {
    tracing::info!(id = event.post_id, title = event.title, "Post created");
}
