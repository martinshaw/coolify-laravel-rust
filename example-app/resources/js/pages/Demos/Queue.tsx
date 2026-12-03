import { Form } from '@inertiajs/react';
import { useEchoPublic } from '@laravel/echo-react';
import { useState } from 'react';

import PageHeader from '../../components/PageHeader';
import AppLayout from '../../layouts/AppLayout';

interface QueueRun {
    id: number;
    status: string;
    message: string;
    started_at: string | null;
    finished_at: string | null;
    created_at: string;
}

interface Props {
    queueConnection: string;
    runs: QueueRun[];
}

type QueueRunUpdatedPayload = {
    queue_run_id: number;
    status: string;
};

function statusClass(status: string) {
    if (status === 'completed') {
        return 'status-pill bg-emerald-100 text-emerald-800';
    }
    if (status === 'running') {
        return 'status-pill bg-amber-100 text-amber-900';
    }
    return 'status-pill bg-stone-100 text-stone-700';
}

export default function Queue({ queueConnection, runs }: Props) {
    const [notice, setNotice] = useState<string | null>(null);

    useEchoPublic<QueueRunUpdatedPayload>('demo', '.queue_run.updated', (event) => {
        setNotice(`Live: queue run #${event.queue_run_id} is now ${event.status}`);
    });

    return (
        <AppLayout>
            <PageHeader
                title="Queue workers"
                description={
                    <>
                        Dispatch <code className="rounded bg-black/5 px-1.5 py-0.5">CompleteQueueRun</code>. With{' '}
                        <code className="rounded bg-black/5 px-1.5 py-0.5">laravel dev</code> the worker advances status
                        after ~2 seconds.
                    </>
                }
            />

            <p className="mb-4 text-sm text-[var(--color-muted)]">
                QUEUE_CONNECTION: <span className="font-medium text-[var(--color-ink)]">{queueConnection}</span>
            </p>

            {notice ? <p className="notice-live mb-5">{notice}</p> : null}

            <Form action="/demos/queue/runs" method="post" className="panel mb-6 space-y-3 p-5">
                {({ errors, processing }) => (
                    <>
                        <div>
                            <label htmlFor="message" className="block text-sm font-medium">
                                Job message
                            </label>
                            <input
                                id="message"
                                name="message"
                                defaultValue="Process me on the queue"
                                className="field-input"
                            />
                            {errors.message ? (
                                <p className="mt-1 text-sm text-[var(--color-accent)]">{errors.message}</p>
                            ) : null}
                        </div>
                        <button type="submit" disabled={processing} className="btn-primary">
                            Dispatch queue run
                        </button>
                    </>
                )}
            </Form>

            {runs.length === 0 ? (
                <p className="text-sm text-[var(--color-muted)]">No runs yet.</p>
            ) : (
                <ul className="panel divide-y divide-[var(--color-line)] overflow-hidden">
                    {runs.map((run) => (
                        <li key={run.id} className="flex items-start justify-between gap-4 px-4 py-3.5 text-sm">
                            <div>
                                <p className="font-medium">
                                    #{run.id} — {run.message}
                                </p>
                                <p className="mt-0.5 font-mono text-xs text-[var(--color-muted)]">
                                    started {run.started_at ?? '—'} · finished {run.finished_at ?? '—'}
                                </p>
                            </div>
                            <span className={statusClass(run.status)}>{run.status}</span>
                        </li>
                    ))}
                </ul>
            )}
        </AppLayout>
    );
}
