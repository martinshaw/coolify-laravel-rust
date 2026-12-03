use std::time::Duration;

use laravel::config::app::Environment;
use laravel::model::update;
use laravel::queue::{Queueable, job};

use crate::events::QueueRunUpdated;
use crate::models::QueueRun;

#[derive(Queueable)]
pub struct CompleteQueueRun {
    pub queue_run_id: u64,
}

#[job]
impl CompleteQueueRun {
    pub async fn handle(self) -> laravel::Result<()> {
        let mut run = QueueRun::find_or_fail(self.queue_run_id).await?;

        update!(run {
            status: "running",
            started_at: laravel::now()
        })
        .await?;

        QueueRunUpdated {
            queue_run_id: run.id,
            status: run.status.clone(),
        }
        .dispatch()
        .await?;

        // The pause is what makes the status visibly move in the browser, so tests skip it...
        if !matches!(laravel::config().app.env, Environment::Testing) {
            tokio::time::sleep(Duration::from_secs(2)).await;
        }

        update!(run {
            status: "completed",
            finished_at: laravel::now()
        })
        .await?;

        QueueRunUpdated {
            queue_run_id: run.id,
            status: run.status.clone(),
        }
        .dispatch()
        .await?;

        Ok(())
    }
}
