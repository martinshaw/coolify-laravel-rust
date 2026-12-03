mod inspire;
mod posts_stats;

use laravel::schedule::{self, Schedule};

#[schedule::tasks]
fn schedule(schedule: &mut Schedule) {
    schedule.command("inspire").hourly();
    schedule.command("posts:stats").hourly();
}
