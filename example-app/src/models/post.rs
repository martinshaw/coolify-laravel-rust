use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::{Timestamp, ToSpan};

#[model]
pub struct Post {
    pub id: u64,
    pub title: String,
    pub body: String,
    pub processed_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(Post)]
pub struct PostFactory;

impl PostFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Post> {
        create!(Post {
            title: fake.sentence(),
            body: fake.paragraph(),
        })
    }

    pub fn processed(self) -> Self {
        self.state(|post, fake| post.processed_at(fake.past(1.day())))
    }
}
