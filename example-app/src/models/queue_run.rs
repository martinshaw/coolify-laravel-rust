use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

#[model]
pub struct QueueRun {
    pub id: u64,
    pub status: String,
    pub message: String,
    pub started_at: Option<Timestamp>,
    pub finished_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(QueueRun)]
pub struct QueueRunFactory;

impl QueueRunFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<QueueRun> {
        create!(QueueRun {
            status: "pending",
            message: fake.sentence(),
        })
    }

    pub fn completed(self) -> Self {
        self.state(|run, _| {
            run.status("completed")
                .started_at(laravel::now())
                .finished_at(laravel::now())
        })
    }
}
