import { Form, Link } from '@inertiajs/react';

import PageHeader from '../../components/PageHeader';
import AppLayout from '../../layouts/AppLayout';

export default function Create() {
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
                <span className="mx-2 opacity-50">/</span>
                Create
            </p>
            <PageHeader title="New post" description="Creates a post, fires events, and queues ProcessPost." />

            <Form action="/posts" method="post" className="panel space-y-4 p-5">
                {({ errors, processing }) => (
                    <>
                        <div>
                            <label htmlFor="title" className="block text-sm font-medium">
                                Title
                            </label>
                            <input id="title" name="title" className="field-input" />
                            {errors.title ? (
                                <p className="mt-1 text-sm text-[var(--color-accent)]">{errors.title}</p>
                            ) : null}
                        </div>
                        <div>
                            <label htmlFor="body" className="block text-sm font-medium">
                                Body
                            </label>
                            <textarea id="body" name="body" rows={6} className="field-input" />
                            {errors.body ? (
                                <p className="mt-1 text-sm text-[var(--color-accent)]">{errors.body}</p>
                            ) : null}
                        </div>
                        <button type="submit" disabled={processing} className="btn-primary">
                            Create post
                        </button>
                    </>
                )}
            </Form>
        </AppLayout>
    );
}
