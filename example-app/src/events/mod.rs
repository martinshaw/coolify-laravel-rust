use laravel::event::Event;
use laravel::time::Timestamp;

#[derive(Event)]
#[event(broadcast(public = "posts", name = "post.created"))]
pub struct PostCreated {
    pub post_id: u64,
    pub title: String,
}

#[derive(Event)]
#[event(broadcast(public = "posts", name = "post.processed"))]
pub struct PostProcessed {
    pub post_id: u64,
}

#[derive(Event)]
#[event(broadcast(public = "demo", name = "demo.ping"))]
pub struct DemoPing {
    pub message: String,
    pub sent_at: Timestamp,
}

#[derive(Event)]
#[event(broadcast(public = "demo", name = "queue_run.updated"))]
pub struct QueueRunUpdated {
    pub queue_run_id: u64,
    pub status: String,
}
