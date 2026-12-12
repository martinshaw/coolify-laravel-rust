use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("posts", |table| {
            table.id();
            table.string("title");
            table.text("body");
            table.timestamp("processed_at").nullable();
            table.timestamps();
        })
        .await
}
