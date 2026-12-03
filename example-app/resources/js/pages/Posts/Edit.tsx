import { Form, Link } from '@inertiajs/react';

import PageHeader from '../../components/PageHeader';
import AppLayout from '../../layouts/AppLayout';

interface Post {
    id: number;
    title: string;
    body: string;
}

interface Props {
    post: Post;
}

export default function Edit({ post }: Props) {
    return (
        <AppLayout>
            <p className="mb-2 text-sm text-[var(--color-muted)]">
                <Link href="/demos" className="hover:text-[var(--color-ink)]">
                    Stack demos
                </Link>
                <span className="mx-2 opacity-50">/</span>
                <Link href={`/posts/${post.id}`} className="hover:text-[var(--color-ink)]">
                    Post #{post.id}
                </Link>
                <span className="mx-2 opacity-50">/</span>
                Edit
            </p>
            <PageHeader title="Edit post" />

            <Form action={`/posts/${post.id}`} method="put" className="panel space-y-4 p-5">
                {({ errors, processing }) => (
                    <>
                        <div>
                            <label htmlFor="title" className="block text-sm font-medium">
                                Title
                            </label>
                            <input id="title" name="title" defaultValue={post.title} className="field-input" />
                            {errors.title ? (
                                <p className="mt-1 text-sm text-[var(--color-accent)]">{errors.title}</p>
                            ) : null}
                        </div>
                        <div>
                            <label htmlFor="body" className="block text-sm font-medium">
                                Body
                            </label>
                            <textarea id="body" name="body" rows={6} defaultValue={post.body} className="field-input" />
                            {errors.body ? (
                                <p className="mt-1 text-sm text-[var(--color-accent)]">{errors.body}</p>
                            ) : null}
                        </div>
                        <button type="submit" disabled={processing} className="btn-primary">
                            Save changes
                        </button>
                    </>
                )}
            </Form>
        </AppLayout>
    );
}
