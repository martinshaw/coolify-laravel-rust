use app::events::PostCreated;
use app::http::handlers::posts;
use app::jobs::ProcessPost;
use app::listeners::log_post_created;
use app::models::Post;
use laravel::testing::prelude::*;
use laravel::{event, queue};

#[laravel::test]
async fn users_can_list_posts(app: Application) -> laravel::Result<()> {
    let post = Post::factory().create().await?;

    app.get("/posts")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Posts/Index")
        .equals("posts.0.id", post.id)
        .equals("posts.0.title", &post.title);

    Ok(())
}

#[laravel::test]
async fn users_can_view_a_post(app: Application) -> laravel::Result<()> {
    let post = Post::factory().create().await?;

    app.get(route!(posts::show, &post)?)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Posts/Show")
        .equals("post.id", post.id)
        .equals("post.title", &post.title);

    Ok(())
}

#[laravel::test]
async fn users_can_create_a_post(app: Application) -> laravel::Result<()> {
    let events = event::fake();
    let queue = queue::fake();

    app.post("/posts")
        .form([("title", "Hello Laravel Rust"), ("body", "A demo post body.")])
        .await
        .assert_redirect();

    let post = Post::query()
        .filter(Post::title.eq("Hello Laravel Rust"))
        .first_or_fail()
        .await?;

    app.assert_database_has(
        "posts",
        json!({ "id": post.id, "title": "Hello Laravel Rust", "body": "A demo post body." }),
    )
    .await;

    events.assert_dispatched_where::<PostCreated>(|event| {
        event.post_id == post.id && event.title == "Hello Laravel Rust"
    });

    queue.assert_pushed_where::<ProcessPost>(|job| job.post_id == post.id);

    Ok(())
}

#[laravel::test]
async fn creating_a_post_requires_a_title_and_body(app: Application) {
    app.post("/posts")
        .from("/posts/create")
        .form([("title", ""), ("body", "")])
        .await
        .assert_redirect_back_with_errors(&["title", "body"]);
}

#[laravel::test]
async fn users_can_update_a_post(app: Application) -> laravel::Result<()> {
    let post = Post::factory().create().await?;

    app.put(route!(posts::show, &post)?)
        .form([("title", "Updated title"), ("body", "Updated body")])
        .await
        .assert_redirect_to(route!(posts::show, &post)?);

    app.assert_database_has(
        "posts",
        json!({ "id": post.id, "title": "Updated title", "body": "Updated body" }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn users_can_delete_a_post(app: Application) -> laravel::Result<()> {
    let post = Post::factory().create().await?;

    app.delete(route!(posts::show, &post)?)
        .await
        .assert_redirect_to(route!(posts::index)?);

    app.assert_database_missing("posts", json!({ "id": post.id })).await;

    Ok(())
}

#[laravel::test]
async fn the_post_created_listener_logs_the_post(app: Application) -> laravel::Result<()> {
    app.listener(
        log_post_created,
        PostCreated {
            post_id: 42,
            title: "Listener demo".into(),
        },
    )
    .await
}

#[laravel::test]
async fn the_posts_stats_command_counts_posts(app: Application) -> laravel::Result<()> {
    Post::factory().create().await?;
    Post::factory().processed().create().await?;

    app.command("posts:stats")
        .await
        .assert_successful()
        .assert_error_output_contains("posts total=2 processed=1 pending=1");

    Ok(())
}
