import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

function NavLink({ href, children, match }: { href: string; children: ReactNode; match?: (url: string) => boolean }) {
    const url = usePage().url;
    const active = match ? match(url) : href === '/' ? url === '/' : url === href || url.startsWith(`${href}/`);

    return (
        <Link
            href={href}
            className={[
                'relative text-sm transition-colors',
                active
                    ? 'font-medium text-[var(--color-ink)]'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]',
            ].join(' ')}
        >
            {children}
            <span
                className={[
                    'absolute -bottom-1 left-0 h-0.5 rounded-full bg-[var(--color-accent)] transition-all duration-200',
                    active ? 'w-full opacity-100' : 'w-0 opacity-0',
                ].join(' ')}
            />
        </Link>
    );
}

export default function AppLayout({ children }: { children: ReactNode }) {
    const page = usePage();
    const { name } = page.props as { name?: string };
    const { toast } = page.flash;

    return (
        <div className="app-shell text-[var(--color-ink)]">
            <header className="border-b border-[var(--color-line)]/80 bg-white/70 backdrop-blur-md">
                <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4">
                    <Link href="/" className="font-serif text-xl tracking-tight text-[var(--color-ink)]">
                        {name ?? 'Laravel for Rust'}
                        <span className="ml-2 align-middle text-[0.65rem] font-sans font-medium tracking-[0.14em] text-[var(--color-accent)] uppercase">
                            beta
                        </span>
                    </Link>
                    <nav className="flex flex-wrap items-center gap-5">
                        <NavLink href="/">Welcome</NavLink>
                        <NavLink
                            href="/demos"
                            match={(url) =>
                                url === '/demos' ||
                                url.startsWith('/demos/') ||
                                url === '/posts' ||
                                url.startsWith('/posts/')
                            }
                        >
                            Stack demos
                        </NavLink>
                    </nav>
                </div>
            </header>

            {typeof toast === 'string' ? <div className="notice-ok mx-auto mt-4 max-w-3xl px-4">{toast}</div> : null}

            <main className="page-enter mx-auto max-w-3xl px-4 py-10">{children}</main>
        </div>
    );
}
