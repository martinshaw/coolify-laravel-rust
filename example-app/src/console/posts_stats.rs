use laravel::console::{Console, command};

use crate::models::Post;

/// Print post counts for Coolify / ops checks...
#[command("posts:stats")]
async fn posts_stats(console: &mut Console) -> laravel::Result<()> {
    let total = Post::query().count().await?;
    let processed = Post::query().filter(Post::processed_at.is_not_null()).count().await?;

    console.success(format!(
        "posts total={total} processed={processed} pending={}",
        total - processed
    ));

    Ok(())
}
