import { Form } from '@inertiajs/react';
import { useConnectionStatus, useEchoPublic } from '@laravel/echo-react';
import { useState } from 'react';

import PageHeader from '../../components/PageHeader';
import AppLayout from '../../layouts/AppLayout';

interface Props {
    broadcastConnection: string;
    reverbURL: string;
    reverbAppID: string;
    reverbKeyConfigured: boolean;
}

type PingPayload = {
    message: string;
    sent_at: string;
};

export default function Reverb({ broadcastConnection, reverbURL, reverbAppID, reverbKeyConfigured }: Props) {
    const [pings, setPings] = useState<PingPayload[]>([]);
    const [status, setStatus] = useState('Waiting for Echo to connect…');
    const connectionStatus = useConnectionStatus();

    useEchoPublic<PingPayload>('demo', '.demo.ping', (event) => {
        setPings((current) => [event, ...current].slice(0, 20));
        setStatus(`Received ping at ${new Date().toLocaleTimeString()}`);
    });

    return (
        <AppLayout>
            <PageHeader
                title="Reverb"
                description="Dispatch a broadcast event, let the queue deliver it to Reverb, and receive it here via Echo."
            />

            <dl className="panel mb-5 grid gap-4 px-5 py-5 text-sm sm:grid-cols-2">
                <div>
                    <dt className="text-xs font-medium tracking-wide text-[var(--color-muted)] uppercase">
                        BROADCAST_CONNECTION
                    </dt>
                    <dd
                        className={`mt-1 font-medium ${broadcastConnection === 'reverb' ? 'text-emerald-700' : 'text-amber-700'}`}
                    >
                        {broadcastConnection}
                    </dd>
                </div>
                <div>
                    <dt className="text-xs font-medium tracking-wide text-[var(--color-muted)] uppercase">
                        Reverb URL
                    </dt>
                    <dd className="mt-1 font-mono text-xs text-[var(--color-muted)]">
                        {reverbURL || 'not configured'}
                    </dd>
                </div>
                <div>
                    <dt className="text-xs font-medium tracking-wide text-[var(--color-muted)] uppercase">App ID</dt>
                    <dd className="mt-1">{reverbAppID || 'missing'}</dd>
                </div>
                <div>
                    <dt className="text-xs font-medium tracking-wide text-[var(--color-muted)] uppercase">App key</dt>
                    <dd className="mt-1">{reverbKeyConfigured ? 'configured' : 'missing'}</dd>
                </div>
            </dl>

            <p className="notice-live mb-5">
                Echo: <strong>{connectionStatus}</strong> · {status}
            </p>

            <Form action="/demos/reverb/pings" method="post" className="panel mb-6 space-y-3 p-5">
                {({ errors, processing }) => (
                    <>
                        <div>
                            <label htmlFor="message" className="block text-sm font-medium">
                                Ping message
                            </label>
                            <input
                                id="message"
                                name="message"
                                defaultValue="Hello from Reverb"
                                className="field-input"
                            />
                            {errors.message ? (
                                <p className="mt-1 text-sm text-[var(--color-accent)]">{errors.message}</p>
                            ) : null}
                        </div>
                        <button type="submit" disabled={processing} className="btn-primary">
                            Broadcast ping
                        </button>
                    </>
                )}
            </Form>

            <div>
                <h2 className="text-sm font-medium tracking-wide text-[var(--color-muted)] uppercase">
                    Received pings
                </h2>
                {pings.length === 0 ? (
                    <p className="mt-3 text-sm text-[var(--color-muted)]">
                        None yet — open a second tab to this page for a clearer demo.
                    </p>
                ) : (
                    <ul className="panel mt-3 divide-y divide-[var(--color-line)] overflow-hidden">
                        {pings.map((ping, index) => (
                            <li key={`${ping.sent_at}-${index}`} className="px-4 py-3 text-sm">
                                <p className="font-medium">{ping.message}</p>
                                <p className="font-mono text-xs text-[var(--color-muted)]">{ping.sent_at}</p>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <ol className="mt-8 list-decimal space-y-1.5 pl-5 text-sm text-[var(--color-muted)]">
                <li>
                    Ensure <code className="rounded bg-black/5 px-1.5 py-0.5">BROADCAST_CONNECTION=reverb</code> and
                    Reverb keys in <code className="rounded bg-black/5 px-1.5 py-0.5">.env</code>.
                </li>
                <li>
                    Run <code className="rounded bg-black/5 px-1.5 py-0.5">laravel reverb:start</code> beside{' '}
                    <code className="rounded bg-black/5 px-1.5 py-0.5">laravel dev</code>.
                </li>
                <li>Broadcast a ping — this tab (and any other open demo tab) should receive it live.</li>
            </ol>
        </AppLayout>
    );
}
