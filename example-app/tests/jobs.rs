use app::events::{PostProcessed, QueueRunUpdated};
use app::jobs::{CompleteQueueRun, ProcessPost};
use app::models::{Post, QueueRun};
use laravel::event;
use laravel::testing::prelude::*;

#[laravel::test]
async fn processing_a_post_marks_it_processed(app: Application) -> laravel::Result<()> {
    let post = Post::factory().create().await?;
    let events = event::fake();

    app.job(ProcessPost { post_id: post.id }).await.assert_succeeded();

    let post = Post::find_or_fail(post.id).await?;
    assert!(post.processed_at.is_some());

    events.assert_dispatched_where::<PostProcessed>(|event| event.post_id == post.id);

    Ok(())
}

#[laravel::test]
async fn completing_a_queue_run_moves_it_through_each_status(app: Application) -> laravel::Result<()> {
    let run = QueueRun::factory().create().await?;
    let events = event::fake();

    app.job(CompleteQueueRun { queue_run_id: run.id })
        .await
        .assert_succeeded();

    let run = QueueRun::find_or_fail(run.id).await?;
    assert_eq!(run.status, "completed");
    assert!(run.started_at.is_some());
    assert!(run.finished_at.is_some());

    events
        .assert_dispatched_where::<QueueRunUpdated>(|event| event.queue_run_id == run.id && event.status == "running");

    events.assert_dispatched_where::<QueueRunUpdated>(|event| {
        event.queue_run_id == run.id && event.status == "completed"
    });

    Ok(())
}
