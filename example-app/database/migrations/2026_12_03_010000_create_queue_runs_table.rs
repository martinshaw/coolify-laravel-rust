use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("queue_runs", |table| {
            table.id();
            table.string("status");
            table.string("message");
            table.timestamp("started_at").nullable();
            table.timestamp("finished_at").nullable();
            table.timestamps();
        })
        .await
}
