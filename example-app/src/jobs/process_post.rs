use laravel::model::update;
use laravel::queue::{Queueable, job};

use crate::events::PostProcessed;
use crate::models::Post;

#[derive(Queueable)]
pub struct ProcessPost {
    pub post_id: u64,
}

#[job]
impl ProcessPost {
    pub async fn handle(self) -> laravel::Result<()> {
        let mut post = Post::find_or_fail(self.post_id).await?;

        update!(post {
            processed_at: laravel::now()
        })
        .await?;

        PostProcessed { post_id: post.id }.dispatch().await?;

        Ok(())
    }
}
