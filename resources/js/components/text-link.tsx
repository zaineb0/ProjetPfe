import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { ComponentProps } from 'react';

type LinkProps = ComponentProps<typeof Link>;

export default function TextLink({
    className = '',
    children,
    href,
    ...props
}: any) {
    const resolvedHref =
        typeof href === 'object' && href !== null && 'url' in href
            ? href.url
            : href;
    const resolvedMethod =
        typeof href === 'object' && href !== null && 'method' in href
            ? href.method
            : props.method;

    return (
        <Link
            className={cn(
                'text-foreground underline decoration-neutral-300 underline-offset-4 transition-colors duration-300 ease-out hover:decoration-current! dark:decoration-neutral-500',
                className,
            )}
            href={resolvedHref}
            method={resolvedMethod}
            {...props}
        >
            {children}
        </Link>
    );
}
