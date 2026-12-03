import { useEffect, useState } from 'react';

import PageHeader from '../../components/PageHeader';
import AppLayout from '../../layouts/AppLayout';

interface Props {
    ssrEnabled: boolean;
    ssrURL: string;
    marker: string;
    renderedAt: string;
}

export default function Ssr({ ssrEnabled, ssrURL, marker, renderedAt }: Props) {
    const [hydratedAt, setHydratedAt] = useState<string | null>(null);
    const [markerInInitialHtml, setMarkerInInitialHtml] = useState<boolean | null>(null);

    useEffect(() => {
        setHydratedAt(new Date().toISOString());
        setMarkerInInitialHtml(document.documentElement.innerHTML.includes(marker));
    }, [marker]);

    return (
        <AppLayout>
            <PageHeader
                title="Inertia SSR"
                description="This page ships a unique marker from Rust. With SSR on, that marker appears in View Source before JavaScript runs."
            />

            <dl className="panel grid gap-4 px-5 py-5 text-sm sm:grid-cols-2">
                <div>
                    <dt className="text-xs font-medium tracking-wide text-[var(--color-muted)] uppercase">
                        INERTIA_SSR
                    </dt>
                    <dd className={`mt-1 font-medium ${ssrEnabled ? 'text-emerald-700' : 'text-amber-700'}`}>
                        {ssrEnabled ? 'enabled' : 'disabled (CSR only)'}
                    </dd>
                </div>
                <div>
                    <dt className="text-xs font-medium tracking-wide text-[var(--color-muted)] uppercase">SSR URL</dt>
                    <dd className="mt-1 font-mono text-xs text-[var(--color-muted)]">{ssrURL}</dd>
                </div>
                <div>
                    <dt className="text-xs font-medium tracking-wide text-[var(--color-muted)] uppercase">
                        Server renderedAt
                    </dt>
                    <dd className="mt-1 font-mono text-xs text-[var(--color-muted)]">{renderedAt}</dd>
                </div>
                <div>
                    <dt className="text-xs font-medium tracking-wide text-[var(--color-muted)] uppercase">
                        Client hydratedAt
                    </dt>
                    <dd className="mt-1 font-mono text-xs text-[var(--color-muted)]">{hydratedAt ?? 'hydrating…'}</dd>
                </div>
                <div className="sm:col-span-2">
                    <dt className="text-xs font-medium tracking-wide text-[var(--color-muted)] uppercase">
                        Marker in document HTML
                    </dt>
                    <dd className="mt-1">
                        {markerInInitialHtml === null
                            ? 'checking…'
                            : markerInInitialHtml
                              ? 'yes — present after load (expected with SSR or Inertia JSON in page)'
                              : 'no — unexpected'}
                    </dd>
                </div>
            </dl>

            <p
                id="ssr-demo-marker"
                data-ssr-marker={marker}
                className="mt-4 rounded-xl border border-dashed border-[var(--color-line)] bg-white/60 px-4 py-3 font-mono text-xs text-[var(--color-ink)]"
            >
                {marker}
            </p>

            <div className="mt-8 text-sm text-[var(--color-muted)]">
                <p className="font-medium text-[var(--color-ink)]">How to verify</p>
                <ol className="mt-2 list-decimal space-y-1.5 pl-5">
                    <li>
                        Set <code className="rounded bg-black/5 px-1.5 py-0.5">INERTIA_SSR=true</code> in{' '}
                        <code className="rounded bg-black/5 px-1.5 py-0.5">.env</code>.
                    </li>
                    <li>
                        Run <code className="rounded bg-black/5 px-1.5 py-0.5">npm run build:ssr</code> then{' '}
                        <code className="rounded bg-black/5 px-1.5 py-0.5">npm run ssr</code>.
                    </li>
                    <li>Hard-refresh and View Source — search for the marker in the HTML body.</li>
                </ol>
            </div>
        </AppLayout>
    );
}
