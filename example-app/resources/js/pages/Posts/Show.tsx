import { Form, Link } from '@inertiajs/react';

import PageHeader from '../../components/PageHeader';
import AppLayout from '../../layouts/AppLayout';

interface Post {
    id: number;
    title: string;
    body: string;
    processed_at: string | null;
    created_at: string;
    updated_at: string;
}

interface Props {
    post: Post;
}

export default function Show({ post }: Props) {
    return (
        <AppLayout>
            <p className="mb-2 text-sm text-[var(--color-muted)]">
                <Link href="/demos" className="hover:text-[var(--color-ink)]">
                    Stack demos
                </Link>
                <span className="mx-2 opacity-50">/</span>
                <Link href="/posts" className="hover:text-[var(--color-ink)]">
                    CRUD app
                </Link>
                <span className="mx-2 opacity-50">/</span>#{post.id}
            </p>

            <PageHeader
                title={post.title}
                action={
                    <div className="flex items-center gap-4 text-sm">
                        <Link
                            href={`/posts/${post.id}/edit`}
                            className="text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                        >
                            Edit
                        </Link>
                        <Form action={`/posts/${post.id}`} method="delete">
                            {({ processing }) => (
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="text-[var(--color-accent)] hover:underline disabled:opacity-50"
                                >
                                    Delete
                                </button>
                            )}
                        </Form>
                    </div>
                }
            />

            <article className="panel px-5 py-6">
                <p className="whitespace-pre-wrap leading-relaxed text-[var(--color-ink)]/90">{post.body}</p>
                <dl className="mt-8 grid gap-4 border-t border-[var(--color-line)] pt-5 text-xs text-[var(--color-muted)] sm:grid-cols-2">
                    <div>
                        <dt className="font-medium text-[var(--color-ink)]">Processed at</dt>
                        <dd className="mt-1 font-mono">{post.processed_at ?? 'Waiting for queue worker…'}</dd>
                    </div>
                    <div>
                        <dt className="font-medium text-[var(--color-ink)]">Updated</dt>
                        <dd className="mt-1 font-mono">{post.updated_at}</dd>
                    </div>
                </dl>
            </article>
        </AppLayout>
    );
}
