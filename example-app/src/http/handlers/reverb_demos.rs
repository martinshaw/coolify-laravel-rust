use laravel::config::broadcasting::{ConnectionConfig, Reverb};
use laravel::inertia::{self, Page, props};

pub async fn show() -> Page {
    let config = laravel::config();
    let reverb = match config.broadcasting.connections.get("reverb") {
        Some(ConnectionConfig::Reverb(reverb)) => Some(reverb),
        _ => None,
    };

    inertia::render(
        "Demos/Reverb",
        props! {
            broadcastConnection => config.broadcasting.default.clone(),
            reverbURL => reverb.map(|reverb: &Reverb| reverb.endpoint.clone()).unwrap_or_default(),
            reverbAppID => reverb.map(|reverb: &Reverb| reverb.app_id.clone()).unwrap_or_default(),
            reverbKeyConfigured => reverb.is_some_and(|reverb: &Reverb| !reverb.key.is_empty()),
        },
    )
}
