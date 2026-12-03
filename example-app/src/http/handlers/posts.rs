use laravel::broadcast::Channel;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::events::{PostCreated, PostProcessed};
use crate::jobs::ProcessPost;
use crate::models::Post;

#[laravel::input(fills = Post)]
#[validate(anyone)]
pub struct StorePost {
    #[validate(required, max_length(255))]
    pub title: String,
    #[validate(required)]
    pub body: String,
}

pub async fn index() -> laravel::Result<Page> {
    let posts = Post::query()
        .latest(Post::created_at)
        .order_by(Post::id.desc())
        .get()
        .await?;

    Ok(inertia::render(
        "Posts/Index",
        props! {
            posts => inertia::live(posts, inertia::on_channel::<PostCreated>(Channel::public("posts")?))
                .live(inertia::on_channel::<PostProcessed>(Channel::public("posts")?)),
        },
    ))
}

pub async fn create() -> Page {
    inertia::render("Posts/Create", ())
}

pub async fn store(Valid(input): Valid<StorePost>) -> laravel::Result<Redirect> {
    let post = create!(Post { ..input }).await?;

    PostCreated {
        post_id: post.id,
        title: post.title.clone(),
    }
    .dispatch()
    .await?;

    ProcessPost { post_id: post.id }.dispatch().await?;

    inertia::flash("toast", "Post created.")?;

    Ok(redirect!(show, &post))
}

pub async fn show(post: Post) -> laravel::Result<Page> {
    Ok(inertia::render(
        "Posts/Show",
        props! {
            post => inertia::live(post, inertia::on_channel::<PostProcessed>(Channel::public("posts")?)),
        },
    ))
}

pub async fn edit(post: Post) -> Page {
    inertia::render("Posts/Edit", props! { post })
}

pub async fn update(mut post: Post, Valid(input): Valid<StorePost>) -> laravel::Result<Redirect> {
    update!(post { ..input }).await?;

    inertia::flash("toast", "Post updated.")?;

    Ok(redirect!(show, &post))
}

pub async fn destroy(post: Post) -> laravel::Result<Redirect> {
    post.delete().await?;

    inertia::flash("toast", "Post deleted.")?;

    Ok(redirect!(index))
}
