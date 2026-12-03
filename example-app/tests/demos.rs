use app::events::DemoPing;
use app::jobs::CompleteQueueRun;
use app::models::QueueRun;
use laravel::testing::prelude::*;
use laravel::{event, queue};

#[laravel::test]
async fn the_demos_index_renders(app: Application) {
    app.get("/demos")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Demos/Index");
}

#[laravel::test]
async fn the_ssr_demo_renders_its_configuration_and_marker(app: Application) {
    app.get("/demos/ssr")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Demos/Ssr")
        .equals("ssrEnabled", false)
        .equals("ssrURL", "http://127.0.0.1:13714")
        .satisfies("marker", |marker: String| marker.starts_with("ssr-marker-"));
}

#[laravel::test]
async fn the_reverb_demo_renders_the_broadcast_configuration(app: Application) {
    app.get("/demos/reverb")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Demos/Reverb")
        .equals("broadcastConnection", "discard");
}

#[laravel::test]
async fn pinging_reverb_dispatches_a_broadcast_event(app: Application) {
    let events = event::fake();

    app.post("/demos/reverb/pings")
        .form([("message", "Hello Reverb")])
        .await
        .assert_redirect_to("/demos/reverb");

    events.assert_dispatched_where::<DemoPing>(|event| event.message == "Hello Reverb");
}

#[laravel::test]
async fn pinging_reverb_requires_a_message(app: Application) {
    app.post("/demos/reverb/pings")
        .from("/demos/reverb")
        .form([("message", "")])
        .await
        .assert_redirect_back_with_errors(&["message"]);
}

#[laravel::test]
async fn the_queue_demo_lists_recent_runs(app: Application) -> laravel::Result<()> {
    let run = QueueRun::factory().create().await?;

    app.get("/demos/queue")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Demos/Queue")
        .equals("runs.0.id", run.id)
        .equals("runs.0.status", "pending");

    Ok(())
}

#[laravel::test]
async fn dispatching_a_queue_run_pushes_its_job(app: Application) -> laravel::Result<()> {
    let queue = queue::fake();

    app.post("/demos/queue/runs")
        .form([("message", "Process me")])
        .await
        .assert_redirect_to("/demos/queue");

    let run = QueueRun::query()
        .filter(QueueRun::message.eq("Process me"))
        .first_or_fail()
        .await?;

    app.assert_database_has("queue_runs", json!({ "id": run.id, "status": "pending" }))
        .await;

    queue.assert_pushed_where::<CompleteQueueRun>(|job| job.queue_run_id == run.id);

    Ok(())
}
