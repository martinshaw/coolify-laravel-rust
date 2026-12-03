import { Link, usePage } from '@inertiajs/react';
import { useEchoPublic } from '@laravel/echo-react';
import { useState } from 'react';

import PageHeader from '../../components/PageHeader';
import AppLayout from '../../layouts/AppLayout';

interface Post {
    id: number;
    title: string;
    body: string;
    processed_at: string | null;
    created_at: string;
}

interface Props {
    posts: Post[];
}

type PostCreatedPayload = {
    post_id: number;
    title: string;
};

export default function Index({ posts }: Props) {
    const [notice, setNotice] = useState<string | null>(null);
    const page = usePage();

    useEchoPublic<PostCreatedPayload>('posts', '.post.created', (event) => {
        setNotice(`Live: “${event.title}” was created (id ${event.post_id}).`);
    });

    useEchoPublic('posts', '.post.processed', () => {
        setNotice('Live: a post finished queue processing.');
    });

    return (
        <AppLayout>
            <p className="mb-2 text-sm text-[var(--color-muted)]">
                <Link href="/demos" className="hover:text-[var(--color-ink)]">
                    Stack demos
                </Link>
                <span className="mx-2 opacity-50">/</span>
                CRUD app
            </p>
            <PageHeader
                title="CRUD app"
                description="Posts resource with queues, events, and WebSocket broadcasts. Live props refresh when Reverb is running."
                action={
                    <Link href="/posts/create" className="btn-primary">
                        New post
                    </Link>
                }
            />

            {notice ? <p className="notice-live mb-5">{notice}</p> : null}

            {posts.length === 0 ? (
                <p className="panel px-4 py-8 text-center text-sm text-[var(--color-muted)]">
                    No posts yet.{' '}
                    <Link href="/posts/create" className="font-medium text-[var(--color-accent)] hover:underline">
                        Create one
                    </Link>{' '}
                    to exercise the stack.
                </p>
            ) : (
                <ul className="panel divide-y divide-[var(--color-line)] overflow-hidden">
                    {posts.map((post) => (
                        <li
                            key={post.id}
                            className="flex items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-white/70"
                        >
                            <div>
                                <Link
                                    href={`/posts/${post.id}`}
                                    className="font-medium text-[var(--color-ink)] hover:text-[var(--color-accent)]"
                                >
                                    {post.title}
                                </Link>
                                <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                                    {post.processed_at ? 'Processed by queue' : 'Pending queue processing'}
                                </p>
                            </div>
                            <Link
                                href={`/posts/${post.id}/edit`}
                                className="text-sm text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                            >
                                Edit
                            </Link>
                        </li>
                    ))}
                </ul>
            )}

            <p className="mt-6 font-mono text-[0.7rem] tracking-wide text-[var(--color-muted)]/70">
                inertia · {String(page.component)}
            </p>
        </AppLayout>
    );
}
